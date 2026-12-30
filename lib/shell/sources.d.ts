/**
 * The Sources page: what material tools this host can use.
 *
 * It belongs to the channel, not to one account, so switching the header
 * account leaves it unchanged. Install and authorize both go to the host's own
 * plugin page; this page only reports state and offers the way there.
 */
import { type ReactNode } from 'react';
import type { StudioApi } from './api.js';
import { anyCloudReady } from '../shared/tool-status.js';
import { Glyph } from './glyphs.js';
import type { StudioKey } from './locales.js';
type Translate = (key: StudioKey, params?: Record<string, unknown>) => string;
import type { ToolStatus, ToolStatusReport } from '../shared/tool-status.js';
export interface SourcesPageProps {
    t: Translate;
    api: StudioApi;
    /** The cached report, when one was read before the page opened. */
    cached?: ToolStatusReport | undefined;
    /** Called after jumping into the host's AI-guided setup chat (e.g. to close a drawer). */
    onAfterGuide?: () => void;
}
/** Build a clear, actionable Agent prompt for installing or authorizing one material tool. */
export declare function buildToolGuidePrompt(tool: ToolStatus, zh?: boolean): string;
/** Build a combined Agent prompt when the user clicks "AI 一键引导配置" for all unready tools. */
export declare function buildAllToolsGuidePrompt(tools: readonly ToolStatus[], zh?: boolean): string;
/**
 * The page. It draws the cached report immediately, then rechecks once; a slow
 * host therefore never leaves the page blank.
 */
export declare function SourcesPage({ t, api, cached, onAfterGuide }: SourcesPageProps): ReactNode;
/** A compact marker other pages can show when no cloud tool exists. */
export declare const anyCloudToolReady: typeof anyCloudReady;
export { Glyph };
//# sourceMappingURL=sources.d.ts.map