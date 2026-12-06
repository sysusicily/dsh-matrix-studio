/**
 * Last 公众号 configuration the page can show.
 * AppID and AppSecret stay in the profile secret file. This record keeps the
 * masks and draft defaults, so a refresh, a restart, or a return to the page
 * can paint them before the host answers. A probe failure is not kept.
 * A record that cannot be read is ignored.
 */
import type { AdapterOutcome } from '../shared/adapter.js'
import { studioStorage } from './view-state.js'

export const WX_CONFIG_KEY = 'dsh-matrix-studio:wx-config'

const VERSION = 1
const DETAIL_MAX = 80
/** Empty and ready are account state. Every other reason is a probe or form error. */
const KEPT_REASONS = new Set(['ok', 'unconfigured'])

/** Masks and draft defaults survive a refresh. Probe errors do not. */
export function durableWxConfig(outcome: AdapterOutcome): AdapterOutcome {
  const reason = outcome.reason !== undefined && KEPT_REASONS.has(outcome.reason) ? outcome.reason : undefined
  return {
    status: outcome.status,
    ...(outcome.loggedIn !== undefined ? { loggedIn: outcome.loggedIn } : {}),
    ...(reason !== undefined ? { reason } : {}),
    ...(outcome.appIdMask !== undefined ? { appIdMask: outcome.appIdMask } : {}),
    ...(outcome.secretMask !== undefined ? { secretMask: outcome.secretMask } : {}),
    ...(outcome.draftAuthor !== undefined ? { draftAuthor: outcome.draftAuthor } : {}),
    ...(outcome.draftSourceUrl !== undefined ? { draftSourceUrl: outcome.draftSourceUrl } : {}),
    ...(outcome.openComment !== undefined ? { openComment: outcome.openComment } : {}),
    ...(outcome.fansOnlyComment !== undefined ? { fansOnlyComment: outcome.fansOnlyComment } : {}),
    ...(outcome.mpAppIdMask !== undefined ? { mpAppIdMask: outcome.mpAppIdMask } : {}),
    ...(outcome.mpSecretMask !== undefined ? { mpSecretMask: outcome.mpSecretMask } : {}),
  }
}

export function readWxConfigView(): AdapterOutcome | undefined {
  try {
    const text = studioStorage().getItem(WX_CONFIG_KEY)
    if (text === null || text.length === 0) return undefined
    const parsed = parseWxConfigView(JSON.parse(text))
    return parsed === undefined ? undefined : durableWxConfig(parsed)
  } catch {
    return undefined
  }
}

/** Skip an unavailable host. A private window can refuse the write; the open page still shows the result. */
export function writeWxConfigView(outcome: AdapterOutcome): void {
  if (outcome.status === 'unavailable') return
  const kept = durableWxConfig(outcome)
  const body = {
    version: VERSION,
    status: kept.status,
    ...(kept.loggedIn !== undefined ? { loggedIn: kept.loggedIn } : {}),
    ...(text(kept.reason) !== undefined ? { reason: text(kept.reason) } : {}),
    ...(text(kept.appIdMask) !== undefined ? { appIdMask: text(kept.appIdMask) } : {}),
    ...(text(kept.secretMask) !== undefined ? { secretMask: text(kept.secretMask) } : {}),
    ...(text(kept.draftAuthor, 16) !== undefined ? { draftAuthor: text(kept.draftAuthor, 16) } : {}),
    ...(text(kept.draftSourceUrl, 200) !== undefined ? { draftSourceUrl: text(kept.draftSourceUrl, 200) } : {}),
    ...(kept.openComment !== undefined ? { openComment: kept.openComment === true } : {}),
    ...(kept.fansOnlyComment !== undefined ? { fansOnlyComment: kept.fansOnlyComment === true } : {}),
    ...(text(kept.mpAppIdMask) !== undefined ? { mpAppIdMask: text(kept.mpAppIdMask) } : {}),
    ...(text(kept.mpSecretMask) !== undefined ? { mpSecretMask: text(kept.mpSecretMask) } : {}),
  }
  try {
    studioStorage().setItem(WX_CONFIG_KEY, JSON.stringify(body))
  } catch {
    // A private window can refuse the write. The open page still shows the result.
  }
}

function parseWxConfigView(value: unknown): AdapterOutcome | undefined {
  if (!isRecord(value) || value.version !== VERSION || typeof value.status !== 'string' || value.status.length === 0) {
    return undefined
  }
  const outcome: AdapterOutcome = { status: value.status }
  if (typeof value.loggedIn === 'boolean') outcome.loggedIn = value.loggedIn
  assignText(outcome, 'reason', value.reason)
  assignText(outcome, 'detail', value.detail, DETAIL_MAX)
  assignText(outcome, 'appIdMask', value.appIdMask)
  assignText(outcome, 'secretMask', value.secretMask)
  assignText(outcome, 'draftAuthor', value.draftAuthor, 16)
  assignText(outcome, 'draftSourceUrl', value.draftSourceUrl, 200)
  if (typeof value.openComment === 'boolean') outcome.openComment = value.openComment
  if (typeof value.fansOnlyComment === 'boolean') outcome.fansOnlyComment = value.fansOnlyComment
  assignText(outcome, 'mpAppIdMask', value.mpAppIdMask)
  assignText(outcome, 'mpSecretMask', value.mpSecretMask)
  assignText(outcome, 'mpReason', value.mpReason)
  return outcome
}

function assignText(
  outcome: AdapterOutcome,
  key: 'reason' | 'detail' | 'appIdMask' | 'secretMask' | 'draftAuthor' | 'draftSourceUrl' | 'mpAppIdMask' | 'mpSecretMask' | 'mpReason',
  value: unknown,
  max = 200,
): void {
  const kept = text(value, max)
  if (kept !== undefined) outcome[key] = kept
}

function text(value: unknown, max = 200): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > max) return undefined
  return trimmed
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
