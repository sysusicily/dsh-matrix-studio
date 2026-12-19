/**
 * Make every turn of a document's conversation about that document.
 *
 * The chat column is the host's own Conversation, so the composer is not ours
 * to rewrite. Instead this plugin appends the document to each turn on the
 * host: one user-role context message carrying the current blocks, a request
 * id, and the tool the model must call. The same call freezes that turn in the
 * store, so a proposal the model makes can later be applied — and a proposal
 * written while the canvas was closed is still valid.
 *
 * Nothing here writes the document. It only tells the model what it is looking
 * at and reserves the scope a write will be checked against.
 *
 * The host's `agent/pre-step` shape is described structurally and the context
 * message is a plain frozen object, so `@deepseek-ai/dsh-agent` and
 * `@deepseek-ai/dsh-llm` stay out of this package's dependency graph. A host
 * without agent events simply keeps the canvas's own context path.
 */
import { randomUUID } from 'node:crypto'
import type { Context } from '@deepseek-ai/cordis'
import type { DocDocument, TurnContext } from '../shared/doc.js'
import { DOC_CONTEXT_MARKER, docContextText, docId, docToolName } from '../shared/doc.js'
import type { Work } from '../shared/work.js'
import type { DocStore } from './doc-store.js'

/** One context message the harness admits before a model step. */
interface ContextMessage {
  id: string
  role: 'user'
  content: { type: 'text'; text: string }[]
  source: {
    kind: string
    form: 'snapshot'
    sections: { name: string; text: string }[]
  }
}

/** The slice of a pre-step payload this listener reads. */
interface PreStepPayload {
  agent?: { session?: { id?: string } }
  messages?: readonly { content?: unknown }[]
  step?: number
  signal?: { aborted?: boolean }
}

/** The slice of the loop decision this listener reads and returns. */
interface StepDecision {
  kind?: 'reject'
  messages: ContextMessage[]
}

type StepListener = (
  payload: PreStepPayload,
  next: () => Promise<StepDecision>,
) => Promise<StepDecision>

/** The narrow slice of the host context this install needs. */
interface EventContext {
  on(name: string, listener: StepListener): unknown
}

/** The source kind stamped on the context this plugin appends. */
export const DOC_CONTEXT_KIND = 'matrix-studio-doc'

/** One admitted context message. The text already opens with its own marker. */
function contextMessage(text: string): ContextMessage {
  return {
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text }],
    source: { kind: DOC_CONTEXT_KIND, form: 'snapshot', sections: [{ name: DOC_CONTEXT_KIND, text }] },
  }
}

/** Extract the latest user prompt text for compact `rawHtml` context slicing. */
function latestUserPrompt(messages: readonly { role?: unknown; content?: unknown }[] | undefined): string | undefined {
  if (!messages) return undefined
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i]
    if (!msg || (msg.role !== undefined && msg.role !== 'user')) continue
    const content = msg.content
    if (typeof content === 'string') {
      if (!content.includes(DOC_CONTEXT_MARKER) && content.trim()) return content.trim().slice(0, 600)
      continue
    }
    if (!Array.isArray(content)) continue
    const texts: string[] = []
    for (const block of content) {
      if (block && typeof block === 'object' && (block as { type?: unknown }).type === 'text') {
        const t = (block as { text?: unknown }).text
        if (typeof t === 'string' && !t.includes(DOC_CONTEXT_MARKER)) texts.push(t)
      }
    }
    const joined = texts.join(' ').trim()
    if (joined) return joined.slice(0, 600)
  }
  return undefined
}

/** Whether a step already carries this plugin's context, so it is not doubled. */
function alreadyCarried(messages: readonly { content?: unknown }[] | undefined): boolean {
  for (const message of messages ?? []) {
    const content = message.content
    if (!Array.isArray(content)) continue
    for (const block of content) {
      if (block === null || typeof block !== 'object') continue
      const candidate = block as { type?: unknown; text?: unknown }
      if (candidate.type === 'text' && typeof candidate.text === 'string'
        && candidate.text.includes(DOC_CONTEXT_MARKER)) return true
    }
  }
  return false
}

