/**
 * A read-only projection of one work's harness session, for the canvas.
 *
 * The canvas does not keep its own transcript. It reads the same session the
 * chat panel shows, so the two cannot drift apart. This module only turns
 * events into rows; it holds no React state and performs no I/O.
 *
 * Types here describe the host surface structurally on purpose: the session
 * controller package is not a dependency of this plugin, and binding to it
 * would pull the host type graph into the browser bundle.
 */

import type { MirrorPort } from './mirror-port.js'

/** Subscribe before reading so a turn cannot disappear in the mount gap. */
export function watchMirror(port: MirrorPort, id: string, read: () => void): () => void {
  const release = port.retain?.(id)
  const unsubscribe = port.subscribe(id, read)
  read()
  return () => {
    unsubscribe()
    release?.()
  }
}

/** A durable or client-only event, as far as the mirror cares. */
export interface MirrorEvent {
  readonly type: string
  readonly sessionId?: string
  readonly requestId?: string
  readonly seq?: number
  readonly data?: unknown
}

/** One entry of the client event window. */
export interface MirrorEntry {
  readonly type: 'event' | 'transient'
  readonly event: MirrorEvent
}

/** The window the client event source publishes. */
export interface MirrorWindow {
  readonly entries: readonly MirrorEntry[]
  readonly hasMore: boolean
  readonly revision: number
}

export type MirrorRowKind = 'user' | 'assistant' | 'tool'

/** One rendered row in the canvas transcript. */
export interface MirrorRow {
  kind: MirrorRowKind
  /** Stable key: the agent message id, else a sequence-derived key. */
  key: string
  text: string
  /** Tool rows only: the tool name, shown on the collapsed line. */
  tool?: string
  /** Tool rows only: the call reported an error. */
  failed?: boolean
  /** True while the assistant text is still streaming. */
  streaming?: boolean
  /** Set when the turn that produced this row ended abnormally. */
  stopped?: boolean
}

/** What the mirror needs from one turn to show its closing state. */
export interface MirrorTurnState {
  /** Highest turn the window has opened. */
  turn: number | undefined
  /** True once that turn has closed. */
  ended: boolean
  /** Set when the closed turn ended for a reason other than completion. */
  endedWith?: string
}

export interface MirrorModel {
  rows: MirrorRow[]
  state: MirrorTurnState
}

const TEXT_LIMIT = 20_000

export function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value === null || typeof value !== 'object' || Array.isArray(value) ? undefined : value as Record<string, unknown>
}

/** Join the text blocks of a message; ignore reasoning, images, and tool calls. */
export function messageText(content: unknown): string {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  const parts: string[] = []
  for (const block of content) {
    const record = asRecord(block)
    if (record === undefined) continue
    if (record.type === 'text' && typeof record.text === 'string') parts.push(record.text)
  }
  return parts.join('')
}

function textOf(content: unknown): string {
  return clamp(messageText(content))
}

function clamp(text: string): string {
  return text.length <= TEXT_LIMIT ? text : `${text.slice(0, TEXT_LIMIT)}…`
}

function idOf(message: unknown, fallback: string): string {
  const record = asRecord(message)
  const id = record?.id
  return typeof id === 'string' && id.length > 0 ? id : fallback
}

/** A tool result is one collapsed line: the tool name plus a short outcome. */
function toolRowOf(event: MirrorEvent, index: number): MirrorRow | undefined {
  const data = asRecord(event.data)
  const message = asRecord(data?.message)
  if (message === undefined) return undefined
  const source = asRecord(message.source)
  const name = typeof source?.toolName === 'string'
    ? source.toolName
    : typeof message.name === 'string'
      ? message.name
      : ''
  const isError = message.isError === true
  const body = textOf(message.content).replace(/\s+/g, ' ').trim()
  const text = body.length === 0
    ? (isError ? '工具调用失败' : '工具调用完成')
    : (body.length > 160 ? `${body.slice(0, 160)}…` : body)
  return {
    kind: 'tool',
    key: `tool-${event.seq ?? index}`,
    text,
    ...(name.length > 0 ? { tool: name } : {}),
    ...(isError ? { failed: true } : {}),
  }
}

/** Room for a summary beside the tool name before it stops being one line. */
const SUMMARY_LIMIT = 48

