/**
 * Tencent Cloud API 3.0 signature (TC3-HMAC-SHA256).
 *
 * Signed headers follow the published sample: content-type, host, and the
 * lowercased action. The secret key is an input and is not retained here.
 */
import { createHash, createHmac } from 'node:crypto'

export interface Tc3Input {
  secretId: string
  secretKey: string
  service: string
  host: string
  action: string
  timestamp: number
  payload: string
}

export interface Tc3Signed {
  authorization: string
  contentType: string
  host: string
  action: string
  timestamp: string
  /** Hash of the canonical request, exposed so a test can match the published sample. */
  canonicalHash: string
}

const CONTENT_TYPE = 'application/json; charset=utf-8'

export function signTc3(input: Tc3Input): Tc3Signed {
  const action = input.action.toLowerCase()
  const hashedPayload = sha256(input.payload)
  const canonicalHeaders = `content-type:${CONTENT_TYPE}\nhost:${input.host}\nx-tc-action:${action}\n`
  const signedHeaders = 'content-type;host;x-tc-action'
  const canonicalRequest = [
    'POST',
    '/',
    '',
    canonicalHeaders,
    signedHeaders,
    hashedPayload,
  ].join('\n')
  const canonicalHash = sha256(canonicalRequest)
  const date = utcDate(input.timestamp)
  const scope = `${date}/${input.service}/tc3_request`
  const stringToSign = `TC3-HMAC-SHA256\n${input.timestamp}\n${scope}\n${canonicalHash}`
  const signingKey = hmacRaw(hmacRaw(hmacRaw(`TC3${input.secretKey}`, date), input.service), 'tc3_request')
  const signature = createHmac('sha256', signingKey).update(stringToSign).digest('hex')
  return {
    authorization: `TC3-HMAC-SHA256 Credential=${input.secretId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    contentType: CONTENT_TYPE,
    host: input.host,
    action: input.action,
    timestamp: String(input.timestamp),
    canonicalHash,
  }
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

function hmacRaw(key: string | Buffer, value: string): Buffer {
  return createHmac('sha256', key).update(value).digest()
}

function utcDate(timestamp: number): string {
  const date = new Date(timestamp * 1000)
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${date.getUTCFullYear()}-${month}-${day}`
}
