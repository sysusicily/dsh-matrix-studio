/**
 * Turn a local Office file into Markdown through `wps365-cli`.
 *
 * The CLI only extracts files that already live in a drive, so a local file is
 * uploaded, extracted, then deleted. The access token stays in the CLI keychain;
 * this module asks the CLI to print one for the upload PUT and does not store it.
 */
import { createHash } from 'node:crypto'
import type { MaterialFailure } from '../../shared/material.js'

const COMMAND_TIMEOUT_MS = 60_000
const POLL_LIMIT = 12

export interface CommandResult {
  code: number | null
  stdout: string
  stderr: string
}

export interface WpsParsePorts {
  run(command: string, args: string[], timeoutMs: number): Promise<CommandResult>
  put(url: string, body: Uint8Array, headers: Record<string, string>): Promise<{ ok: boolean }>
  readFile(path: string): Promise<Uint8Array | undefined>
  sleep?(ms: number): Promise<void>
}

export type WpsAuthKind = 'ready' | 'logged-out' | 'no-app'

export type WpsParseResult =
  | { markdown: string; provider: 'office-wps' }
  | WpsFailure

interface WpsFailure {
  failure: MaterialFailure
  detail?: string
}

/** What `auth status` means for the Sources page and for a parse attempt. */
export function classifyWpsAuth(stdout: string, stderr: string, code: number | null): WpsAuthKind {
  const text = `${stdout}\n${stderr}`
  const parsed = parseJson(stdout)
  if (parsed !== undefined) {
    // kdocs-cli auth status JSON: { "authenticated": true, "token_valid"?: true }
    const authenticated = readPath(parsed, ['authenticated'])
    if (authenticated === true) {
      const tokenValid = readPath(parsed, ['token_valid'])
      return tokenValid === false ? 'logged-out' : 'ready'
    }
    if (authenticated === false) return 'logged-out'
    // Legacy wps365-cli JSON: { "delegated": { "available": true }, "configured": true }
    const available = readPath(parsed, ['delegated', 'available'])
    if (available === true) return 'ready'
    const configured = readPath(parsed, ['configured']) ?? readPath(parsed, ['app', 'configured'])
    if (configured === false) return 'no-app'
    if (available === false) return 'logged-out'
  }
  if (/not configured|no client|client id is empty|run config init|unbind/i.test(text)) return 'no-app'
  if (code === 0 && /logged in|login successful|"available"\s*:\s*true|"authenticated"\s*:\s*true/i.test(text)) return 'ready'
  return 'logged-out'
}

/** The device code and the page the CLI asked the user to open. */
export function parseWpsAuthOutput(text: string): { userCode?: string; verifyUrl?: string } {
  const urlMatch = /https?:\/\/[^\s<>"']+/.exec(text)
  const verifyUrl = urlMatch === null ? undefined : urlMatch[0].replace(/[),.;]+$/, '')
  const labeled = /(?:your code|user_code|验证码|设备码)\s*[=:：]\s*([A-Za-z0-9]{4,}(?:-[A-Za-z0-9]{4,})?)/i.exec(text)
  let userCode = labeled?.[1]
  if (userCode === undefined && verifyUrl !== undefined) {
    try {
      const fromQuery = new URL(verifyUrl).searchParams.get('user_code') ?? undefined
      if (fromQuery !== undefined && fromQuery.length > 0) userCode = fromQuery
    } catch {
      // A URL the CLI printed is still shown even when it is not absolute enough to parse.
    }
  }
  return {
    ...(userCode === undefined ? {} : { userCode }),
    ...(verifyUrl === undefined ? {} : { verifyUrl }),
  }
}

/** Upload one local file, extract Markdown, and delete the cloud copy. */
export async function parseLocalOfficeWithWps(path: string, ports: WpsParsePorts): Promise<WpsParseResult> {
  const bytes = await ports.readFile(path)
  if (bytes === undefined) return { failure: 'unreadable' }
  if (bytes.byteLength === 0) return { failure: 'unsupported-format' }

  const status = await ports.run('wps365-cli', ['-o', 'json', 'auth', 'status'], 15_000)
  const auth = classifyWpsAuth(status.stdout, status.stderr, status.code)
  if (auth !== 'ready') return { failure: 'logged-out' }

  const driveId = await findDrive(ports)
  if (typeof driveId !== 'string') return driveId

  const uploaded = await upload(ports, driveId, baseName(path), bytes)
  if ('failure' in uploaded) return uploaded

  try {
    const markdown = await extract(ports, driveId, uploaded.fileId)
    if (typeof markdown !== 'string') return markdown
    return { markdown, provider: 'office-wps' }
  } finally {
    await ports.run(
      'wps365-cli',
      ['-o', 'json', 'api', 'delete', `/v7/drives/${driveId}/files/${uploaded.fileId}`],
      20_000,
    ).catch(() => undefined)
  }
}

