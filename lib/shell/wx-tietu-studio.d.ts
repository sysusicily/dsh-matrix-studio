/**
 * WeChat Official Account Tietu (Image-Post / `newspic`) Studio.
 * - Left: Reused host native conversation slot (`renderChat`) + focused card quote banner
 * - Right: 1:1 aligned with the official WeChat image-post editor:
 *     1) Horizontal 3:4 drag-sortable card strip + dashed `＋ 选择或拖拽图片到此处`
 *     2) Borderless title input (`请在这里输入标题`) + live `x/20` counter (warn >20, block >32)
 *     3) Strictly plain-text description (`填写描述信息，让大家了解更多内容`) + `#话题` chips + `x/1000`
 *     4) Bottom 4-row official settings card (`位置 / 赞赏 / 留言 / 链接`)
 * - Side-by-side live mini phone swipe preview + inline template card editor
 */
import { type MutableRefObject, type ReactNode } from 'react';
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js';
import type { Work } from '../shared/work.js';
import type { StudioApi } from './api.js';
export interface WxTietuStudioProps {
    api: StudioApi;
    work: Work;
    zh: boolean;
    account: WxAccountSummary | undefined;
    accountOutcome: AdapterOutcome | undefined;
    renderChat?: (owner: {
        workId: string;
        sessionId: string;
        zh: boolean;
    }) => ReactNode;
    beforeLeave?: MutableRefObject<(() => Promise<boolean>) | undefined>;
    onWorkChange: (work: Work) => void;
    onConvertToArticle: () => void;
    onOpenPush: () => void;
}
export declare function WxTietuStudio({ api, work, zh, accountOutcome, renderChat, beforeLeave, onWorkChange, onConvertToArticle, onOpenPush, }: WxTietuStudioProps): ReactNode;
//# sourceMappingURL=wx-tietu-studio.d.ts.map