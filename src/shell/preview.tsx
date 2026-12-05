/**
 * The phone preview inside the canvas.
 *
 * It renders the same serializer the draft write uses, so what the frame shows
 * and what WeChat stores cannot drift apart. The frame is 375 wide; the font
 * size and background are preview-only state and are never written to the work,
 * a version, or localStorage.
 */
import { useState, type ReactNode } from 'react'
import { DEFAULT_ARTICLE_THEME, serializeArticle, type ArticleTheme } from '../shared/article.js'
import type { Block } from '../shared/work.js'
import type { StudioKey } from './locales.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string

/** The three body sizes the frame offers. Only the preview uses them. */
export const PREVIEW_SIZES = ['small', 'standard', 'large'] as const
export type PreviewSize = typeof PREVIEW_SIZES[number]

/** The three backgrounds the frame offers. Only the preview uses them. */
export const PREVIEW_BACKGROUNDS = ['white', 'paper', 'dark'] as const
export type PreviewBackground = typeof PREVIEW_BACKGROUNDS[number]

const SIZE_PX: Record<PreviewSize, number> = { small: 15, standard: 17, large: 19 }

const BACKGROUND: Record<PreviewBackground, { page: string; ink: string }> = {
  white: { page: '#ffffff', ink: '#333333' },
  paper: { page: '#fbf7ef', ink: '#3a352c' },
  dark: { page: '#1f2124', ink: '#dddddd' },
}

const SIZE_LABEL: Record<PreviewSize, StudioKey> = {
  small: 'previewSmall',
  standard: 'previewStandard',
  large: 'previewLarge',
}

const BACKGROUND_LABEL: Record<PreviewBackground, StudioKey> = {
  white: 'previewWhite',
  paper: 'previewPaper',
  dark: 'previewDark',
}

/**
 * A theme whose body size follows the preview setting. Headings, quotes, and
 * captions keep their reading scale, so a size change reflows rather than
 * rescaling the typography.
 */
export function previewTheme(size: PreviewSize): ArticleTheme {
  const px = SIZE_PX[size]
  const scale = px / SIZE_PX.standard
  return {
    ...DEFAULT_ARTICLE_THEME,
    body: `font-size:${px}px;line-height:1.75;margin:0 0 1.2em;`,
    list: `margin:0 0 .6em;padding-left:1.4em;text-indent:-1.4em;font-size:${px}px;line-height:1.75;`,
    heading: `font-size:${Math.round(20 * scale)}px;line-height:1.4;font-weight:600;margin:1.6em 0 .6em;`,
    quote: `margin:0 0 1.2em;padding:2px 0 2px 12px;border-left:3px solid #ddd;font-size:${Math.round(16 * scale)}px;`,
  }
}

export interface PhonePreviewProps {
  t: Translate
  title: string
  blocks: readonly Block[]
  /** Resolve an image block to something the frame can draw. */
  imageUrl?: ((block: Block) => string | undefined) | undefined
}

/**
 * The device frame. Font size and background live in this component's state,
 * so a reload returns to the defaults and the work is never touched.
 */
export function PhonePreview({ t, title, blocks, imageUrl }: PhonePreviewProps): ReactNode {
  const [size, setSize] = useState<PreviewSize>('standard')
  const [background, setBackground] = useState<PreviewBackground>('white')
  const colors = BACKGROUND[background]
  const article = serializeArticle({
    blocks,
    theme: previewTheme(size),
    // The preview may draw a local path; the draft write may not.
    allowRefFallback: true,
    ...(imageUrl === undefined ? {} : { imageUrl }),
  })

  return (
    <div className="matrix-studio-device-wrap" data-preview="frame">
      <div className="matrix-studio-device-controls">
        <label>
          <span>{t('previewSize')}</span>
          <select
            aria-label={t('previewSize')}
            data-preview-size=""
            value={size}
            onChange={event => { setSize(event.target.value as PreviewSize) }}
          >
            {PREVIEW_SIZES.map(option => (
              <option key={option} value={option}>{t(SIZE_LABEL[option])}</option>
            ))}
          </select>
        </label>
        <label>
          <span>{t('previewBackground')}</span>
          <select
            aria-label={t('previewBackground')}
            data-preview-background=""
            value={background}
            onChange={event => { setBackground(event.target.value as PreviewBackground) }}
          >
            {PREVIEW_BACKGROUNDS.map(option => (
              <option key={option} value={option}>{t(BACKGROUND_LABEL[option])}</option>
            ))}
          </select>
        </label>
        <span className="matrix-studio-hint">{t('previewHint')}</span>
      </div>
      <div
        className="matrix-studio-device"
        data-device-width="375"
        data-preview-paper={background}
        style={{ width: '375px', background: colors.page, color: colors.ink }}
      >
        <div className="matrix-studio-device-notch" aria-hidden="true" />
        <p className="matrix-studio-device-title" style={{ color: colors.ink }}>{article.title.length > 0 ? article.title : title}</p>
        {article.html.length > 0 ? (
          // The serializer has already escaped every text node and allowed only
          // the whitelisted tags, so this is the one place raw HTML is intended.
          <div
            className="matrix-studio-device-body"
            data-preview-body=""
            dangerouslySetInnerHTML={{ __html: article.html }}
          />
        ) : (
          <p className="matrix-studio-hint">{t('previewEmpty')}</p>
        )}
      </div>
    </div>
  )
}
