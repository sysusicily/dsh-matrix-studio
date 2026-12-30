/**
 * WeChat Official Account adapter.
 * Secrets are read from a vault. Search uses public web results and keeps only articles that open.
 */
import type { ChannelAdapter } from '../../../../shared/adapter.js';
import { type ArticleTheme } from '../../../../shared/article.js';
import { type Work } from '../../../../shared/work.js';
import { type WebHit } from './articles.js';
import { type WxCredentials } from './credentials.js';
import { type InlineImage } from './draft.js';
import { type WxHttp } from './http.js';
import { type WxDraftSettings } from './settings.js';
export interface WxVault {
    read(): Promise<WxCredentials | undefined>;
    write(credentials: WxCredentials): Promise<void>;
    /** Drop the stored pair. The other channel's pair stays. */
    clear?(): Promise<void>;
}
export interface WxWorks {
    read(id: string): Promise<Work>;
    save(work: Work): Promise<Work>;
    list?(): Promise<Work[]>;
}
export interface WxSettingsStore {
    read(): Promise<WxDraftSettings>;
    write(settings: WxDraftSettings): Promise<void>;
}
export interface WxCache {
    read(): Promise<unknown>;
    write(value: unknown): Promise<void>;
}
export interface WxAccountView {
    id: string;
    label: string;
    appId: string;
    workCount: number;
    settings: WxDraftSettings;
}
export interface WxAccountDirectory {
    list(): Promise<WxAccountView[]>;
    read(accountId: string): Promise<WxCredentials | undefined>;
    clearSecret(accountId: string): Promise<void>;
    create(label: string, credentials: WxCredentials): Promise<{
        ok: true;
        id: string;
    } | {
        ok: false;
        reason: 'duplicate' | 'label';
    }>;
    update(accountId: string, patch: {
        label?: string;
        appId?: string;
        appSecret?: string;
        settings?: Record<string, unknown>;
    }): Promise<{
        ok: true;
    } | {
        ok: false;
        reason: 'missing' | 'label' | 'duplicate' | 'source-url';
    }>;
    remove(accountId: string): Promise<'ok' | 'missing' | 'has-works'>;
}
export interface WxDeps {
    vault?: WxVault;
    /** Present when this profile stores more than one official account. */
    accounts?: WxAccountDirectory;
    /** Mini-program AppID and AppSecret. The board is the only caller. */
    mpVault?: WxVault;
    settings?: WxSettingsStore;
    cache?: WxCache;
    works?: WxWorks;
    http?: WxHttp;
    search?: (query: string) => Promise<WebHit[]>;
    open?: (url: string) => Promise<string | undefined>;
    now?: () => string;
    /** How long a token probe may run before the saved account is reported as offline. */
    probeTimeoutMs?: number;
    /** Number of the version currently on disk, for the confirmation gate. */
    currentVersion?: (work: Work) => Promise<number>;
    /** Bytes of the inline images the body references. */
    inlineImages?: (work: Work) => Promise<InlineImage[]>;
    /** Bytes of every image in a Tietu (`newspic`) work, ordered by card order. */
    tietuImages?: (work: Work) => Promise<Array<{
        cardId: string;
        filename: string;
        mime: 'image/png' | 'image/jpeg';
        bytes: Uint8Array;
        sha256: string;
    }>>;
    /** Stored (or auto-generated) cover bytes on disk with normalized 2.35:1 & 1:1 crop coords. */
    savedCover?: (work: Work) => Promise<{
        filename: string;
        mime: 'image/png' | 'image/jpeg';
        bytes: Uint8Array;
        sha256: string;
        assetPath?: string;
        dataUrl?: string;
        ratio235?: string;
        ratio11?: string;
    } | undefined>;
    /** Resolve a non-WeChat local `<img src>` inside `work.articleHtml` into uploadable bytes. */
    resolveHtmlImage?: (work: Work, src: string) => Promise<{
        filename: string;
        mime: 'image/png' | 'image/jpeg';
        bytes: Uint8Array;
    } | undefined>;
    /**
     * Theme this account's last probe still allows. Absent means the full theme
     * and links are sent, and the read-back still checks the result.
     */
    styleForAccount?: (accountId: string | undefined) => Promise<{
        theme: ArticleTheme;
        linksKept: boolean;
    }>;
}
export declare function createWxAdapter(deps?: WxDeps): ChannelAdapter;
export declare const wxAdapter: ChannelAdapter;
//# sourceMappingURL=adapter.d.ts.map