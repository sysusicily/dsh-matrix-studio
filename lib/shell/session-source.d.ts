/**
 * This plugin's own Client Session reference source.
 *
 * A document canvas keeps its conversation alive across a paper remount, and
 * the host counts references per declared source, so two canvases on the same
 * session never release each other's hold.
 */
import type { SessionReference } from '@deepseek-ai/dsh-api-session-controller/client';
declare module '@deepseek-ai/dsh-api-session-controller/client' {
    interface SessionReferenceSourceMap {
        /** One document canvas showing this Session beside its paper. */
        matrixStudioDoc: unknown;
    }
}
export type { SessionReference };
//# sourceMappingURL=session-source.d.ts.map