/** The whole-document turn that lets a plain answer become the document. */
export function documentTurn(doc: DocDocument, work: Work): TurnContext | undefined {
  const sessionId = work.sessionId
  if (sessionId === undefined || sessionId.length === 0) return undefined
  return {
    workId: work.id,
    sessionId,
    requestId: docId(),
    scope: { mode: 'document', baseDocRevision: doc.revision, epoch: doc.epoch },
  }
}

/**
 * Remember which work one conversation belongs to.
 *
 * Without this the lookup would read every work file on every turn; with it, a
 * turn costs one small file read. A cached id is still verified on every use,
 * so a rebound session or a copied work cannot keep answering for the old one.
 */
class SessionIndex {
  private readonly known = new Map<string, string>()

  constructor(private readonly docs: DocStore) {}

  /** Resolve the doc work owning one conversation, scanning only when unsure. */
  async find(sessionId: string): Promise<Work | undefined> {
    const cached = this.known.get(sessionId)
    if (cached !== undefined) {
      const work = await this.docs.readWorkById(cached).catch(() => undefined)
      if (work !== undefined && work.channel === 'doc' && work.sessionId === sessionId) return work
      this.known.delete(sessionId)
    }
    const found = await this.docs.findDocWorkBySession(sessionId)
    if (found !== undefined) this.known.set(sessionId, found.id)
    return found
  }
}

/**
 * Install the per-turn document context.
 *
 * Only the first step of a turn is contextualized, and only when that step has
 * no document context yet: a tool-result step would otherwise repeat the whole
 * document in every request of one answer, and a turn the canvas already
 * prepared carries its own selection scope.
 *
 * The listener is registered on the plugin's own context, so unloading the
 * plugin removes it; the returned disposer is for callers that are not a fiber.
 * @param ctx - host context.
 * @param docs - the doc store, so the listener can find the work and freeze a turn.
 * @returns a disposer, or undefined when the host has no agent events.
 */
export function installDocContext(ctx: Context, docs: DocStore): (() => void) | undefined {
  const events = ctx as unknown as Partial<EventContext>
  if (typeof events.on !== 'function') return undefined
  const index = new SessionIndex(docs)

  const listener: StepListener = async (payload, next) => {
    const decision = await next()
    if (decision.kind === 'reject' || payload.signal?.aborted === true) return decision
    if (payload.step !== 1) return decision
    const sessionId = payload.agent?.session?.id
    if (typeof sessionId !== 'string' || sessionId.length === 0) return decision
    if (alreadyCarried(payload.messages) || alreadyCarried(decision.messages)) return decision
    let work: Work | undefined
    let doc: DocDocument
    try {
      work = await index.find(sessionId)
      if (work === undefined) return decision
      doc = await docs.readDoc(work.id)
    } catch {
      // A missing or unreadable document costs this turn its context, never the turn.
      return decision
    }
    const pending = await docs.takeSessionTurn(work, doc).catch(() => undefined)
    const turn = pending ?? documentTurn(doc, work)
    if (turn === undefined) return decision
    const userPrompt = latestUserPrompt(payload.messages as readonly { role?: unknown; content?: unknown }[] | undefined)
    const text = docContextText(turn, doc, docToolName(doc.format), userPrompt)
    // A pending selection turn is already frozen in DocStore; a fresh
    // whole-document turn needs to be frozen best-effort before the model runs.
    if (pending === undefined) {
      await docs.prepareDocTurn(turn).catch(() => undefined)
    }
    return { ...decision, messages: [...decision.messages, contextMessage(text)] }
  }

  const off = events.on('agent/pre-step', listener)
  return typeof off === 'function' ? off as () => void : () => undefined
}
