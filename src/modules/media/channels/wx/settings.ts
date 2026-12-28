/**
 * Defaults applied when a work is written into the official draft box.
 * These are not secrets. An empty source URL means the draft field stays blank.
 */

export interface WxDraftSettings {
  author: string
  contentSourceUrl: string
  openComment: boolean
  fansOnlyComment: boolean
  defaultArticleTheme?: string
  defaultTietuSkin?: string
  customForbiddenWords?: string[]
  strictCompliance?: boolean
}

export const EMPTY_DRAFT_SETTINGS: WxDraftSettings = {
  author: '',
  contentSourceUrl: '',
  openComment: false,
  fansOnlyComment: false,
}

const AUTHOR_MAX = 16
const URL_MAX = 200

/** Keep an http(s) URL. Anything else becomes empty so the draft field is omitted. */
export function normalizeSourceUrl(value: string): string {
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > URL_MAX) return ''
  if (!/^https?:\/\//i.test(trimmed)) return ''
  if (/\s/.test(trimmed)) return ''
  return trimmed
}

/**
 * Fold a partial settings object onto the stored defaults.
 * Keys that are absent stay as they are. An empty author or source URL clears that field.
 * A non-empty source URL that is not http(s) is refused so nothing is stored.
 */
export function mergeDraftSettings(
  current: WxDraftSettings,
  patch: unknown,
): { ok: true; settings: WxDraftSettings } | { ok: false } {
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) return { ok: false }
  const raw = patch as Record<string, unknown>
  let author = current.author
  if ('author' in raw) author = typeof raw.author === 'string' ? raw.author.trim().slice(0, AUTHOR_MAX) : ''
  let contentSourceUrl = current.contentSourceUrl
  if ('contentSourceUrl' in raw) {
    const rawUrl = typeof raw.contentSourceUrl === 'string' ? raw.contentSourceUrl.trim() : ''
    if (rawUrl.length > 0 && normalizeSourceUrl(rawUrl).length === 0) return { ok: false }
    contentSourceUrl = normalizeSourceUrl(rawUrl)
  }
  let openComment = current.openComment
  if ('openComment' in raw) openComment = raw.openComment === true
  let fansOnlyComment = current.fansOnlyComment
  if ('fansOnlyComment' in raw) fansOnlyComment = raw.fansOnlyComment === true
  if (!openComment) fansOnlyComment = false
  let defaultArticleTheme = current.defaultArticleTheme
  if ('defaultArticleTheme' in raw && typeof raw.defaultArticleTheme === 'string') {
    const t = raw.defaultArticleTheme.trim()
    defaultArticleTheme = t.length > 0 ? t : undefined
  }
  let defaultTietuSkin = current.defaultTietuSkin
  if ('defaultTietuSkin' in raw && typeof raw.defaultTietuSkin === 'string') {
    const s = raw.defaultTietuSkin.trim()
    defaultTietuSkin = s.length > 0 ? s : undefined
  }
  let customForbiddenWords = current.customForbiddenWords
  if ('customForbiddenWords' in raw) {
    if (Array.isArray(raw.customForbiddenWords)) {
      customForbiddenWords = raw.customForbiddenWords
        .filter((w): w is string => typeof w === 'string')
        .map(w => w.trim())
        .filter(w => w.length > 0)
        .slice(0, 60)
    } else if (typeof raw.customForbiddenWords === 'string') {
      customForbiddenWords = raw.customForbiddenWords
        .split(/[,，\n]/)
        .map(w => w.trim())
        .filter(w => w.length > 0)
        .slice(0, 60)
    }
  }
  let strictCompliance = current.strictCompliance
  if ('strictCompliance' in raw && typeof raw.strictCompliance === 'boolean') {
    strictCompliance = raw.strictCompliance
  }
  return {
    ok: true,
    settings: {
      author,
      contentSourceUrl,
      openComment,
      fansOnlyComment,
      ...(defaultArticleTheme !== undefined ? { defaultArticleTheme } : {}),
      ...(defaultTietuSkin !== undefined ? { defaultTietuSkin } : {}),
      ...(customForbiddenWords !== undefined && customForbiddenWords.length > 0 ? { customForbiddenWords } : {}),
      ...(strictCompliance !== undefined ? { strictCompliance } : {}),
    },
  }
}

/** Read a full settings object. Missing fields fall back to the empty defaults. */
export function parseDraftSettings(value: unknown): { ok: true; settings: WxDraftSettings } | { ok: false } {
  return mergeDraftSettings(EMPTY_DRAFT_SETTINGS, value)
}

/** A stored file. Missing or foreign fields fall back to the empty defaults. */
export function settingsFromFile(value: unknown): WxDraftSettings {
  const parsed = parseDraftSettings(value)
  return parsed.ok ? parsed.settings : EMPTY_DRAFT_SETTINGS
}
