/**
 * Probe is two steps: a token, then draft count.
 * Credential, permission, and whitelist failures stay distinct. Other codes keep a short platform line.
 */

import type { WxCredentials } from './credentials.js'
import { parseJson, type WxHttp } from './http.js'

const TOKEN_URL = 'https://api.weixin.qq.com/cgi-bin/token'
const DRAFT_COUNT_URL = 'https://api.weixin.qq.com/cgi-bin/draft/count'

const CREDENTIALS = new Set([40001, 40013, 40125, 41002, 41004])
const PERMISSION = new Set([48001, 50002, 61007, 61016])
const WHITELIST = new Set([40164, 61004])

export type ProbeCode = 'credentials' | 'permission' | 'whitelist' | 'platform' | 'network'

export type ProbeResult =
  | { ok: true; accessToken: string }
  | { ok: false; code: ProbeCode; detail?: string }

export function explainWechatError(errcode: number, errmsg: string): { code: ProbeCode; detail?: string } {
  if (WHITELIST.has(errcode) || /whitelist/i.test(errmsg)) return { code: 'whitelist' }
  if (CREDENTIALS.has(errcode)) return { code: 'credentials' }
  if (PERMISSION.has(errcode)) return { code: 'permission' }
  return { code: 'platform', detail: shortMessage(errmsg) }
}

export async function probeDraftAccess(http: WxHttp, credentials: WxCredentials): Promise<ProbeResult> {
  const token = await fetchToken(http, credentials)
  if (!token.ok) return token
  let body: unknown
  try {
    const response = await http.get(`${DRAFT_COUNT_URL}?access_token=${encodeURIComponent(token.accessToken)}`)
    body = parseJson(response.text)
  } catch {
    return { ok: false, code: 'network' }
  }
  const record = asRecord(body)
  if (record !== undefined && typeof record.total_count === 'number' && errorCode(record) === undefined) {
    return token
  }
  if (record !== undefined && errorCode(record) === 0 && typeof record.total_count === 'number') return token
  return failureFrom(record)
}

export async function fetchToken(http: WxHttp, credentials: WxCredentials): Promise<ProbeResult> {
  const url = `${TOKEN_URL}?grant_type=client_credential&appid=${encodeURIComponent(credentials.appId)}&secret=${encodeURIComponent(credentials.appSecret)}`
  let body: unknown
  try {
    const response = await http.get(url)
    body = parseJson(response.text)
  } catch {
    return { ok: false, code: 'network' }
  }
  const record = asRecord(body)
  const accessToken = typeof record?.access_token === 'string' ? record.access_token : ''
  if (accessToken.length > 0 && errorCode(record) === undefined) return { ok: true, accessToken }
  if (accessToken.length > 0 && errorCode(record) === 0) return { ok: true, accessToken }
  return failureFrom(record)
}

/** Extract the caller's outbound IP reported by WeChat 40164/61004 whitelist errors, if present. */
export function extractWhitelistIp(errmsg: string): string | undefined {
  const mappedV4 = /::ffff:((?:\d{1,3}\.){3}\d{1,3})\b/i.exec(errmsg)
  if (mappedV4?.[1]) return mappedV4[1]
  const v4 = /\b((?:\d{1,3}\.){3}\d{1,3})\b/.exec(errmsg)
  if (v4?.[1]) return v4[1]
  const v6 = /(?:^|[\s,(])([0-9a-fA-F]{0,4}(?::[0-9a-fA-F]{0,4}){2,7})(?=$|[\s,)])/.exec(errmsg)
  if (v6?.[1] && v6[1] !== '::' && v6[1].includes(':')) return v6[1]
  return undefined
}

function failureFrom(record: Record<string, unknown> | undefined): ProbeResult {
  if (record === undefined) return { ok: false, code: 'network' }
  const errcode = errorCode(record)
  const errmsg = typeof record.errmsg === 'string' ? record.errmsg : ''
  const explained = explainWechatError(errcode ?? -1, errmsg)
  if (explained.code === 'whitelist') {
    const ip = extractWhitelistIp(errmsg)
    return ip ? { ok: false, code: 'whitelist', detail: ip } : { ok: false, code: 'whitelist' }
  }
  return { ok: false, ...explained }
}

function errorCode(record: Record<string, unknown> | undefined): number | undefined {
  if (record === undefined || record.errcode === undefined) return undefined
  return typeof record.errcode === 'number' ? record.errcode : undefined
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined
  return value as Record<string, unknown>
}

function shortMessage(errmsg: string): string {
  const clean = errmsg.replace(/\s+/g, ' ').replace(/[A-Fa-f0-9]{16,}/g, '…').trim()
  if (clean.length === 0) return '微信返回了未知错误'
  return clean.slice(0, 80)
}
