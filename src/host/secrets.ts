/**
 * Secret file sits beside the work directory and is owner-read/write only.
 * WeChat credentials are written here. A work file never receives them.
 */
import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, sep } from 'node:path'
import type { WxCredentials } from '../modules/media/channels/wx/credentials.js'
import { secretFile, worksDirectory } from './profile.js'
import { blankAccount, createAccountId, readRoster, writeRoster } from './wx-accounts.js'

/** Owner read and write. Group and others get nothing. */
export const SECRET_FILE_MODE = 0o600

const EMPTY_ENVELOPE = '{"version":1}\n'

export interface SecretStoreRequirement {
  path: string
  mode: number
}

export function secretStoreRequirement(profileDir: string): SecretStoreRequirement {
  const path = secretFile(profileDir)
  const works = `${worksDirectory(profileDir)}${sep}`
  if (path.startsWith(works)) throw new Error('secret store must stay outside the work directory')
  return { path, mode: SECRET_FILE_MODE }
}

/**
 * Create the empty secret file when it is missing, then tighten the mode.
 * An existing file is left byte-for-byte alone so a later adapter's secrets are not wiped.
 */
export async function ensureSecretStore(profileDir: string): Promise<SecretStoreRequirement> {
  const requirement = secretStoreRequirement(profileDir)
  await mkdir(dirname(requirement.path), { recursive: true })
  try {
    await writeFile(requirement.path, EMPTY_ENVELOPE, { flag: 'wx', mode: SECRET_FILE_MODE })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
  }
  await chmod(requirement.path, SECRET_FILE_MODE)
  return requirement
}

/** Undefined when the file is missing, unreadable, or has no WeChat pair. A bad file is not probed. */
export async function readWxCredentials(profileDir: string): Promise<WxCredentials | undefined> {
  const secrets = await readWxAccountSecrets(profileDir)
  if (secrets === undefined) return undefined
  const roster = await readRoster(profileDir)
  const first = roster.accounts[0]
  if (first !== undefined && secrets[first.id] !== undefined) return secrets[first.id]
  const envelope = await readSecretEnvelope(profileDir)
  return credentialsFrom(envelope?.wx)
}

/** Secrets keyed by account id. Undefined when the file is missing or unreadable. */
export async function readWxAccountSecrets(profileDir: string): Promise<Record<string, WxCredentials> | undefined> {
  const envelope = await readSecretEnvelope(profileDir)
  if (envelope === undefined) return undefined
  return accountSecretsFrom(envelope.wxAccounts)
}

export async function writeWxAccountSecret(profileDir: string, accountId: string, credentials: WxCredentials): Promise<void> {
  const current = await readSecretEnvelope(profileDir) ?? { version: 2 }
  const secrets = accountSecretsFrom(current.wxAccounts)
  secrets[accountId] = { appId: credentials.appId, appSecret: credentials.appSecret }
  const next: Record<string, unknown> = { ...current, wxAccounts: secrets }
  delete next.wx
  await writeEnvelope(profileDir, next)
}

/** A version 1 file with no official pair becomes version 2 so it is not imported again. */
export async function sealWxAccountsEnvelope(profileDir: string): Promise<void> {
  const current = await readSecretEnvelope(profileDir)
  if (current === undefined || current.version === 2) return
  const next: Record<string, unknown> = { ...current, wxAccounts: accountSecretsFrom(current.wxAccounts) }
  delete next.wx
  await writeEnvelope(profileDir, next)
}

export async function deleteWxAccountSecret(profileDir: string, accountId: string): Promise<void> {
  const current = await readSecretEnvelope(profileDir) ?? { version: 2 }
  const secrets = accountSecretsFrom(current.wxAccounts)
  delete secrets[accountId]
  const next: Record<string, unknown> = { ...current, wxAccounts: secrets }
  delete next.wx
  await writeEnvelope(profileDir, next)
}

function credentialsFrom(value: unknown): WxCredentials | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined
  const record = value as { appId?: unknown; appSecret?: unknown }
  if (typeof record.appId !== 'string' || typeof record.appSecret !== 'string') return undefined
  const appId = record.appId.trim()
  const appSecret = record.appSecret.trim()
  if (appId.length === 0 || appSecret.length === 0) return undefined
  return { appId, appSecret }
}

/** Undefined when the envelope has no mini-program pair. The official-account pair is left untouched. */
export async function readWxMpCredentials(profileDir: string): Promise<WxCredentials | undefined> {
  const envelope = await readSecretEnvelope(profileDir)
  return credentialsFrom(envelope?.wxmp)
}

