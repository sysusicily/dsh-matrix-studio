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
import { type ReactNode } from 'react';
/** The retained session handle the framework hands back; only release is used. */
export interface ChatReference {
    release(): void;
}
/** Selector hook over the bound session's composer state. */
type InputSelector = (selector: (state: {
    draft: string;
}) => string) => string;
export interface DocChatSeatInjected {
    /** Allocate this column's own reference; the seat releases it on unmount. */
    retain(sessionId: string): ChatReference | undefined;
}
export interface DocChatSeatProps extends Partial<DocChatSeatInjected> {
    workId: string;
    sessionId: string;
    zh: boolean;
    /** Render the declared body child. */
    renderSlot?: (key: 'dsh-matrix-studio.doc-chat.body', owner: {
        workId: string;
        zh: boolean;
    }) => ReactNode;
    /** Supplied by the framework because this entry declares a session-scoped child. */
    SessionProvider?: (props: {
        session?: ChatReference | undefined;
        empty?: (() => ReactNode) | undefined;
        children: ReactNode;
    }) => ReactNode;
}
/** Hold an independent reference so the body survives a paper remount. */
export declare function DocChatSeat({ workId, sessionId, zh, retain, renderSlot, SessionProvider }: DocChatSeatProps): import("react").JSX.Element;
export interface DocChatBodyInjected {
    /** Register browser files as composer drafts; the composer uploads them itself. */
    stage(sessionId: string, files: readonly File[]): readonly string[];
}
export interface DocChatBodyProps extends Partial<DocChatBodyInjected> {
    workId: string;
    zh: boolean;
    /** Framework share: the bound Session id, definite inside a strict session slot. */
    sessionId?: string;
    /** Framework share: the bound Session's composer state. */
    useInput?: InputSelector;
    /** Framework share: the bound Session's composer actions. */
    inputActions?: {
        setDraft(text: string): void;
        addAttachments(ids: readonly string[]): boolean;
    };
    /** Framework share: render the native Conversation body for this session. */
    renderFactorySlot?: (name: 'conversation.content', props: {
        variant: 'embedded';
        phase: 'active';
        hero: boolean;
        onWorkspaceSelected: (workspaceId: string) => Promise<void>;
    }, options?: {
        fallback?: ReactNode;
    }) => ReactNode;
}
/**
 * Render the native Conversation body and publish the paper's bridge for it.
 * @param props - work identity plus the framework's render and composer shares.
 * @returns the native chat column.
 */
export declare function DocChatBody({ workId, zh, sessionId, useInput, inputActions, stage, renderFactorySlot }: DocChatBodyProps): import("react").JSX.Element;
export {};
//# sourceMappingURL=doc-chat.d.ts.map