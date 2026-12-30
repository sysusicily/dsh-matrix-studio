/** Icons for the studio. Utility marks are strokes; domain marks are filled shapes. Both inherit currentColor. */
import type { ReactNode } from 'react'

export type GlyphName =
  | 'media'
  | 'commerce'
  | 'office'
  | 'stock'
  | 'xhs'
  | 'wx'
  | 'config'
  | 'create'
  | 'board'
  | 'plus'
  | 'search'
  | 'pin'
  | 'check'
  | 'alert'
  | 'file'
  | 'phone'
  | 'plug'
  | 'user'
  | 'chevron'
  | 'image'
  | 'sparkles'
  | 'wx-article'
  | 'wx-tietu'

/** Filled domain marks. Lower layers use the same hue at a lower opacity. */
const FILLED: Partial<Record<GlyphName, ReactNode>> = {
  media: (
    <>
      <path d="M12 2.15 3.15 6.85 12 11.55 20.85 6.85 12 2.15Z" />
      <path opacity="0.62" d="M3.15 10.35 12 15.05 20.85 10.35v2.15L12 17.2 3.15 12.5Z" />
      <path opacity="0.36" d="M3.15 15.05 12 19.75 20.85 15.05v2.15L12 21.9 3.15 17.2Z" />
    </>
  ),
  stock: (
    <>
      <rect x="5.62" y="9.15" width="1.16" height="9.7" rx="0.58" />
      <rect x="4.25" y="11.7" width="3.9" height="4.65" rx="0.55" />
      <rect x="11.42" y="3.7" width="1.16" height="15.9" rx="0.58" />
      <rect x="10.05" y="6.85" width="3.9" height="7.05" rx="0.55" />
      <rect x="17.22" y="5.85" width="1.16" height="10.35" rx="0.58" />
      <rect x="15.85" y="8.3" width="3.9" height="4.8" rx="0.55" />
    </>
  ),
  office: (
    <>
      <path fillRule="evenodd" d="M4.15 8.15A1.85 1.85 0 0 1 6 6.3h12a1.85 1.85 0 0 1 1.85 1.85v10.15A1.85 1.85 0 0 1 18 20.15H6a1.85 1.85 0 0 1-1.85-1.85V8.15Zm.15 4.15h15.4v1.7H4.3v-1.7Z" />
      <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" d="M9.15 6.5V5.25A1.55 1.55 0 0 1 10.7 3.7h2.6a1.55 1.55 0 0 1 1.55 1.55V6.5" />
    </>
  ),
  commerce: (
    <>
      <path d="M7.15 8.45h9.7l.85 10.35a1.65 1.65 0 0 1-1.64 1.78H7.94a1.65 1.65 0 0 1-1.64-1.78l.85-10.35Z" />
      <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" d="M9.35 8.45V6.55a2.65 2.65 0 0 1 5.3 0v1.9" />
    </>
  ),
}

