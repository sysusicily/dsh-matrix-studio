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
    focus(): boolean;
    /** Append one block of text after whatever the user already typed. */
    append(text: string): boolean;
    /** Swap one previously appended block for another, keeping the rest. */
    replace(before: string, after: string): boolean;
    /** Stage images as composer attachments, exactly like a paste into it. */
    attach(files: readonly File[]): boolean;
}
export declare const NO_CHAT: DocChatBridge;
/** One mounted native column per work id. */
export declare function registerChat(workId: string, bridge: DocChatBridge): () => void;
export declare function chatFor(workId: string): DocChatBridge;
//# sourceMappingURL=doc-chat-bridge.d.ts.map