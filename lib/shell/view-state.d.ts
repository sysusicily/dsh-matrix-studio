/**
 * Catalog and workspace the studio last showed.
 * The first visit opens the first level-1 entry this build still shows.
 * 工作台 lands on 创作. When that entry is 自媒体, the page is 公众号 / 创作.
 * A later visit, including a refresh, reads this record back. A record that
 * cannot be read, or one whose domain is hidden in this build, uses that same landing.
 */
import { type ChannelId, type DomainId, type PageId } from '../shared/domain.js';
import { type WorkStatus } from '../shared/work.js';
import { type ModuleEntries } from './entries.js';
export declare const STUDIO_VIEW_KEY = "dsh-matrix-studio:view";
/** Keep layout independent of navigation writes. No document data or editor mode here. */
export interface DocView {
    split: number;
    zoom: number;
}
export declare function readDocView(): DocView;
export declare function writeDocView(view: DocView): void;
/** Where the workspace is. A channel node carries a page; a stage node does not. */
export interface StudioSpace {
    domain: DomainId;
    channel?: ChannelId;
    stage?: string;
    page?: PageId;
}
export interface StudioView {
    space: StudioSpace;
    openDomains: readonly DomainId[];
    openChannels: readonly ChannelId[];
    lastPage: Partial<Record<ChannelId, PageId>>;
    canvasOpen: boolean;
    selectedId?: string;
    statusFilter?: WorkStatus;
    /** Official account selected in the header. Shared by config, create, and the board. */
    wxAccountId?: string;
    /** Whether the left Matrix Studio catalog panel is collapsed into a slim rail. */
    catalogCollapsed?: boolean;
    /** Custom width (px) of the expanded left Matrix Studio catalog panel. */
    catalogWidth?: number;
}
/** First visit, and any record that cannot be used: the first level-1 entry still shown. */
export declare function defaultStudioView(entries?: ModuleEntries): StudioView;
export declare function readStudioView(entries?: ModuleEntries): StudioView;
export declare function writeStudioView(view: StudioView): void;
/**
 * Browser localStorage when it can be written. A runtime without one, including
 * this repo's test window, keeps the same record in memory for the page.
 */
export declare function studioStorage(): Storage;
//# sourceMappingURL=view-state.d.ts.map