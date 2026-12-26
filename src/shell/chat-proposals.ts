/**
 * What the document canvas reads out of the native conversation.
 *
 * The chat column is the host's own Conversation, so a document write is not
 * tied to a request this plugin issued: the model answers, and its answer —
 * a tool call or plain prose — lands in the session's event window. This module
 * only reads that window; the canvas decides how to write it and the user still
 * gets an undo.
 *
 * The whole point of the reader is that a conversation in this workspace is a
 * document conversation: whatever the assistant produced belongs in the body.
 * So a closed turn yields exactly one thing to write — the tool proposal when
 * the model called the tool, otherwise the answer's own text.
 */
import { DOC_TOOL_NAME, docToolName, fenceProposal, parseProposal, type Proposal } from '../shared/doc.js'
import { asRecord, type MirrorEntry } from './session-mirror.js'

/** What one closed turn asked the document to become. */
export type LatestWrite =
  | { kind: 'applied'; key: string; revision?: number; workId?: string }
  | { kind: 'proposal'; key: string; proposal: Proposal; applied?: boolean; revision?: number }
  | { kind: 'answer'; key: string; text: string }

function completedReason(event: { data?: unknown }): boolean {
  const kind = asRecord(asRecord(event.data)?.reason)?.kind
  return kind === 'completed' || kind === 'ok'
}

function textOf(content: unknown): string {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return content.map(part => {
    const block = asRecord(part)
    return block?.type === 'text' && typeof block.text === 'string' ? block.text : ''
  }).join('')
}

function isDocToolName(name: unknown): boolean {
  return name === DOC_TOOL_NAME || name === docToolName('markdown') || name === docToolName('docx') || name === docToolName('pptx') || name === '提出文档编辑'
}

function callIdOf(data: Record<string, unknown>, message?: Record<string, unknown>): string | undefined {
  const source = asRecord(data.source)
  const msgSource = asRecord(message?.source)
  const raw = message?.toolCallId ?? msgSource?.callId ?? source?.callId ?? data.callId
  return typeof raw === 'string' && raw.length > 0 ? raw : undefined
}

function isFailedResult(data: Record<string, unknown>, message?: Record<string, unknown>): boolean {
  return data.error !== undefined
    || data.isError === true
    || data.ok === false
    || data.success === false
    || message?.isError === true
}

type ParsedResult =
  | { kind: 'applied'; revision?: number; workId?: string }
  | { kind: 'proposal'; proposal: Proposal; applied?: boolean; revision?: number }

function parseMetaProposal(value: unknown): ParsedResult | null {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>
    if (obj.applied === true) {
      const { applied: _a, revision, workId, ...rest } = obj
      const parsed = parseProposal(rest)
      if (parsed) {
        return {
          kind: 'proposal',
          proposal: parsed,
          applied: true,
          ...(typeof revision === 'number' ? { revision } : {}),
        }
      }
      // Word (`matrix_studio_edit_docx`) or future format tools commit directly in DocStore
      // and return `{ applied: true, revision, workId }` without HTML proposal shapes.
      if (typeof revision === 'number' || typeof workId === 'string') {
        return {
          kind: 'applied',
          ...(typeof revision === 'number' ? { revision } : {}),
          ...(typeof workId === 'string' ? { workId } : {}),
        }
      }
    }
  }
  const direct = parseProposal(value)
  return direct ? { kind: 'proposal', proposal: direct } : null
}

