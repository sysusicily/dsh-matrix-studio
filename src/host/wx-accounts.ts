/**
 * Official-account roster. Names and draft defaults live here.
 * AppSecret stays in the secret file, keyed by the same account id.
 */
import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { EMPTY_DRAFT_SETTINGS, settingsFromFile, type WxDraftSettings } from '../modules/media/channels/wx/settings.js'
import type { WxCredentials } from '../modules/media/channels/wx/credentials.js'
import { wxAccountsFile } from './profile.js'

const FILE_MODE = 0o600
const LABEL_MAX = 32
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/

export interface WxAccount {
  id: string
  label: string
  appId: string
  author: string
  contentSourceUrl: string
  openComment: boolean
  fansOnlyComment: boolean
  defaultArticleTheme?: string
  defaultTietuSkin?: string
  customForbiddenWords?: string[]
  strictCompliance?: boolean
}

export interface WxRoster {
  version: 1
  legacyAccountId?: string
  worksMigrated: boolean
  accounts: WxAccount[]
}

export function emptyRoster(): WxRoster {
  return { version: 1, worksMigrated: false, accounts: [] }
}

export function createAccountId(): string {
  return globalThis.crypto.randomUUID()
}

export function readAccountLabel(value: string): string | undefined {
  const label = value.trim()
  if (label.length === 0 || label.length > LABEL_MAX) return undefined
  return label
}

export function accountSettings(account: WxAccount): WxDraftSettings {
  return {
    author: account.author,
    contentSourceUrl: account.contentSourceUrl,
    openComment: account.openComment,
    fansOnlyComment: account.fansOnlyComment,
    ...(account.defaultArticleTheme !== undefined ? { defaultArticleTheme: account.defaultArticleTheme } : {}),
    ...(account.defaultTietuSkin !== undefined ? { defaultTietuSkin: account.defaultTietuSkin } : {}),
    ...(account.customForbiddenWords !== undefined && account.customForbiddenWords.length > 0
      ? { customForbiddenWords: [...account.customForbiddenWords] } : {}),
    ...(account.strictCompliance !== undefined ? { strictCompliance: account.strictCompliance } : {}),
  }
}

export function withAccountSettings(account: WxAccount, settings: WxDraftSettings): WxAccount {
  return {
    ...account,
    author: settings.author,
    contentSourceUrl: settings.contentSourceUrl,
    openComment: settings.openComment,
    fansOnlyComment: settings.fansOnlyComment,
    ...(settings.defaultArticleTheme !== undefined ? { defaultArticleTheme: settings.defaultArticleTheme } : {}),
    ...(settings.defaultTietuSkin !== undefined ? { defaultTietuSkin: settings.defaultTietuSkin } : {}),
    ...(settings.customForbiddenWords !== undefined && settings.customForbiddenWords.length > 0
      ? { customForbiddenWords: [...settings.customForbiddenWords] } : {}),
    ...(settings.strictCompliance !== undefined ? { strictCompliance: settings.strictCompliance } : {}),
  }
}

export async function readRoster(profileDir: string): Promise<WxRoster> {
  try {
    const text = await readFile(wxAccountsFile(profileDir), 'utf8')
    return rosterFrom(JSON.parse(text) as unknown)
  } catch {
    return emptyRoster()
  }
}

export async function writeRoster(profileDir: string, roster: WxRoster): Promise<void> {
  const path = wxAccountsFile(profileDir)
  await mkdir(dirname(path), { recursive: true })
  const body = {
    version: 1 as const,
    worksMigrated: roster.worksMigrated,
    ...(roster.legacyAccountId !== undefined ? { legacyAccountId: roster.legacyAccountId } : {}),
    accounts: roster.accounts.map(account => ({ ...accountSettings(account), ...account })),
  }
  await writeFile(path, `${JSON.stringify(body)}\n`, { mode: FILE_MODE })
  await chmod(path, FILE_MODE)
}

function rosterFrom(value: unknown): WxRoster {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.accounts)) return emptyRoster()
  const accounts: WxAccount[] = []
  for (const item of value.accounts) {
    const account = accountFrom(item)
    if (account === undefined || accounts.some(saved => saved.id === account.id || saved.appId === account.appId)) continue
    accounts.push(account)
  }
  const legacy = typeof value.legacyAccountId === 'string' && ID_PATTERN.test(value.legacyAccountId)
    ? value.legacyAccountId
    : undefined
  return {
    version: 1,
    worksMigrated: value.worksMigrated === true,
    ...(legacy !== undefined ? { legacyAccountId: legacy } : {}),
    accounts,
  }
}

function accountFrom(value: unknown): WxAccount | undefined {
  if (!isRecord(value) || typeof value.id !== 'string' || !ID_PATTERN.test(value.id)) return undefined
  const label = typeof value.label === 'string' ? readAccountLabel(value.label) : undefined
  if (label === undefined || typeof value.appId !== 'string' || value.appId.trim().length === 0) return undefined
  const settings = settingsFromFile(value)
  return {
    id: value.id,
    label,
    appId: value.appId.trim(),
    ...settings,
  }
}

export function blankAccount(id: string, label: string, credentials: WxCredentials): WxAccount {
  return {
    id,
    label,
    appId: credentials.appId,
    ...EMPTY_DRAFT_SETTINGS,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
