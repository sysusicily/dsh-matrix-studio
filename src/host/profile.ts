/**
 * Profile directory comes from the host. This module does not invent a home.
 * Works live in `dsh-matrix-studio/works/`. Secrets live beside that directory.
 */
import { join } from 'node:path'

export function profileDirectory(ctx: object): string | undefined {
  try {
    const profile = (ctx as { profileContext?: { dir?: unknown } }).profileContext?.dir
    if (typeof profile === 'string' && profile.length > 0) return profile
  } catch {
    // profileContext is absent outside a profile launch.
  }
  const home = process.env.DSH_HOME
  if (home === undefined || home.length === 0) return undefined
  const name = process.env.DSH_PROFILE
  const profile = name === undefined || name.length === 0 ? 'default' : name
  return join(home, 'profiles', profile)
}

export function worksDirectory(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'works')
}

/** Material snapshots, one directory per work. Bodies live here, not in the work file. */
export function materialsDirectory(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'materials')
}

/** Whole-article version snapshots, one directory per work. */
export function versionsDirectory(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'versions')
}

/** Last seen digest per document origin, for the "source changed" hint. */
export function sourceCacheFile(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'source-cache.json')
}

/** Last tool detection result. Status and time only; never a token or path. */
export function toolStateFile(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'tool-state.json')
}

/** Which declarations each official account kept. No secret and no article body. */
export function styleCertificateFile(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'style-certificates.json')
}

/** Which local Office parser the profile uses. Not a secret. */
export function officeEngineFile(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'office-engine.json')
}

export function secretFile(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'secrets.json')
}

/** Draft defaults kept for a profile that has not been migrated. This file holds no AppSecret. */
export function wxSettingsFile(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'wx-settings.json')
}

/** Official-account names and draft defaults. AppSecret stays in the secret file. */
export function wxAccountsFile(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'wx-accounts.json')
}

/** Yesterday's datacube pull. Opening the board again reads this before the network. */
export function boardCacheFile(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', 'board-cache.json')
}