async function findDrive(ports: WpsParsePorts): Promise<string | WpsFailure> {
  let listed = await ports.run('wps365-cli', ['-o', 'json', 'drive', 'list', '--allotee-type', 'user'], COMMAND_TIMEOUT_MS)
  if (listed.code !== 0) {
    listed = await ports.run(
      'wps365-cli',
      ['-o', 'json', 'api', 'get', '/v7/drives?allotee_type=user&page_size=20'],
      COMMAND_TIMEOUT_MS,
    )
  }
  if (listed.code !== 0) return { failure: commandFailure(listed), ...(safeDetail(listed.stderr) === undefined ? {} : { detail: safeDetail(listed.stderr) }) }
  const driveId = findDriveId(parseJson(listed.stdout))
  if (driveId === undefined) return { failure: 'failed', detail: 'no drive' }
  return driveId
}

async function upload(
  ports: WpsParsePorts,
  driveId: string,
  name: string,
  bytes: Uint8Array,
): Promise<{ fileId: string } | WpsFailure> {
  const body = JSON.stringify({
    name,
    size: bytes.byteLength,
    on_name_conflict: 'rename',
    hashes: [
      { type: 'sha256', sum: createHash('sha256').update(bytes).digest('hex') },
      { type: 'md5', sum: createHash('md5').update(bytes).digest('hex') },
    ],
  })
  const requested = await ports.run(
    'wps365-cli',
    ['-o', 'json', 'api', 'post', `/v7/drives/${driveId}/files/0/request_upload`, '--data', body],
    COMMAND_TIMEOUT_MS,
  )
  if (requested.code !== 0) {
    return { failure: commandFailure(requested), ...(safeDetail(requested.stderr) === undefined ? {} : { detail: safeDetail(requested.stderr) }) }
  }
  const payload = parseJson(requested.stdout)
  const ticket = findUpload(payload)
  const rapid = findCreatedFileId(payload)
  if (ticket?.url === undefined && rapid !== undefined) return { fileId: rapid }
  if (ticket === undefined || ticket.url === undefined) return { failure: 'failed', detail: 'upload was not accepted' }
  const target = httpsUrl(ticket.url)
  if (target === undefined) return { failure: 'failed', detail: 'upload address was refused' }

  const tokenResult = await ports.run('wps365-cli', ['auth', 'token'], 15_000)
  const token = parseAccessToken(tokenResult.stdout)
  if (tokenResult.code !== 0 || token === undefined) return { failure: 'logged-out' }
  const put = await ports.put(target, bytes, {
    ...ticket.headers,
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/octet-stream',
  })
  if (!put.ok) return { failure: 'network' }

  const committed = await ports.run(
    'wps365-cli',
    ['-o', 'json', 'api', 'post', `/v7/drives/${driveId}/files/0/commit_upload`, '--data', JSON.stringify({ upload_id: ticket.uploadId })],
    COMMAND_TIMEOUT_MS,
  )
  if (committed.code !== 0) {
    return { failure: commandFailure(committed), ...(safeDetail(committed.stderr) === undefined ? {} : { detail: safeDetail(committed.stderr) }) }
  }
  const fileId = findCreatedFileId(parseJson(committed.stdout))
  if (fileId === undefined) return { failure: 'failed', detail: 'upload did not finish' }
  return { fileId }
}

async function extract(ports: WpsParsePorts, driveId: string, fileId: string): Promise<string | WpsFailure> {
  let taskId: string | undefined
  for (let attempt = 0; attempt < POLL_LIMIT; attempt += 1) {
    const query = taskId === undefined
      ? 'format=markdown&include_elements=all&mode=auto'
      : `format=markdown&include_elements=all&mode=async&task_id=${taskId}`
    const result = await ports.run(
      'wps365-cli',
      ['-o', 'json', 'api', 'get', `/v7/drives/${driveId}/files/${fileId}/content?${query}`],
      COMMAND_TIMEOUT_MS,
    )
    if (result.code !== 0) {
      return { failure: commandFailure(result), ...(safeDetail(result.stderr) === undefined ? {} : { detail: safeDetail(result.stderr) }) }
    }
    const payload = parseJson(result.stdout)
    const markdown = findString(payload, 'markdown')
    if (markdown !== undefined && markdown.trim().length > 0) return markdown
    const status = findString(payload, 'task_status')?.toLowerCase()
    if (status === 'failed' || status === 'fail') return { failure: 'failed', detail: 'extract failed' }
    const nextTask = findString(payload, 'task_id')
    if (nextTask !== undefined && isSafeId(nextTask)) taskId = nextTask
    if (status === 'success') return { failure: 'unsupported-format' }
    if (taskId === undefined) return { failure: 'failed', detail: 'empty extract' }
    await (ports.sleep ?? delay)(2_000)
  }
  return { failure: 'network', detail: 'extract timed out' }
}

