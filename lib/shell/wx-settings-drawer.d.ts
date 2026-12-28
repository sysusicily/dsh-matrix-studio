/**
 * In-workspace right-hand slide-over Settings Drawer for WeChat Official Accounts.
 * Replaces the legacy outer `配置` and `来源` sidebar pages with 4 focused tabs:
 * 1. 账号与凭据  2. 草稿与排版默认  3. 写作与合规规则  4. 素材源状态
 */
import { type ReactNode } from 'react';
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js';
import type { ToolStatusReport } from '../shared/tool-status.js';
import type { StudioApi } from './api.js';
import type { StudioKey } from './locales.js';
type Translate = (key: StudioKey, params?: Record<string, unknown>) => string;
export type WxSettingsTab = 'accounts' | 'defaults' | 'guard' | 'sources';
export interface WxSettingsDrawerProps {
    t: Translate;
    api: StudioApi;
    open: boolean;
    initialTab?: WxSettingsTab;
    account: WxAccountSummary | undefined;
    accounts: readonly WxAccountSummary[] | undefined;
    accountOutcome: AdapterOutcome | undefined;
    toolCache: ToolStatusReport | undefined;
    onClose: () => void;
    onRoster: (result: AdapterOutcome) => void;
    onSelectAccount: (id: string) => void;
}
export declare function WxSettingsDrawer({ t, api, open, initialTab, account, accounts, accountOutcome, toolCache, onClose, onRoster, onSelectAccount, }: WxSettingsDrawerProps): ReactNode;
export {};
//# sourceMappingURL=wx-settings-drawer.d.ts.map