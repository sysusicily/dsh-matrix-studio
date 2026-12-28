import { type WxDraftSettings } from '../modules/media/channels/wx/settings.js';
import type { WxCredentials } from '../modules/media/channels/wx/credentials.js';
export interface WxAccount {
    id: string;
    label: string;
    appId: string;
    author: string;
    contentSourceUrl: string;
    openComment: boolean;
    fansOnlyComment: boolean;
    defaultArticleTheme?: string;
    defaultTietuSkin?: string;
    customForbiddenWords?: string[];
    strictCompliance?: boolean;
}
export interface WxRoster {
    version: 1;
    legacyAccountId?: string;
    worksMigrated: boolean;
    accounts: WxAccount[];
}
export declare function emptyRoster(): WxRoster;
export declare function createAccountId(): string;
export declare function readAccountLabel(value: string): string | undefined;
export declare function accountSettings(account: WxAccount): WxDraftSettings;
export declare function withAccountSettings(account: WxAccount, settings: WxDraftSettings): WxAccount;
export declare function readRoster(profileDir: string): Promise<WxRoster>;
export declare function writeRoster(profileDir: string, roster: WxRoster): Promise<void>;
export declare function blankAccount(id: string, label: string, credentials: WxCredentials): WxAccount;
//# sourceMappingURL=wx-accounts.d.ts.map