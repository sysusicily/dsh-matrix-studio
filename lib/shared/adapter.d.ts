/** Channel capability boundary. Unimplemented methods return a typed unavailable result. */
import type { BoardReport } from './board.js';
import type { Work } from './work.js';
export type AdapterMethod = 'installStatus' | 'loginStatus' | 'search' | 'read' | 'deliver' | 'install' | 'startLogin' | 'logout' | 'board';
/** CLI failures the pages know how to explain. The raw process text is not one of them. */
export type AdapterFailure = 'not-installed' | 'logged-out' | 'captcha' | 'failed';
export type PublishState = 'ready' | 'confirmed' | 'submitted_unconfirmed' | 'failed';
/**
 * One search hit the page can show or keep.
 * `token` is held only so a follow-up read can run. It is not an evidence field.
 */
export interface AdapterNote {
    id: string;
    title: string;
    source: string;
    excerpt: string;
    likes?: number;
    collects?: number;
    comments?: number;
    /** Publish time of a public article. This is not a credential. */
    publishedAt?: string;
    token?: string;
}
export interface AdapterOutcome {
    status: string;
    reason?: string;
    failure?: AdapterFailure;
    /** Named runtime the install step could not find, such as Python or npx. */
    runtime?: string;
    installed?: boolean;
    loggedIn?: boolean;
    nickname?: string;
    notes?: AdapterNote[];
    /** Image the config page can paint. This is not written onto a work. */
    qrImage?: string;
    publish?: PublishState;
    title?: string;
    body?: string;
    /** Work after a delivery step has stored the next status. */
    work?: Work;
    /** Masked AppID. The raw id is not returned. */
    appIdMask?: string;
    /** Masked AppSecret. Only the last four characters are visible. */
    secretMask?: string;
    /** Short platform text for an unrecognized error. Secrets are not included. */
    detail?: string;
    /** Channel default written into the draft author field. Not a secret. */
    draftAuthor?: string;
    /** Channel default for the article source URL. Not a secret. */
    draftSourceUrl?: string;
    openComment?: boolean;
    fansOnlyComment?: boolean;
    defaultArticleTheme?: string;
    defaultTietuSkin?: string;
    customForbiddenWords?: string[];
    strictCompliance?: boolean;
    /** Masked mini-program AppID. The raw id is not returned. */
    mpAppIdMask?: string;
    /** Masked mini-program AppSecret. Only the last four characters are visible. */
    mpSecretMask?: string;
    /** Mini-program token probe. Official-account status stays on `reason`. */
    mpReason?: string;
    /** Datacube figures for the board page. Secrets are not included. */
    board?: BoardReport;
    /** Official accounts on this profile. Secrets are not included. */
    accounts?: WxAccountSummary[];
    /** Account the masks and draft defaults describe. */
    accountId?: string;
}
export interface WxAccountSummary {
    id: string;
    label: string;
    appIdMask: string;
    workCount: number;
}
export interface ChannelAdapter {
    installStatus(): Promise<AdapterOutcome>;
    loginStatus(input?: string): Promise<AdapterOutcome>;
    search(query: string): Promise<AdapterOutcome>;
    read(sourceId: string): Promise<AdapterOutcome>;
    deliver(payload: string): Promise<AdapterOutcome>;
    install(): Promise<AdapterOutcome>;
    startLogin(action?: string): Promise<AdapterOutcome>;
    logout(): Promise<AdapterOutcome>;
    board(input?: string): Promise<AdapterOutcome>;
}
export declare function unavailable(reason?: string): AdapterOutcome;
//# sourceMappingURL=adapter.d.ts.map