const PATH: Record<Exclude<GlyphName, 'media' | 'commerce' | 'office' | 'stock'>, ReactNode> = {
  xhs: (
    <>
      <path d="M5.5 4.2h10.5A2.5 2.5 0 0 1 18.5 6.7v12.8H8A2.5 2.5 0 0 0 5.5 22V4.2Z" />
      <path d="M5.5 19.5A2.5 2.5 0 0 1 8 17h10.5" />
      <path d="M12 13.1c-.85-.75-2.1-1.7-2.1-2.8a1.3 1.3 0 0 1 2.1-.95 1.3 1.3 0 0 1 2.1.95c0 1.1-1.25 2.05-2.1 2.8Z" />
    </>
  ),
  wx: (
    <>
      <path d="M6.2 17.6 4 20.2l.7-3.2A7.2 7.2 0 1 1 12.2 19a7.4 7.4 0 0 1-6-1.4z" />
      <path d="M9 11.2h.01M13.2 11.2h.01" />
    </>
  ),
  config: (
    <>
      <path d="M4 7h3" />
      <path d="M13 7h7" />
      <circle cx="9" cy="7" r="2.15" />
      <path d="M4 12h8" />
      <path d="M18 12h2" />
      <circle cx="15" cy="12" r="2.15" />
      <path d="M4 17h2" />
      <path d="M12 17h8" />
      <circle cx="8" cy="17" r="2.15" />
    </>
  ),
  create: (
    <>
      <path d="M4 20h4l10.2-10.2a1.8 1.8 0 0 0-2.5-2.6L5.5 17.4 4 20z" />
      <path d="m13.2 6.8 2.6 2.6" />
    </>
  ),
  board: (
    <>
      <path d="M4 19.5h16" />
      <path d="M7 16.5V10" />
      <path d="M12 16.5V6" />
      <path d="M17 16.5v-4" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.25" />
      <path d="m16 16 4 4" />
    </>
  ),
  pin: (
    <>
      <path d="M8 4.5h8l-1 5.2 2.2 2.3H6.8L9 9.7 8 4.5z" />
      <path d="M12 12v7.5" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="8.25" />
      <path d="m8.2 12.2 2.6 2.6 5-5.2" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 8v4.5" />
      <path d="M12 16.2h.01" />
    </>
  ),
  file: (
    <>
      <path d="M7 3.5h6.8L19 8.8V20a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7.5 3.5H7z" />
      <path d="M13.5 3.8V9H18.7" />
      <path d="M9 13h6.5" />
      <path d="M9 16.5h4.5" />
    </>
  ),
  plug: (
    <>
      <path d="M8.5 7.5v4" />
      <path d="M15.5 7.5v4" />
      <path d="M7 11.5h10v1.8a5 5 0 0 1-10 0v-1.8z" />
      <path d="M12 18.3V21" />
    </>
  ),
  phone: (
    <>
      <rect x="6.8" y="3.2" width="10.4" height="17.6" rx="2.2" />
      <path d="M10.4 6.1h3.2" />
      <path d="M11 17.6h2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.2" r="3.1" />
      <path d="M5.6 19.4a6.4 6.4 0 0 1 12.8 0" />
    </>
  ),
  chevron: (
    <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
  ),
  image: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="9.5" r="1.5" />
      <path d="m5.5 17 4.2-4.2a1.2 1.2 0 0 1 1.7 0l2.1 2.1 2.2-2.2a1.2 1.2 0 0 1 1.7 0L20.5 16" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3.5 13.7 8.3 18.5 10l-4.8 1.7L12 16.5l-1.7-4.8L5.5 10l4.8-1.7L12 3.5Z" />
      <path d="M18.5 15.5 19.3 17.7 21.5 18.5l-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
    </>
  ),
  'wx-article': (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
      <rect x="7.5" y="6.8" width="9" height="4.2" rx="1" />
      <path d="M7.5 14.3h9" />
      <path d="M7.5 17.3h5.8" />
    </>
  ),
  'wx-tietu': (
    <>
      <rect x="4" y="4.5" width="12.5" height="15" rx="2.2" />
      <circle cx="8.2" cy="9.2" r="1.2" />
      <path d="m5.5 16.5 3.1-3.1a1 1 0 0 1 1.4 0l1.6 1.6 1.4-1.3a1 1 0 0 1 1.4 0l2 1.9" />
      <path d="M16.5 7.5h1.5A2 2 0 0 1 20 9.5v8a2 2 0 0 1-2 2h-1.5" />
    </>
  ),
}

export function Glyph({ name, size = 15 }: { name: GlyphName; size?: number }): ReactNode {
  const painted = FILLED[name]
  if (painted) {
    return (
      <svg
        className="dsh-matrix-studio-glyph"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        {painted}
      </svg>
    )
  }
  return (
    <svg
      className="dsh-matrix-studio-glyph"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATH[name as keyof typeof PATH]}
    </svg>
  )
}