/** One proposal carried by a tool result, or null when this is not one. */
function fromResult(event: { data?: unknown }, callNames?: ReadonlyMap<string, string>): ParsedResult | null {
  const data = asRecord(event.data)
  if (data === undefined) return null
  const source = asRecord(data.source)
  const message = asRecord(data.message)
  const msgSource = asRecord(message?.source)
  if (isFailedResult(data, message)) return null
  const callId = callIdOf(data, message)
  const name = source?.toolName
    ?? msgSource?.toolName
    ?? data.toolName
    ?? message?.name
    ?? message?.toolName
    ?? (callId !== undefined ? callNames?.get(callId) : undefined)
  // Real DSH host tool/result events carry `message.source: { kind: 'tool', callId }`
  // without a tool name, and store `presentationMeta` directly on `data.meta`.
  // When no name is present, only accept a strictly validated `data.meta` proposal.
  if (name === undefined) return parseMetaProposal(data.meta)
  if (!isDocToolName(name)) return null
  const found = parseMetaProposal(data.meta)
    ?? parseMetaProposal(data.result)
    ?? parseMetaProposal(message?.result)
    ?? parseMetaProposal(message?.content)
    ?? parseMetaProposal(data.content)
  if (found) return found
  const fenced = fenceProposal(textOf(message?.content)) ?? fenceProposal(textOf(data.content))
  return fenced ? { kind: 'proposal', proposal: fenced } : null
}

function parseJsonValue(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw
  const trimmed = raw.trim()
  if (!trimmed.startsWith('{')) return raw
  try { return JSON.parse(trimmed) } catch { return raw }
}

/** One proposal carried by the call's own arguments, for hosts that log calls. */
function fromCall(event: { data?: unknown }): Proposal | null {
  const data = asRecord(event.data)
  if (data === undefined) return null
  const name = data.toolName ?? data.name
  if (!isDocToolName(name)) return null
  const rawArgs = data.arguments ?? data.args ?? data.input
  return parseProposal(rawArgs) ?? parseProposal(parseJsonValue(rawArgs))
}

interface Span {
  /** Index of the turn's first event. */
  from: number
  /** Index of the closing `turn/end`. */
  to: number
}

/**
 * The last turn that closed normally, and the events it spans.
 * @param entries - the window, oldest first.
 * @param sessionId - the conversation of interest.
 */
function lastClosedTurn(entries: readonly MirrorEntry[], sessionId: string): Span | undefined {
  for (let to = entries.length - 1; to >= 0; to--) {
    const event = entries[to]?.event
    if (event === undefined || event.type !== 'turn/end') continue
    if (event.sessionId !== undefined && event.sessionId !== sessionId) continue
    if (!completedReason(event)) continue
    let from = 0
    for (let i = to - 1; i >= 0; i--) {
      const prior = entries[i]?.event
      if (prior?.type === 'turn/start' && (prior.sessionId === undefined || prior.sessionId === sessionId)) {
        from = i
        break
      }
    }
    return { from, to }
  }
  return undefined
}

/**
 * The newest thing this conversation wants in the document.
 *
 * Only a turn that closed normally counts: a streaming turn is still being
 * written, and a stopped one was abandoned. A tool proposal inside the turn
 * wins over the answer's prose, because the model already said what it meant in
 * a shape the host can apply exactly.
 *
 * A reopened document reads this again — the window always holds the whole
 * history — so the caller must treat a repeated answer as already written. The
 * canvas compares it with the stored tail, and the host returns the first
 * receipt for the same turn.
 * @param entries - the window, oldest first.
 * @param sessionId - the conversation the canvas is showing.
 * @returns the write to perform, or undefined when the turn produced nothing.
 */