function commandFailure(result: CommandResult): MaterialFailure {
  const text = `${result.stdout}\n${result.stderr}`
  if (/login|auth|token|unauthor/i.test(text)) return 'logged-out'
  if (/permission|denied|403/i.test(text)) return 'denied'
  if (result.code === null || /timeout/i.test(text)) return 'network'
  return 'failed'
}

/** A short error line with anything that looks like a token removed. */
export function safeDetail(text: string): string | undefined {
  const line = text
    .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
    .replace(/[A-Za-z0-9+/=_-]{40,}/g, '[redacted]')
    .split('\n')
    .map(item => item.trim())
    .find(item => item.length > 0)
  return line === undefined ? undefined : line.slice(0, 160)
}

export function parseAccessToken(stdout: string): string | undefined {
  const trimmed = stdout.trim()
  if (trimmed.length === 0) return undefined
  if (trimmed.startsWith('{')) {
    const token = findString(parseJson(trimmed), 'access_token') ?? findString(parseJson(trimmed), 'token')
    return token === undefined ? undefined : bareToken(token)
  }
  const line = trimmed.split('\n').map(item => item.trim()).find(item => item.length > 0)
  return line === undefined ? undefined : bareToken(line)
}

function bareToken(value: string): string | undefined {
  const token = value.replace(/^Bearer\s+/i, '').trim()
  if (token.length === 0 || /\s/.test(token)) return undefined
  return token
}

function parseJson(text: string): unknown {
  const trimmed = text.trim()
  if (trimmed.length === 0) return undefined
  try {
    return JSON.parse(trimmed) as unknown
  } catch {
    return undefined
  }
}

function readPath(value: unknown, path: string[]): unknown {
  let current = value
  for (const key of path) {
    if (current === null || typeof current !== 'object' || Array.isArray(current)) return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

function findString(value: unknown, key: string): string | undefined {
  if (value === null || typeof value !== 'object') return undefined
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findString(item, key)
      if (found !== undefined) return found
    }
    return undefined
  }
  const record = value as Record<string, unknown>
  const direct = record[key]
  if (typeof direct === 'string' && direct.trim().length > 0) return direct
  for (const child of Object.values(record)) {
    const found = findString(child, key)
    if (found !== undefined) return found
  }
  return undefined
}

/** Prefer the user's own drive when the list names one. */
export function findDriveId(value: unknown): string | undefined {
  const special: string[] = []
  const rest: string[] = []
  walk(value)
  return special[0] ?? rest[0]

  function walk(node: unknown): void {
    if (node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) walk(item)
      return
    }
    const record = node as Record<string, unknown>
    if (typeof record.id === 'string' && isSafeId(record.id) && (record.source !== undefined || record.name !== undefined)) {
      if (record.source === 'special') special.push(record.id)
      else rest.push(record.id)
    }
    for (const child of Object.values(record)) walk(child)
  }
}

function findUpload(value: unknown): { uploadId: string; url?: string; headers: Record<string, string> } | undefined {
  let found: { uploadId: string; url?: string; headers: Record<string, string> } | undefined
  walk(value)
  return found

  function walk(node: unknown): void {
    if (found !== undefined || node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) walk(item)
      return
    }
    const record = node as Record<string, unknown>
    if (typeof record.upload_id === 'string' && isSafeId(record.upload_id)) {
      const store = record.store_request
      const storeRecord = store !== null && typeof store === 'object' && !Array.isArray(store)
        ? store as Record<string, unknown>
        : undefined
      const url = typeof storeRecord?.url === 'string' ? storeRecord.url : undefined
      found = { uploadId: record.upload_id, ...(url === undefined ? {} : { url }), headers: stringHeaders(storeRecord?.headers ?? storeRecord?.header) }
      return
    }
    for (const child of Object.values(record)) walk(child)
  }
}

function findCreatedFileId(value: unknown): string | undefined {
  let found: string | undefined
  walk(value)
  return found

  function walk(node: unknown): void {
    if (found !== undefined || node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) walk(item)
      return
    }
    const record = node as Record<string, unknown>
    if (typeof record.id === 'string' && isSafeId(record.id) && typeof record.name === 'string') {
      found = record.id
      return
    }
    for (const child of Object.values(record)) walk(child)
  }
}

function stringHeaders(value: unknown): Record<string, string> {
  if (Array.isArray(value)) {
    const headers: Record<string, string> = {}
    for (const item of value) {
      if (item === null || typeof item !== 'object') continue
      const record = item as Record<string, unknown>
      const name = record.name ?? record.key
      if (typeof name === 'string' && typeof record.value === 'string') headers[name] = record.value
    }
    return headers
  }
  if (value === null || typeof value !== 'object') return {}
  const headers: Record<string, string> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (typeof item === 'string') headers[key] = item
  }
  return headers
}

function isSafeId(value: string): boolean {
  return /^[A-Za-z0-9_-]{1,256}$/.test(value)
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

function baseName(path: string): string {
  const name = path.split(/[\\/]/).pop()
  return name === undefined || name.length === 0 ? 'document' : name
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => { setTimeout(resolve, ms) })
}
