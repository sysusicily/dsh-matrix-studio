/**
 * The document canvas' chat column: the host's own DeepSeek Conversation.
 *
 * Nothing here re-implements chat. The seat keeps its own Session reference and
 * renders the native Conversation body for it, so the transcript, streaming,
 * the composer, attachments, and the model picker are the ones the main chat
 * panel shows. The paper only adds two gestures: a selected passage becomes
 * draft text in that composer, and a picked image becomes an attachment.
 *
 * Props are structural: the host passes its own objects, and this plugin does
 * not pull the session-controller's type graph into the browser bundle.
 */
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { registerChat, type DocChatBridge } from './doc-chat-bridge.js'

/** The retained session handle the framework hands back; only release is used. */
export interface ChatReference { release(): void }

/** Selector hook over the bound session's composer state. */
type InputSelector = (selector: (state: { draft: string }) => string) => string

export interface DocChatSeatInjected {
  /** Allocate this column's own reference; the seat releases it on unmount. */
  retain(sessionId: string): ChatReference | undefined
}

export interface DocChatSeatProps extends Partial<DocChatSeatInjected> {
  workId: string
  sessionId: string
  zh: boolean
  /** Render the declared body child. */
  renderSlot?: (key: 'dsh-matrix-studio.doc-chat.body', owner: { workId: string; zh: boolean }) => ReactNode
  /** Supplied by the framework because this entry declares a session-scoped child. */
  SessionProvider?: (props: {
    session?: ChatReference | undefined
    empty?: (() => ReactNode) | undefined
    children: ReactNode
  }) => ReactNode
}

/** Hold an independent reference so the body survives a paper remount. */
export function DocChatSeat({ workId, sessionId, zh, retain, renderSlot, SessionProvider }: DocChatSeatProps) {
  const reference = useMemo(() => (sessionId && retain ? retain(sessionId) : undefined), [retain, sessionId])
  useEffect(() => () => { reference?.release() }, [reference])
  const note = (cn: string, en: string) => <p className="ms-doc-chat-note">{zh ? cn : en}</p>
  if (renderSlot === undefined || SessionProvider === undefined) {
    return note('当前宿主没有会话界面，仍可手写、保存和导出。', 'Chat is unavailable. Editing and export still work.')
  }
  if (reference === undefined) return note('这篇文档还没有绑定会话。', 'This document has no linked session yet.')
  const empty = () => note('会话暂不可用，正在等待恢复。', 'The session is unavailable. Waiting for it to reopen.')
  return <SessionProvider session={reference} empty={empty}>
    {renderSlot('dsh-matrix-studio.doc-chat.body', { workId, zh })}
  </SessionProvider>
}

export interface DocChatBodyInjected {
  /** Register browser files as composer drafts; the composer uploads them itself. */
  stage(sessionId: string, files: readonly File[]): readonly string[]
}

export interface DocChatBodyProps extends Partial<DocChatBodyInjected> {
  workId: string
  zh: boolean
  /** Framework share: the bound Session id, definite inside a strict session slot. */
  sessionId?: string
  /** Framework share: the bound Session's composer state. */
  useInput?: InputSelector
  /** Framework share: the bound Session's composer actions. */
  inputActions?: { setDraft(text: string): void; addAttachments(ids: readonly string[]): boolean }
  /** Framework share: render the native Conversation body for this session. */
  renderFactorySlot?: (name: 'conversation.content', props: {
    variant: 'embedded'
    phase: 'active'
    hero: boolean
    onWorkspaceSelected: (workspaceId: string) => Promise<void>
  }, options?: { fallback?: ReactNode }) => ReactNode
}

/**
 * Render the native Conversation body and publish the paper's bridge for it.
 * @param props - work identity plus the framework's render and composer shares.
 * @returns the native chat column.
 */
export function DocChatBody({ workId, zh, sessionId, useInput, inputActions, stage, renderFactorySlot }: DocChatBodyProps) {
  const root = useRef<HTMLDivElement>(null)
  const draft = useInput?.(state => state.draft) ?? ''
  const latest = useRef({ draft, inputActions, stage, sessionId })
  latest.current = { draft, inputActions, stage, sessionId }
  useEffect(() => {
    const bridge: DocChatBridge = {
      focus: () => {
        const field = root.current?.querySelector<HTMLElement>('[contenteditable=true]')
        if (!field) return false
        field.focus()
        return true
      },
      append: text => {
        const actions = latest.current.inputActions
        if (actions === undefined) return false
        const current = latest.current.draft.trimEnd()
        actions.setDraft(current ? `${current}\n\n${text}` : text)
        return true
      },
      replace: (before, after) => {
        const actions = latest.current.inputActions
        if (actions === undefined) return false
        const current = latest.current.draft
        // A sent message clears the composer, so an earlier context can be gone.
        // Whatever remains, the newest context must still reach the model.
        if (!current.includes(before)) {
          if (!after) return true
          actions.setDraft(current.trimEnd() ? `${current.trimEnd()}\n\n${after}` : after)
          return true
        }
        actions.setDraft(after ? current.split(before).join(after)
          : current.split(before).join('').replace(/\n{3,}/g, '\n\n').trimEnd())
        return true
      },
      attach: files => {
        const id = latest.current.sessionId
        if (latest.current.stage === undefined || id === undefined) return false
        const ids = latest.current.stage(id, files)
        return ids.length > 0 && latest.current.inputActions?.addAttachments(ids) === true
      },
    }
    return registerChat(workId, bridge)
  }, [workId])
  if (renderFactorySlot === undefined) {
    return <p className="ms-doc-chat-note">{zh ? '当前宿主没有会话界面。' : 'This host has no chat surface.'}</p>
  }
  return <div ref={root} className="ms-doc-chat-native" data-doc-chat={workId}>
    {renderFactorySlot('conversation.content', {
      variant: 'embedded',
      phase: 'active',
      hero: false,
      onWorkspaceSelected: async () => undefined,
    }, {
      fallback: <p className="ms-doc-chat-note">{zh ? '当前宿主没有会话界面。' : 'This host has no chat surface.'}</p>,
    })}
  </div>
}