/** True when a result opens with data rather than with a sentence. */
function looksLikePayload(text: string): boolean {
  return /^[[{]/.test(text) || /^["']?[\w.-]+["']?\s*:/.test(text) || /^(?:data|blob|file|https?):/i.test(text)
}

/**
 * The second half of a tool header: what the call actually came back with,
 * short enough to read at a glance. A bare JSON payload or an inline data URL
 * is summarised instead of echoed, which is the whole reason a wall of braces
 * no longer reaches the transcript.
 */
export function toolSummaryOf(row: MirrorRow): string | undefined {
  if (row.kind !== 'tool') return undefined
  const body = row.text.trim()
  if (body.length === 0) return row.failed === true ? '调用失败' : '完成'
  const first = (body.split('\n')[0] ?? '')
    .replace(/\*\*/g, '')
    .replaceAll('`', '')
    .replace(/\s+/g, ' ')
    .trim()
  if (first.length === 0) return row.failed === true ? '调用失败' : '完成'
  if (looksLikePayload(first)) return row.failed === true ? '调用失败' : '已返回数据'
  return first.length > SUMMARY_LIMIT ? `${first.slice(0, SUMMARY_LIMIT)}…` : first
}

/**
 * Turn the event window into rows. Unknown event types are skipped, and a
 * message the mirror cannot read becomes no row rather than an error.
 */
export function mirrorFrom(entries: readonly MirrorEntry[]): MirrorModel {
  const rows: MirrorRow[] = []
  let turn: number | undefined
  let ended = false
  let endedWith: string | undefined
  let turnStart = 0
  const assistantRows = new Map<string, number>()

  entries.forEach((entry, index) => {
    const event = entry.event
    switch (event.type) {
      case 'turn/start': {
        turnStart = rows.length
        assistantRows.clear()
        const data = asRecord(event.data)
        if (typeof data?.turn === 'number') turn = data.turn
        ended = false
        endedWith = undefined
        break
      }
      case 'turn/end': {
        const data = asRecord(event.data)
        const reason = asRecord(data?.reason)
        ended = true
        endedWith = typeof reason?.kind === 'string' ? reason.kind : 'unknown'
        let stopped = endedWith !== 'completed' && endedWith !== 'ok'
        for (let i = rows.length - 1; i >= turnStart; i--) {
          const row = rows[i]
          if (row.kind !== 'assistant') continue
          delete row.streaming
          if (stopped) row.stopped = true
          stopped = false
        }
        break
      }
      case 'user/message': {
        const data = asRecord(event.data)
        const message = asRecord(data?.message) ?? data
        const text = textOf(asRecord(message)?.content)
        if (text.trim().length === 0) break
        rows.push({ kind: 'user', key: idOf(message, `user-${event.seq ?? index}`), text })
        break
      }
      case 'assistant/message': {
        const data = asRecord(event.data)
        const message = asRecord(data?.message)
        const text = textOf(message?.content)
        if (text.trim().length === 0) break
        const key = idOf(message, `assistant-${event.seq ?? index}`)
        const at = assistantRows.get(key) ?? rows.length
        assistantRows.set(key, at)
        rows[at] = {
          kind: 'assistant',
          key,
          text,
          // A message arriving while its turn has not closed is still streaming;
          // an interrupt marks it stopped in place.
          ...(ended ? {} : { streaming: true }),
          ...(data?.interrupted === true ? { stopped: true } : {}),
        }
        break
      }
      case 'tool/result':
      case 'tool/call': {
        const row = toolRowOf(event, index)
        if (row !== undefined) rows.push(row)
        break
      }
      default:
        // Everything else — headers, steps, live chunks, plugin records — is
        // not conversation. Skipping is the documented behaviour.
        break
    }
  })

  return {
    rows,
    state: {
      turn,
      ended,
      ...(endedWith !== undefined ? { endedWith } : {}),
    },
  }
}

/** True when the mirror can show this work's conversation at all. */
export interface MirrorAvailability {
  available: boolean
  reason?: 'no-session-id' | 'no-session-service' | 'missing-session'
}

export function mirrorAvailability(input: {
  sessionId: string | undefined
  hasSessionService: boolean
  sessionExists?: boolean
}): MirrorAvailability {
  if (input.sessionId === undefined || input.sessionId.length === 0) return { available: false, reason: 'no-session-id' }
  if (!input.hasSessionService) return { available: false, reason: 'no-session-service' }
  if (input.sessionExists === false) return { available: false, reason: 'missing-session' }
  return { available: true }
}
