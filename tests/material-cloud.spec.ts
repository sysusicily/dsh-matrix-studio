import { describe, expect, it, vi } from 'vitest'
import { MaterialService, createMaterialId, type MaterialServiceDeps } from '../src/host/materials/service.ts'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach } from 'vitest'
import { newWork } from '../src/shared/work.ts'
import { saveWork } from '../src/host/store.ts'

const directories: string[] = []

async function setup(): Promise<{ dir: string; works: string; materials: string; workId: string }> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-cloud-'))
  directories.push(dir)
  const works = join(dir, 'works')
  const materials = join(dir, 'materials')
  const work = newWork('wx', 'w1', '作品')
  await saveWork(works, work)
  return { dir, works, materials, workId: work.id }
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

function service(works: string, materials: string, deps: Partial<MaterialServiceDeps> = {}): MaterialService {
  return new MaterialService({ worksDir: works, materialsRoot: materials, ...deps })
}

describe('Feishu through the CLI', () => {
  it('reports tool-missing when the CLI is absent', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      has: async () => false,
      run: async () => ({ code: 127, stdout: '', stderr: 'not found' }),
    }).add(workId, { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/Z1Fj' })
    expect(outcome).toMatchObject({ ok: false, failure: 'tool-missing' })
  })

  it('reads the document when the CLI answers JSON', async () => {
    const { works, materials, workId } = await setup()
    const run = vi.fn(async (_command: string, _args: string[]) => ({
      code: 0,
      stdout: JSON.stringify({ ok: true, data: { document: { title: '门店清单', content: '# 门店清单\n\n- 陈列' } } }),
      stderr: '',
    }))
    const outcome = await service(works, materials, { has: async () => true, run })
      .add(workId, { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/Z1Fj' })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) return
    expect(outcome.snapshot.provider).toBe('feishu')
    expect(outcome.snapshot.title).toBe('门店清单')
    expect(run.mock.calls[0]?.[1]).toEqual(['docs', '+fetch', '--doc', 'https://acme.feishu.cn/docx/Z1Fj', '--doc-format', 'markdown'])
  })

  it('accepts bare Markdown from the CLI', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      has: async () => true,
      run: async () => ({ code: 0, stdout: '# 直接是 Markdown', stderr: '' }),
    }).add(workId, { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/x' })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) return
    expect(outcome.snapshot.markdown).toBe('# 直接是 Markdown')
  })

  it('re-reads a long document as an outline and then by section', async () => {
    const { works, materials, workId } = await setup()
    const long = Array.from({ length: 40 }, (_, index) => `第 ${index + 1} 段`.repeat(200)).join('\n\n')
    const run = vi.fn(async (_command: string, args: string[]) => {
      if (args.includes('--scope')) {
        return { code: 0, stdout: '# 门店清单\n\n## 陈列\n\n## 陈列\n', stderr: '' }
      }
      if (args.includes('--section')) {
        return { code: 0, stdout: `# ${args[args.length - 1] ?? ''}\n\n正文。`, stderr: '' }
      }
      return { code: 0, stdout: long, stderr: '' }
    })
    const outcome = await service(works, materials, { has: async () => true, run })
      .add(workId, { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/long' })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) return
    // The outline came back first, then each section, so the shape is kept.
    expect(run.mock.calls.some(call => call[1].includes('--scope'))).toBe(true)
    expect(run.mock.calls.some(call => call[1].includes('--section'))).toBe(true)
    expect(outcome.snapshot.markdown).toContain('正文。')
  })

  it('reports a sign-out as logged-out', async () => {    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      has: async () => true,
      run: async () => ({ code: 1, stdout: '', stderr: 'not logged in, run auth login' }),
    }).add(workId, { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/x' })
    expect(outcome).toMatchObject({ ok: false, failure: 'logged-out' })
  })

  it('reports a permission error as denied', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      has: async () => true,
      run: async () => ({ code: 1, stdout: '', stderr: 'HTTP 403 permission denied' }),
    }).add(workId, { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/x' })
    expect(outcome).toMatchObject({ ok: false, failure: 'denied' })
  })

  it('keeps the first line of an unexplained failure as detail', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      has: async () => true,
      run: async () => ({ code: 2, stdout: '', stderr: 'weird thing happened\nmore' }),
    }).add(workId, { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/x' })
    expect(outcome).toMatchObject({ ok: false, failure: 'failed', detail: 'weird thing happened' })
  })
})

