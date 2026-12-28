/**
 * Unified Preflight Gate modal for pushing or updating WeChat Official Account drafts.
 * - First push -> `POST /cgi-bin/draft/add`
 * - Subsequent pushes -> `POST /cgi-bin/draft/update` (in-place update)
 * - Deleted remote draft (`draft-missing`) -> offers one-click recreate via `draft/add` (`forceNew: true`)
 */
import { type ReactNode } from 'react';
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js';
import { type Work } from '../shared/work.js';
import type { StudioApi } from './api.js';
export interface WxPushModalProps {
    api: StudioApi;
    work: Work;
    open: boolean;
    account: WxAccountSummary | undefined;
    accountOutcome: AdapterOutcome | undefined;
    onClose: () => void;
    onUpdatedWork: (work: Work) => void;
    onOpenSettings: () => void;
    onQuickFixCompliance?: () => void;
}
export declare function WxPushModal({ api, work, open, account, accountOutcome, onClose, onUpdatedWork, onOpenSettings, onQuickFixCompliance, }: WxPushModalProps): ReactNode;
//# sourceMappingURL=wx-push-modal.d.ts.map