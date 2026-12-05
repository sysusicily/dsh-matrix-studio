/**
 * Tool status vocabulary shared by the host and the page.
 *
 * The page renders these states; the host decides them. The types live here so
 * the browser bundle never imports the host directory.
 */
import type { OfficeEngine } from './office.js'

export type ToolState = 'ready' | 'needs-auth' | 'not-installed' | 'unavailable'

export type ToolId = 'office' | 'feishu' | 'tencent-docs' | 'wps'

/** The same ids under the name the Sources page uses. */
export type SourceToolId = ToolId

export interface ToolStatus {
  id: ToolId
  state: ToolState
  /** Short reason for a state that is not ready. Never a token or path. */
  reason?: string
  /** Which Kingsoft path answered: the CLI or the MCP. */
  via?: 'wps-cli' | 'wps-mcp'
  /** Which local Office engine this row is describing. */
  engine?: OfficeEngine
  checkedAt: string
}

export interface ToolStatusReport {
  tools: ToolStatus[]
  checkedAt: string
}

/** True when at least one cloud document provider can fetch right now. */
export function anyCloudReady(report: ToolStatusReport | undefined): boolean {
  if (report === undefined) return false
  return report.tools.some(tool => tool.id !== 'office' && tool.state === 'ready')
}

/** The report a page shows before the first check completes. */
export function emptyReport(checkedAt = ''): ToolStatusReport {
  return {
    tools: [
      { id: 'office', state: 'unavailable', reason: 'unchecked', checkedAt },
      { id: 'feishu', state: 'not-installed', reason: 'unchecked', checkedAt },
      { id: 'tencent-docs', state: 'not-installed', reason: 'unchecked', checkedAt },
      { id: 'wps', state: 'not-installed', reason: 'unchecked', checkedAt },
    ],
    checkedAt,
  }
}
