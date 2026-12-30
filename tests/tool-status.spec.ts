import { describe, expect, it, vi } from 'vitest'
import { anyCloudReady } from '../src/shared/tool-status.ts'
import {
  detectTools,
  parseToolReport,
  type DetectPorts,
} from '../src/host/tool-status.ts'
import { classifyWpsAuth } from '../src/host/materials/office-wps.ts'

const at = '2026-12-04T15:00:00.000Z'

function ports(overrides: Partial<DetectPorts> = {}): DetectPorts {
  return {
    hasOffice: async () => false,
    has: async () => false,
    wpsMcpConfigured: async () => false,
    now: () => at,
    ...overrides,
  }
}

describe('detectTools', () => {
  it('reports everything missing on a bare host', async () => {
    const report = await detectTools(ports())
    expect(report.tools.map(tool => [tool.id, tool.state])).toEqual([
      ['office', 'unavailable'],
      ['feishu', 'not-installed'],
      ['tencent-docs', 'not-installed'],
      ['wps', 'not-installed'],
    ])
  })

  it('reports Office ready when the kit answers', async () => {
    const report = await detectTools(ports({ hasOffice: async () => true }))
    expect(report.tools[0]).toMatchObject({ id: 'office', state: 'ready' })
  })

  it('reports Feishu ready when the CLI is present and signed in', async () => {
    const report = await detectTools(ports({
      has: async command => command === 'lark-cli',
      feishuSignedIn: async () => true,
    }))
    expect(report.tools[1]).toMatchObject({ id: 'feishu', state: 'ready' })
  })

  it('reports Feishu as needing auth when the CLI is present but signed out', async () => {
    const report = await detectTools(ports({
      has: async command => command === 'lark-cli',
      feishuSignedIn: async () => false,
    }))
    expect(report.tools[1]).toMatchObject({ id: 'feishu', state: 'needs-auth' })
  })

  it('prefers the Kingsoft CLI (kdocs-cli) and records which path answered', async () => {
    const report = await detectTools(ports({
      has: async command => command === 'kdocs-cli',
      wpsMcpConfigured: async () => true,
    }))
    expect(report.tools[3]).toMatchObject({ id: 'wps', state: 'ready', via: 'wps-cli' })
  })

  it('classifies kdocs-cli auth status JSON output accurately', () => {
    expect(classifyWpsAuth(JSON.stringify({ authenticated: true, source: 'system keychain' }), '', 0)).toBe('ready')
    expect(classifyWpsAuth(JSON.stringify({ authenticated: true, token_valid: false }), '', 0)).toBe('logged-out')
    expect(classifyWpsAuth(JSON.stringify({ authenticated: false }), '', 0)).toBe('logged-out')
  })

  it('falls back to the Kingsoft MCP when the CLI is absent', async () => {
    const report = await detectTools(ports({ wpsMcpConfigured: async () => true }))
    expect(report.tools[3]).toMatchObject({ id: 'wps', state: 'ready', via: 'wps-mcp' })
  })

  it('treats a probe that throws as not ready', async () => {
    const report = await detectTools(ports({
      hasOffice: async () => { throw new Error('boom') },
    }))
    expect(report.tools[0]?.state).toBe('unavailable')
  })

  it('does not let one slow probe block the others', async () => {
    const slow = new Promise<boolean>(() => undefined)
    const started = Date.now()
    // A short budget so the assertion stays inside the test timeout.
    const report = await detectTools(ports({
      hasOffice: () => slow,
      has: async command => command === 'lark-cli',
      feishuSignedIn: async () => true,
    }), 60)
    expect(Date.now() - started).toBeLessThan(3_000)
    expect(report.tools[0]?.state).toBe('unavailable')
    expect(report.tools[1]?.state).toBe('ready')
  })

  it('stamps one check time on the report and each tool', async () => {
    const report = await detectTools(ports())
    expect(report.checkedAt).toBe(at)
    expect(report.tools.every(tool => tool.checkedAt === at)).toBe(true)
  })

  it('calls each probe once', async () => {
    const has = vi.fn(async () => false)
    await detectTools(ports({ has }))
    expect(has).toHaveBeenCalledTimes(2)
  })
})

describe('parseToolReport', () => {
  it('accepts a report it wrote', async () => {
    const report = await detectTools(ports({ wpsMcpConfigured: async () => true }))
    expect(parseToolReport(JSON.parse(JSON.stringify(report)))).toEqual(report)
  })

  it('refuses a record without a tool list', () => {
    expect(parseToolReport({ checkedAt: at })).toBeUndefined()
    expect(parseToolReport(null)).toBeUndefined()
    expect(parseToolReport('text')).toBeUndefined()
  })

  it('refuses an unknown tool id', () => {
    expect(parseToolReport({
      checkedAt: at,
      tools: [{ id: 'dropbox', state: 'ready', checkedAt: at }],
    })).toBeUndefined()
  })

  it('refuses an unknown state', () => {
    expect(parseToolReport({
      checkedAt: at,
      tools: [{ id: 'feishu', state: 'broken', checkedAt: at }],
    })).toBeUndefined()
  })

  it('drops a foreign via value instead of trusting it', () => {
    const parsed = parseToolReport({
      checkedAt: at,
      tools: [{ id: 'wps', state: 'ready', via: 'ftp', checkedAt: at }],
    })
    expect(parsed?.tools[0]?.via).toBeUndefined()
  })
})

describe('anyCloudReady', () => {
  it('is false when only Office is ready', async () => {
    const report = await detectTools(ports({ hasOffice: async () => true }))
    expect(anyCloudReady(report)).toBe(false)
  })

  it('is true when one cloud provider is ready', async () => {
    const report = await detectTools(ports({ wpsMcpConfigured: async () => true }))
    expect(anyCloudReady(report)).toBe(true)
  })
})
