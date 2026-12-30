/**
 * Redesigned Preflight Gate modal for pushing or updating WeChat Official Account drafts.
 * Focused strictly on the 4 core content fields: Title, Digest, Body, and Dual-Aspect Cover.
 * Author, original URL, comments, and declaration settings stay in the WeChat MP backend.
 */
import { type ReactNode } from 'react';
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js';
import { type Work } from '../shared/work.js';
import type { StudioApi } from './api.js';
export declare const WX_MP_ADMIN_URL = "https://mp.weixin.qq.com/";
export interface WxPushModalProps {
    api: StudioApi;
    work: Work;
    open: boolean;
    account: WxAccountSummary | undefined;
    accountOutcome: AdapterOutcome | undefined;
    onClose: () => void;
    onUpdatedWork: (work: Work) => void;
    onOpenSettings: () => void;
    onRoster?: (result: AdapterOutcome) => void;
    onQuickFixCompliance?: () => void;
}
export declare function WxPushModal({ api, work, open, account, accountOutcome, onClose, onUpdatedWork, onOpenSettings, onRoster, onQuickFixCompliance, }: WxPushModalProps): ReactNode;
//# sourceMappingURL=wx-push-modal.d.ts.map