/**
 * Per-account Works Library for WeChat Article Creation (`wx-article`)
 * and Tietu Creation (`wx-tietu`), including 4-state filtering, search,
 * offline Quick-Create modal, and one-click Article <-> Tietu conversion.
 */
import { type ReactNode } from 'react';
import { type TietuSkinId, type Work, type WxContentType } from '../shared/work.js';
import type { WxAccountSummary } from '../shared/adapter.js';
export type WxLibraryFilter = 'all' | 'drafting' | 'synced' | 'dirty';
export interface WxWorkListProps {
    mode: WxContentType;
    works: readonly Work[];
    account: WxAccountSummary | undefined;
    defaultArticleTheme?: string;
    defaultTietuSkin?: string;
    loading: boolean;
    notice?: string;
    onOpen: (workId: string) => void;
    onCreate: (input: {
        title: string;
        topic: string;
        themeId?: string;
        skinId?: TietuSkinId;
        confirmOutline: boolean;
    }) => Promise<void>;
    onConvert: (workId: string, target: WxContentType) => Promise<void>;
    onCopy: (workId: string) => Promise<void>;
    onRename: (workId: string, title: string) => Promise<void>;
    onDelete: (workId: string) => Promise<void>;
}
export declare function classifyWorkSync(work: Work): 'drafting' | 'synced' | 'dirty';
export declare function WxWorkList({ mode, works, account, defaultArticleTheme, defaultTietuSkin, loading, notice, onOpen, onCreate, onConvert, onCopy, onRename, onDelete, }: WxWorkListProps): ReactNode;
//# sourceMappingURL=wx-work-list.d.ts.map