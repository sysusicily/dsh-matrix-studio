/**
 * Tool status and the small files beside the work store.
 *
 * The cached report holds status and time only. Nothing here reads or writes a
 * token except `readWpsMcpToken`, which looks only for the WPS entry.
 */
import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import type { ToolStatusReport } from '../shared/tool-status.js'
import { parseToolReport } from './tool-status.js'
import { secretFile, toolStateFile } from './profile.js'

const FILE_MODE = 0o600

/** The cached status, or undefined when it is missing or unreadable. */
export async function readToolState(profileDir: string): Promise<ToolStatusReport | undefined> {
  try {
    const text = await readFile(toolStateFile(profileDir), 'utf8')
    return parseToolReport(JSON.parse(text) as unknown)
  } catch {
    return undefined
  }
}

export async function writeToolState(profileDir: string, report: ToolStatusReport): Promise<void> {
  const path = toolStateFile(profileDir)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, `${JSON.stringify(report)}\n`, { mode: FILE_MODE })
  await chmod(path, FILE_MODE)
}

/**
 * The saved WPS MCP endpoint and token, when present. Only presence is used for
 * detection; the value itself never leaves the host.
 */
export async function readWpsMcpToken(profileDir: string): Promise<{ endpoint: string; token: string } | undefined> {
  try {
    const text = await readFile(secretFile(profileDir), 'utf8')
    const envelope = JSON.parse(text) as { wps?: { endpoint?: unknown; token?: unknown } }
    const endpoint = envelope.wps?.endpoint
    const token = envelope.wps?.token
    if (typeof endpoint !== 'string' || endpoint.length === 0) return undefined
    if (typeof token !== 'string' || token.length === 0) return undefined
    return { endpoint, token }
  } catch {
    return undefined
  }
}

/**
 * True when the MCP manager knows a server by this name. The manager is looked
 * up structurally: this plugin does not depend on its package.
 */
export function hasMcpServer(manager: unknown, serverName: string): boolean {
  if (manager === null || typeof manager !== 'object') return false
  const candidate = manager as { list?: () => unknown; servers?: () => unknown }
  try {
    const listed = typeof candidate.list === 'function' ? candidate.list() : candidate.servers?.()
    if (!Array.isArray(listed)) return false
    return listed.some(item => {
      if (item === null || typeof item !== 'object') return false
      const record = item as Record<string, unknown>
      return record.name === serverName || record.serverName === serverName
    })
  } catch {
    return false
  }
}