export function latestWrite(entries: readonly MirrorEntry[], sessionId: string): LatestWrite | undefined {
  const span = lastClosedTurn(entries, sessionId)
  if (span === undefined) return undefined
  let applied: { key: string; revision?: number; workId?: string; callId?: string } | undefined
  let proposal: { key: string; proposal: Proposal; callId?: string; applied?: boolean; revision?: number } | undefined
  let answer: { key: string; text: string } | undefined
  const callNames = new Map<string, string>()
  for (let index = span.from; index <= span.to; index++) {
    const entry = entries[index]
    if (entry === undefined || entry.type !== 'event') continue
    const event = entry.event
    if (event.sessionId !== undefined && event.sessionId !== sessionId) continue
    if (event.type === 'tool/call') {
      const data = asRecord(event.data)
      const callId = data !== undefined ? callIdOf(data) : undefined
      const name = data?.toolName ?? data?.name
      if (callId !== undefined && typeof name === 'string') callNames.set(callId, name)
      const found = fromCall(event)
      if (found !== null) {
        const turn = data?.turn
        const reqKey = found.requestId ?? String(event.seq ?? index)
        proposal = {
          key: typeof turn === 'number' ? `${turn}:${reqKey}` : `seq:${String(event.seq ?? index)}`,
          proposal: found,
          ...(callId !== undefined ? { callId } : {}),
        }
      }
      continue
    }
    if (event.type === 'tool/result') {
      const data = asRecord(event.data)
      const message = asRecord(data?.message)
      const callId = data !== undefined ? callIdOf(data, message) : undefined
      if (data !== undefined && isFailedResult(data, message)) {
        if (callId !== undefined && proposal?.callId === callId) proposal = undefined
        if (callId !== undefined && applied?.callId === callId) applied = undefined
        continue
      }
      const found = fromResult(event, callNames)
      if (found !== null) {
        const turn = data?.turn
        if (found.kind === 'applied') {
          applied = {
            key: typeof turn === 'number' ? `${turn}:applied:${String(found.revision ?? event.seq ?? index)}` : `seq:${String(event.seq ?? index)}`,
            ...(found.revision !== undefined ? { revision: found.revision } : {}),
            ...(found.workId !== undefined ? { workId: found.workId } : {}),
            ...(callId !== undefined ? { callId } : {}),
          }
          proposal = undefined
        } else {
          const reqKey = found.proposal.requestId ?? String(event.seq ?? index)
          proposal = {
            key: typeof turn === 'number' ? `${turn}:${reqKey}` : `seq:${String(event.seq ?? index)}`,
            proposal: found.proposal,
            ...(found.applied ? { applied: true } : {}),
            ...(found.revision !== undefined ? { revision: found.revision } : {}),
            ...(callId !== undefined ? { callId } : {}),
          }
          applied = undefined
        }
      }
      continue
    }
    if (event.type !== 'assistant/message') continue
    const data = asRecord(event.data)
    const message = asRecord(data?.message)
    const text = textOf(message?.content)
    if (text.trim().length === 0) continue
    // A host with no tool registry was asked for the fenced fallback, so the
    // fence inside the prose is the proposal — the words around it are not.
    const fenced = fenceProposal(text)
    if (fenced !== null) {
      proposal = { key: `fence:${String(message?.id ?? event.seq ?? index)}`, proposal: fenced }
      continue
    }
    answer = { key: `answer:${String(message?.id ?? event.seq ?? index)}`, text }
  }
  if (applied !== undefined) return { kind: 'applied', key: applied.key, ...(applied.revision !== undefined ? { revision: applied.revision } : {}), ...(applied.workId !== undefined ? { workId: applied.workId } : {}) }
  if (proposal !== undefined) return { kind: 'proposal', ...proposal }
  if (answer !== undefined) return { kind: 'answer', ...answer }
  return undefined
}

/**
 * The scope the newest closed turn was asked in, read from the context blocks
 * the workspace itself attached. A selection turn is the user pointing at a
 * passage, so its answer is not a whole-document write.
 * @param entries - the window, oldest first.
 * @param sessionId - the conversation the canvas is showing.
 * @returns `ranges`/`ask` when the turn carried a selection, else `document`.
 */
export function lastTurnScope(entries: readonly MirrorEntry[], sessionId: string): 'document' | 'ranges' | 'ask' {
  const span = lastClosedTurn(entries, sessionId)
  if (span === undefined) return 'document'
  let scope: 'document' | 'ranges' | 'ask' = 'document'
  for (let index = span.from; index <= span.to; index++) {
    const event = entries[index]?.event
    if (event === undefined || event.type !== 'user/message') continue
    if (event.sessionId !== undefined && event.sessionId !== sessionId) continue
    const text = textOf(asRecord(asRecord(event.data)?.message)?.content) || textOf(asRecord(event.data)?.content)
    if (!text.includes('文档编辑上下文')) continue
    if (/"scope":"ranges"/.test(text)) return 'ranges'
    if (/"scope":"ask"/.test(text)) scope = 'ask'
  }
  return scope
}
