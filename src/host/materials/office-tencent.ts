/**
 * Turn a local Office file into Markdown through Tencent multimodal document parse.
 *
 * Knowledge-engine reconstruct wants a public URL for Word and PowerPoint.
 * This API accepts the file itself, up to the base64 limit, which is what a
 * local drop needs. The secret key is used to sign the request and is not logged.
 */
import type { MaterialFailure } from '../../shared/material.js'
import type { TencentRegion } from '../../shared/office.js'
import { extensionOf } from './registry.js'
import { signTc3 } from './tencent-sign.js'
import { markdownFromZip } from './zip-md.js'

/** Raw size that still base64-encodes under the API's 8MB ceiling. */
export const TENCENT_RAW_MAX_BYTES = 6 * 1024 * 1024

const HOST = 'ocr.tencentcloudapi.com'
const SERVICE = 'ocr'
const VERSION = '2018-11-19'
const POLL_LIMIT = 20

const FILE_TYPE: Record<string, number> = {
  pdf: 1,
  doc: 2,
  docx: 2,
  ppt: 3,
  pptx: 3,
  xls: 4,
  xlsx: 4,
}

export interface TencentParserSecret {
  secretId: string
  secretKey: string
  region: TencentRegion
}

export interface TencentParsePorts {
  readFile(path: string): Promise<Uint8Array | undefined>
  post(url: string, body: string, headers: Record<string, string>): Promise<{ status: number; body: string }>
  get(url: string): Promise<{ status: number; body: Uint8Array }>
  now?: () => number
  sleep?(ms: number): Promise<void>
}

export type TencentParseResult =
  | { markdown: string; provider: 'office-tencent' }
  | { failure: MaterialFailure; detail?: string }

/** Submit one local file and wait until the result zip yields Markdown. */
export async function parseLocalOfficeWithTencent(
  path: string,
  secret: TencentParserSecret,
  ports: TencentParsePorts,
): Promise<TencentParseResult> {
  const fileType = FILE_TYPE[extensionOf(path)]
  if (fileType === undefined) return { failure: 'unsupported-format' }
  const bytes = await ports.readFile(path)
  if (bytes === undefined) return { failure: 'unreadable' }
  if (bytes.byteLength === 0) return { failure: 'unsupported-format' }
  if (bytes.byteLength > TENCENT_RAW_MAX_BYTES) return { failure: 'too-large' }

  const submitted = await call(secret, ports, 'SubmitMultimodalDocParseJob', {
    FileType: fileType,
    FileBase64: Buffer.from(bytes).toString('base64'),
    ResultType: 2,
  })
  if (!submitted.ok) return submitted.result
  const taskId = submitted.body.TaskId
  if (typeof taskId !== 'string' || taskId.length === 0) return { failure: 'failed', detail: 'no task' }

  for (let attempt = 0; attempt < POLL_LIMIT; attempt += 1) {
    const polled = await call(secret, ports, 'DescribeMultimodalDocParseJob', { TaskId: taskId })
    if (!polled.ok) return polled.result
    const status = polled.body.Status
    if (status === 'Success') {
      const url = polled.body.ResultUrl
      if (typeof url !== 'string') return { failure: 'failed', detail: 'no result' }
      const target = httpsUrl(url)
      if (target === undefined) return { failure: 'failed', detail: 'result address was refused' }
      let downloaded: { status: number; body: Uint8Array }
      try {
        downloaded = await ports.get(target)
      } catch {
        return { failure: 'network' }
      }
      if (downloaded.status < 200 || downloaded.status >= 300) return { failure: 'network' }
      const markdown = markdownFromZip(downloaded.body)
      if (markdown === undefined) return { failure: 'failed', detail: 'result had no text' }
      return { markdown, provider: 'office-tencent' }
    }
    if (status === 'Failed' || status === 'Unknown') {
      return failedStatus(polled.body)
    }
    await (ports.sleep ?? delay)(1_500)
  }
  return { failure: 'network', detail: 'parse timed out' }
}

async function call(
  secret: TencentParserSecret,
  ports: TencentParsePorts,
  action: string,
  payload: Record<string, unknown>,
): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; result: TencentParseResult }> {
  const body = JSON.stringify(payload)
  const timestamp = Math.floor((ports.now?.() ?? Date.now()) / 1000)
  const signed = signTc3({
    secretId: secret.secretId,
    secretKey: secret.secretKey,
    service: SERVICE,
    host: HOST,
    action,
    timestamp,
    payload: body,
  })
  let response: { status: number; body: string }
  try {
    response = await ports.post(`https://${HOST}`, body, {
      Authorization: signed.authorization,
      'Content-Type': signed.contentType,
      Host: signed.host,
      'X-TC-Action': signed.action,
      'X-TC-Timestamp': signed.timestamp,
      'X-TC-Version': VERSION,
      'X-TC-Region': secret.region,
    })
  } catch {
    return { ok: false, result: { failure: 'network' } }
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(response.body) as unknown
  } catch {
    return { ok: false, result: { failure: 'failed', detail: 'unreadable answer' } }
  }
  const record = parsed !== null && typeof parsed === 'object' ? parsed as Record<string, unknown> : undefined
  const envelope = record?.Response
  if (envelope === null || typeof envelope !== 'object' || Array.isArray(envelope)) {
    return { ok: false, result: { failure: 'failed', detail: 'unreadable answer' } }
  }
  const answer = envelope as Record<string, unknown>
  const error = answer.Error
  if (error !== null && typeof error === 'object') {
    return { ok: false, result: mapError(error as Record<string, unknown>) }
  }
  if (response.status < 200 || response.status >= 300) return { ok: false, result: { failure: 'network' } }
  return { ok: true, body: answer }
}

function mapError(error: Record<string, unknown>): TencentParseResult {
  const code = typeof error.Code === 'string' ? error.Code : ''
  const message = typeof error.Message === 'string' ? error.Message.slice(0, 160) : undefined
  if (/TooLarge|LimitExceeded/i.test(code)) return { failure: 'too-large', ...(message === undefined ? {} : { detail: message }) }
  if (/AuthFailure|Unauthorized|SecretId/i.test(code)) return { failure: 'not-authorized', ...(message === undefined ? {} : { detail: message }) }
  if (/InvalidFile|FileType|Parameter/i.test(code)) return { failure: 'unsupported-format', ...(message === undefined ? {} : { detail: message }) }
  return { failure: 'failed', ...(message === undefined ? {} : { detail: message }) }
}

function failedStatus(answer: Record<string, unknown>): TencentParseResult {
  const code = typeof answer.ErrorCode === 'string' ? answer.ErrorCode : ''
  const message = typeof answer.ErrorMessage === 'string' ? answer.ErrorMessage.slice(0, 160) : undefined
  if (/TooLarge/i.test(code)) return { failure: 'too-large', ...(message === undefined ? {} : { detail: message }) }
  return { failure: 'failed', ...(message === undefined ? {} : { detail: message }) }
}

function httpsUrl(value: string): string | undefined {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return undefined
    return url.toString()
  } catch {
    return undefined
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => { setTimeout(resolve, ms) })
}