describe('Tencent Docs through MCP', () => {
  it('reports not-connected when no MCP call port exists', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials)
      .add(workId, { kind: 'cloud-doc', url: 'https://docs.qq.com/doc/DU3' })
    expect(outcome).toMatchObject({ ok: false, failure: 'not-connected' })
  })

  it('reads the document when the MCP answers Markdown', async () => {
    const { works, materials, workId } = await setup()
    const mcpCall = vi.fn(async (_provider: string) => ({ content: '# 排期\n\n| 周 | 内容 |' }))
    const outcome = await service(works, materials, { mcpCall })
      .add(workId, { kind: 'cloud-doc', url: 'https://docs.qq.com/doc/DU3' })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) return
    expect(outcome.snapshot.provider).toBe('tencent-docs')
    expect(mcpCall.mock.calls[0]?.[0]).toBe('tencent-docs')
  })

  it('maps an authorization error to not-authorized', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      mcpCall: async () => { throw new Error('401 unauthorized') },
    }).add(workId, { kind: 'cloud-doc', url: 'https://docs.qq.com/doc/DU3' })
    expect(outcome).toMatchObject({ ok: false, failure: 'not-authorized' })
  })

  it('maps a permission error to denied', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      mcpCall: async () => { throw new Error('403 forbidden') },
    }).add(workId, { kind: 'cloud-doc', url: 'https://docs.qq.com/doc/DU3' })
    expect(outcome).toMatchObject({ ok: false, failure: 'denied' })
  })

  it('maps an unexplained MCP error to failed with a short detail', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      mcpCall: async () => { throw new Error('socket hang up') },
    }).add(workId, { kind: 'cloud-doc', url: 'https://docs.qq.com/doc/DU3' })
    expect(outcome).toMatchObject({ ok: false, failure: 'failed' })
  })
})

describe('Kingsoft: CLI first, MCP second', () => {
  it('uses the CLI when it is installed', async () => {
    const { works, materials, workId } = await setup()
    const mcpCall = vi.fn()
    const outcome = await service(works, materials, {
      has: async command => command === 'wps365-cli',
      run: async () => ({ code: 0, stdout: JSON.stringify({ content: '# 金山文档' }), stderr: '' }),
      mcpCall,
      wpsMcp: { endpoint: 'https://example.com/mcp', token: 't' },
    }).add(workId, { kind: 'cloud-doc', url: 'https://kdocs.cn/l/abc' })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) return
    expect(outcome.snapshot.provider).toBe('wps-cli')
    expect(mcpCall).not.toHaveBeenCalled()
  })

  it('falls back to MCP when the CLI is absent', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      has: async () => false,
      run: async () => ({ code: 127, stdout: '', stderr: '' }),
      mcpCall: async () => ({ markdown: '# 走 MCP' }),
      wpsMcp: { endpoint: 'https://example.com/mcp', token: 't' },
    }).add(workId, { kind: 'cloud-doc', url: 'https://kdocs.cn/l/abc' })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) return
    expect(outcome.snapshot.provider).toBe('wps-mcp')
  })

  it('reports tool-missing when neither path is configured', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      has: async () => false,
      run: async () => ({ code: 127, stdout: '', stderr: '' }),
    }).add(workId, { kind: 'cloud-doc', url: 'https://kdocs.cn/l/abc' })
    expect(outcome).toMatchObject({ ok: false, failure: 'tool-missing' })
  })

  it('does not retry over MCP when the CLI reports a sign-out', async () => {
    const { works, materials, workId } = await setup()
    const mcpCall = vi.fn()
    const outcome = await service(works, materials, {
      has: async () => true,
      run: async () => ({ code: 1, stdout: '', stderr: 'token expired, please login' }),
      mcpCall,
      wpsMcp: { endpoint: 'https://example.com/mcp', token: 't' },
    }).add(workId, { kind: 'cloud-doc', url: 'https://kdocs.cn/l/abc' })
    expect(outcome).toMatchObject({ ok: false, failure: 'logged-out' })
    expect(mcpCall).not.toHaveBeenCalled()
  })

  it('reports drive-required when the MCP returns nothing usable', async () => {
    const { works, materials, workId } = await setup()
    const outcome = await service(works, materials, {
      has: async () => false,
      mcpCall: async () => ({}),
      wpsMcp: { endpoint: 'https://example.com/mcp', token: 't' },
    }).add(workId, { kind: 'cloud-doc', url: 'https://kdocs.cn/l/abc' })
    expect(outcome).toMatchObject({ ok: false, failure: 'drive-required' })
  })
})

describe('material ids', () => {
  it('stays inside the id character set', () => {
    expect(createMaterialId(1)).toMatch(/^mat_[a-z0-9]+$/)
  })

  it('is unique per call', () => {
    expect(createMaterialId(1)).not.toBe(createMaterialId(1))
  })
})
