/**
 * Style certificates for official accounts.
 * Status, time, and which declarations survived. Never a secret or an article.
 */

import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import type { StyleCertificate } from '../shared/style-certificate.js'
import type { StyleFact } from '../shared/style-fingerprint.js'
import { styleCertificateFile } from './profile.js'

const FILE_MODE = 0o600

function factFrom(value: unknown): StyleFact | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined
  const raw = value as { tag?: unknown; property?: unknown }
  if (typeof raw.tag !== 'string' || typeof raw.property !== 'string') return undefined
  if (raw.tag.length === 0 || raw.property.length === 0) return undefined
  return { tag: raw.tag, property: raw.property }
}

function certificateFrom(value: unknown): StyleCertificate | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined
  const raw = value as {
    accountId?: unknown
    probedAt?: unknown
    linksKept?: unknown
    kept?: unknown
    stripped?: unknown
  }
  if (typeof raw.accountId !== 'string' || raw.accountId.length === 0) return undefined
  if (typeof raw.probedAt !== 'string' || Number.isNaN(Date.parse(raw.probedAt))) return undefined
  if (typeof raw.linksKept !== 'boolean') return undefined
  if (!Array.isArray(raw.kept) || !Array.isArray(raw.stripped)) return undefined
  const kept = raw.kept.map(factFrom)
  const stripped = raw.stripped.map(factFrom)
  if (kept.some(item => item === undefined) || stripped.some(item => item === undefined)) return undefined
  return {
    accountId: raw.accountId,
    probedAt: raw.probedAt,
    linksKept: raw.linksKept,
    kept: kept as StyleFact[],
    stripped: stripped as StyleFact[],
  }
}

async function readAll(profileDir: string): Promise<StyleCertificate[]> {
  try {
    const text = await readFile(styleCertificateFile(profileDir), 'utf8')
    const parsed = JSON.parse(text) as { accounts?: unknown }
    if (!Array.isArray(parsed.accounts)) return []
    return parsed.accounts.map(certificateFrom).filter((item): item is StyleCertificate => item !== undefined)
  } catch {
    return []
  }
}

export async function readStyleCertificate(profileDir: string, accountId: string): Promise<StyleCertificate | undefined> {
  const all = await readAll(profileDir)
  return all.find(item => item.accountId === accountId)
}

/** Replace this account's certificate. Other accounts stay. */
export async function writeStyleCertificate(profileDir: string, certificate: StyleCertificate): Promise<void> {
  const all = await readAll(profileDir)
  const next = all.filter(item => item.accountId !== certificate.accountId)
  next.push(certificate)
  const path = styleCertificateFile(profileDir)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, `${JSON.stringify({ accounts: next })}\n`, { mode: FILE_MODE })
  await chmod(path, FILE_MODE)
}