/** Merge the mini-program pair. The official-account pair stays in the same file. */
export async function writeWxMpCredentials(profileDir: string, credentials: WxCredentials): Promise<void> {
  const current = await readSecretEnvelope(profileDir) ?? { version: 1 }
  await writeEnvelope(profileDir, {
    ...current,
    wxmp: { appId: credentials.appId, appSecret: credentials.appSecret },
  })
}

/**
 * Write the first account, creating one named 公众号 when the roster is empty.
 * Callers that already picked an account use `writeWxAccountSecret`.
 */
export async function writeWxCredentials(profileDir: string, credentials: WxCredentials): Promise<void> {
  const roster = await readRoster(profileDir)
  const first = roster.accounts[0]
  if (first === undefined) {
    const account = blankAccount(createAccountId(), '公众号', credentials)
    await writeRoster(profileDir, { ...roster, accounts: [account] })
    await writeWxAccountSecret(profileDir, account.id, credentials)
    return
  }
  await writeRoster(profileDir, {
    ...roster,
    accounts: roster.accounts.map(account => account.id === first.id ? { ...account, appId: credentials.appId } : account),
  })
  await writeWxAccountSecret(profileDir, first.id, credentials)
}

/** Remove the first account's secret. The mini-program pair and the roster entry stay. */
export async function clearWxCredentials(profileDir: string): Promise<void> {
  const roster = await readRoster(profileDir)
  const first = roster.accounts[0]
  if (first !== undefined) {
    await deleteWxAccountSecret(profileDir, first.id)
    return
  }
  const current = await readSecretEnvelope(profileDir) ?? { version: 1 }
  const next = { ...current }
  delete next.wx
  await writeEnvelope(profileDir, next)
}

/** Remove the mini-program pair. The official-account pair stays in the same file. */
export async function clearWxMpCredentials(profileDir: string): Promise<void> {
  const current = await readSecretEnvelope(profileDir) ?? { version: 1 }
  const next = { ...current }
  delete next.wxmp
  await writeEnvelope(profileDir, next)
}

export interface TencentParserSecret {
  secretId: string
  secretKey: string
  region: 'ap-guangzhou' | 'ap-beijing'
}

/** The saved Tencent parser secret, or undefined when the file has none. */
export async function readTencentParserSecret(profileDir: string): Promise<TencentParserSecret | undefined> {
  const envelope = await readSecretEnvelope(profileDir)
  return tencentParserFrom(envelope?.tencentParser)
}

/** Merge the Tencent parser secret. WeChat pairs in the same file stay put. */
export async function writeTencentParserSecret(profileDir: string, secret: TencentParserSecret): Promise<void> {
  const current = await readSecretEnvelope(profileDir) ?? { version: 1 }
  await writeEnvelope(profileDir, {
    ...current,
    tencentParser: {
      secretId: secret.secretId,
      secretKey: secret.secretKey,
      region: secret.region,
    },
  })
}

function tencentParserFrom(value: unknown): TencentParserSecret | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined
  const record = value as { secretId?: unknown; secretKey?: unknown; region?: unknown }
  if (typeof record.secretId !== 'string' || typeof record.secretKey !== 'string') return undefined
  const secretId = record.secretId.trim()
  const secretKey = record.secretKey.trim()
  if (secretId.length === 0 || secretKey.length === 0 || /\s/.test(secretId) || /\s/.test(secretKey)) return undefined
  if (record.region !== 'ap-guangzhou' && record.region !== 'ap-beijing') return undefined
  return { secretId, secretKey, region: record.region }
}

async function writeEnvelope(profileDir: string, body: Record<string, unknown>): Promise<void> {
  const requirement = await ensureSecretStore(profileDir)
  const version = body.wxAccounts !== undefined || body.version === 2 ? 2 : 1
  const next = { ...body, version }
  await writeFile(requirement.path, `${JSON.stringify(next)}\n`, { mode: SECRET_FILE_MODE })
  await chmod(requirement.path, SECRET_FILE_MODE)
}

function accountSecretsFrom(value: unknown): Record<string, WxCredentials> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return {}
  const secrets: Record<string, WxCredentials> = {}
  for (const [id, item] of Object.entries(value as Record<string, unknown>)) {
    const credentials = credentialsFrom(item)
    if (credentials !== undefined) secrets[id] = credentials
  }
  return secrets
}

async function readSecretEnvelope(profileDir: string): Promise<Record<string, unknown> | undefined> {
  try {
    const text = await readFile(secretFile(profileDir), 'utf8')
    const parsed = JSON.parse(text) as unknown
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined
    const version = (parsed as { version?: unknown }).version
    if (version !== 1 && version !== 2) return undefined
    return parsed as Record<string, unknown>
  } catch {
    return undefined
  }
}
