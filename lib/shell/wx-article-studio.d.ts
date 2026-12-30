/**
 * WeChat Official Account Article Studio (`news`).
 * - Reuses `DocCanvas` host native conversation slot (`renderChat`)
 * - Strict WeChat Draft Box-compatible inline-style HTML invariant
 * - 4 mobile-optimized reading typography templates
 * - Click / text-selection surgical quoting ("指哪改哪") + direct inline editing
 * - Live Advertising Law & editorial compliance scanner + one-click objective replacement
 */
import { type MutableRefObject, type ReactNode } from 'react';
import { type WxBuiltinSkillState } from '../shared/wx-skill.js';
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js';
import type { Work } from '../shared/work.js';
import type { StudioApi } from './api.js';
export interface WxArticleStudioProps {
    api: StudioApi;
    work: Work;
    zh: boolean;
    account: WxAccountSummary | undefined;
    accountOutcome: AdapterOutcome | undefined;
    skillState?: WxBuiltinSkillState;
    onToggleSkill?: (enabled: boolean) => void;
    renderChat?: (owner: {
        workId: string;
        sessionId: string;
        zh: boolean;
    }) => ReactNode;
    beforeLeave?: MutableRefObject<(() => Promise<boolean>) | undefined>;
    onWorkChange: (work: Work) => void;
    onConvertToTietu: () => void;
    onOpenPush: () => void;
}
export type ArticleReadingMode = 'web' | 'mobile';
export declare function WxArticleStudio({ api, work, zh, account, accountOutcome, skillState, onToggleSkill, renderChat, beforeLeave, onWorkChange, onConvertToTietu, onOpenPush, }: WxArticleStudioProps): ReactNode;
//# sourceMappingURL=wx-article-studio.d.ts.map