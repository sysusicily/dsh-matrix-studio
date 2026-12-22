import { type MutableRefObject, type ReactNode } from 'react';
import type { Work } from '../shared/work.js';
import type { StudioApi } from './api.js';
interface Props {
    api: StudioApi;
    work: Work;
    zh: boolean;
    onBack: () => void;
    autoFocus: boolean;
    onWork: (work: Work) => void;
    beforeLeave?: MutableRefObject<(() => Promise<boolean>) | undefined>;
    /**
     * The chat column. The host renders its own Conversation here, so the
     * transcript and composer are the ones the rest of the app uses.
     */
    renderChat?: (owner: {
        workId: string;
        sessionId: string;
        zh: boolean;
    }) => ReactNode;
}
export declare function base64ToBlobUrl(base64: string, mime: string): Promise<string>;
export declare function DocCanvas(props: Props): import("react").JSX.Element;
export {};
//# sourceMappingURL=doc-canvas.d.ts.map