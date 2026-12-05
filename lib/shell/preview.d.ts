/**
 * The phone preview inside the canvas.
 *
 * It renders the same serializer the draft write uses, so what the frame shows
 * and what WeChat stores cannot drift apart. The frame is 375 wide; the font
 * size and background are preview-only state and are never written to the work,
 * a version, or localStorage.
 */
import { type ReactNode } from 'react';
import { type ArticleTheme } from '../shared/article.js';
import type { Block } from '../shared/work.js';
import type { StudioKey } from './locales.js';
type Translate = (key: StudioKey, params?: Record<string, unknown>) => string;
/** The three body sizes the frame offers. Only the preview uses them. */
export declare const PREVIEW_SIZES: readonly ["small", "standard", "large"];
export type PreviewSize = typeof PREVIEW_SIZES[number];
/** The three backgrounds the frame offers. Only the preview uses them. */
export declare const PREVIEW_BACKGROUNDS: readonly ["white", "paper", "dark"];
export type PreviewBackground = typeof PREVIEW_BACKGROUNDS[number];
/**
 * A theme whose body size follows the preview setting. Headings, quotes, and
 * captions keep their reading scale, so a size change reflows rather than
 * rescaling the typography.
 */
export declare function previewTheme(size: PreviewSize): ArticleTheme;
export interface PhonePreviewProps {
    t: Translate;
    title: string;
    blocks: readonly Block[];
    /** Resolve an image block to something the frame can draw. */
    imageUrl?: ((block: Block) => string | undefined) | undefined;
}
/**
 * The device frame. Font size and background live in this component's state,
 * so a reload returns to the defaults and the work is never touched.
 */
export declare function PhonePreview({ t, title, blocks, imageUrl }: PhonePreviewProps): ReactNode;
export {};
//# sourceMappingURL=preview.d.ts.map