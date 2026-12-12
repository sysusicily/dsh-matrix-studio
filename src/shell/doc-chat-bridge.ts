/**
 * Bridge from the paper to the host's own conversation composer.
 *
 * The chat column is the native Conversation, so a selection is never a private
 * request: it becomes draft text in that composer, and the user sends it with
 * the same button they use anywhere else. A canvas that mounts before the
 * column (or on a host without one) gets {@link NO_CHAT} and offers less.
 */
export interface DocChatBridge {
  /** Return the keyboard to the native composer. */
  focus(): boolean
  /** Append one block of text after whatever the user already typed. */
  append(text: string): boolean
  /** Swap one previously appended block for another, keeping the rest. */
  replace(before: string, after: string): boolean
  /** Stage images as composer attachments, exactly like a paste into it. */
  attach(files: readonly File[]): boolean
}

export const NO_CHAT: DocChatBridge = {
  focus: () => false,
  append: () => false,
  replace: () => false,
  attach: () => false,
}

const bridges = new Map<string, DocChatBridge>()

/** One mounted native column per work id. */
export function registerChat(workId: string, bridge: DocChatBridge): () => void {
  bridges.set(workId, bridge)
  return () => { if (bridges.get(workId) === bridge) bridges.delete(workId) }
}

export function chatFor(workId: string): DocChatBridge {
  return bridges.get(workId) ?? NO_CHAT
}
