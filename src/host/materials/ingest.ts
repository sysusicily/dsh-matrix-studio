/**
 * Turn a request into normalized Markdown.
 *
 * Every provider is injected, so this module never spawns a process, reads the
 * disk, or calls the network on its own. Tests supply fakes; the host supplies
 * the real ports in `createMaterialService`.
 */

import type { MaterialFailure, MaterialRequest } from '../../shared/material.js'
import { MATERIAL_BODY_MAX } from '../../shared/material.js'
import type { SourceKind, SourceProvider } from '../../shared/work.js'
import { classify, extensionOf, recognizeLink } from './registry.js'

/** Bytes of one image the pipeline accepts. */
export const IMAGE_MAX_BYTES = 2_000_000

/** Bytes of one local text file read inline. */
export const LOCAL_TEXT_MAX_BYTES = 512 * 1024

export interface IngestedMaterial {
  kind: SourceKind
  provider: SourceProvider
  title: string
  origin: string
  markdown: string
  /** True when the provider had to cut the body before it reached the snapshot bound. */
  truncated?: boolean
}

export type IngestResult =
  | { ok: true; material: IngestedMaterial }
  | { ok: false; failure: MaterialFailure; detail?: string }

export interface IngestPorts {
  /** Read a local file. Returns undefined when the file is missing or unreadable. */
  readFile(path: string): Promise<{ bytes: Uint8Array; name: string } | undefined>
  /**
   * Convert an Office document to text, or a spreadsheet to CSV.
   * Undefined when the Office kit is not available on this host.
   */
  convertOffice?: (path: string) => Promise<{ markdown: string; provider?: SourceProvider } | { failure: MaterialFailure; detail?: string }>
  /** Fetch a Feishu document through the CLI. */
  fetchFeishu?: (url: string) => Promise<{ markdown: string; title?: string } | { failure: MaterialFailure; detail?: string }>
  /** Fetch a Tencent document through the registered MCP server. */
  fetchTencent?: (url: string) => Promise<{ markdown: string; title?: string } | { failure: MaterialFailure; detail?: string }>
  /** Fetch a Kingsoft document through the CLI first, then MCP. */
  fetchWps?: (url: string) => Promise<{ markdown: string; title?: string; provider: SourceProvider } | { failure: MaterialFailure; detail?: string }>
  /** Fetch a generic page. Absent when the host has no web fetch. */
  fetchWeb?: (url: string) => Promise<{ markdown: string; title?: string } | { failure: MaterialFailure; detail?: string }>
  now?: () => string
}

function baseName(path: string): string {
  const parts = path.split(/[\\/]/)
  return parts[parts.length - 1] ?? path
}

function decodeUtf8(bytes: Uint8Array): string {
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes)
}

/** Turn a CSV into a Markdown table. Rows keep their order; ragged rows pad. */
export function csvToMarkdown(text: string): string {
  const rows = text
    .replaceAll('\r\n', '\n')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => splitCsvLine(line))
  if (rows.length === 0) return ''
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0)
  const pad = (row: string[]): string[] => [...row, ...Array<string>(width - row.length).fill('')]
  const [head, ...rest] = rows
  const lines = [
    `| ${pad(head ?? []).map(cell => cell || ' ').join(' | ')} |`,
    `| ${Array<string>(width).fill('---').join(' | ')} |`,
    ...rest.map(row => `| ${pad(row).map(cell => cell || ' ').join(' | ')} |`),
  ]
  return lines.join('\n')
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = []
  let current = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    if (char === '"') {
      if (quoted && line[index + 1] === '"') { current += '"'; index += 1 } else quoted = !quoted
      continue
    }
    if (char === ',' && !quoted) { cells.push(current.trim()); current = ''; continue }
    current += char
  }
  cells.push(current.trim())
  return cells
}

/** Read one local text file. */
async function localText(ports: IngestPorts, path: string): Promise<IngestResult> {
  const file = await ports.readFile(path)
  if (file === undefined) return { ok: false, failure: 'unreadable' }
  const toMarkdown = (text: string): string => (extensionOf(path) === 'csv' ? csvToMarkdown(text) : text)
  if (file.bytes.length > LOCAL_TEXT_MAX_BYTES) {
    // Still readable, but say the read was bounded rather than silently cutting.
    const text = decodeUtf8(file.bytes.subarray(0, LOCAL_TEXT_MAX_BYTES))
    return {
      ok: true,
      material: {
        kind: 'local-text',
        provider: 'builtin',
        title: baseName(path),
        origin: `file://${path}`,
        markdown: toMarkdown(text),
        truncated: true,
      },
    }
  }
  const text = decodeUtf8(file.bytes)
  return {
    ok: true,
    material: {
      kind: 'local-text',
      provider: 'builtin',
      title: baseName(path),
      origin: `file://${path}`,
      markdown: toMarkdown(text),
    },
  }
}

/** Convert one Office document through the host kit. */
async function localDoc(ports: IngestPorts, path: string): Promise<IngestResult> {
  if (ports.convertOffice === undefined) return { ok: false, failure: 'office-unavailable' }
  let converted: Awaited<ReturnType<NonNullable<IngestPorts['convertOffice']>>>
  try {
    converted = await ports.convertOffice(path)
  } catch {
    return { ok: false, failure: 'failed' }
  }
  if ('failure' in converted) {
    return {
      ok: false,
      failure: converted.failure,
      ...(converted.detail === undefined ? {} : { detail: converted.detail }),
    }
  }
  const markdown = converted.markdown.trim()
  if (markdown.length === 0) return { ok: false, failure: 'unsupported-format' }
  const provider = converted.provider === 'office-wps' || converted.provider === 'office-tencent'
    ? converted.provider
    : 'office-kit'
  return {
    ok: true,
    material: {
      kind: 'local-doc',
      provider,
      title: baseName(path),
      origin: `file://${path}`,
      markdown: markdown.slice(0, MATERIAL_BODY_MAX),
    },
  }
}

/** Check one image without decoding it. The page shows the alt text as caption. */
async function localImage(ports: IngestPorts, path: string): Promise<IngestResult> {
  const file = await ports.readFile(path)
  if (file === undefined) return { ok: false, failure: 'unreadable' }
  if (file.bytes.length === 0) return { ok: false, failure: 'image-unsupported' }
  if (file.bytes.length > IMAGE_MAX_BYTES) return { ok: false, failure: 'image-too-large' }
  const ext = extensionOf(path)
  if (!['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return { ok: false, failure: 'image-unsupported' }
  return {
    ok: true,
    material: {
      kind: 'image',
      provider: 'builtin',
      title: baseName(path),
      origin: `file://${path}`,
      // The image itself is attached to the prompt as an image block; the
      // snapshot keeps only a descriptor so the work file stays text.
      markdown: `![${baseName(path)}](${path})`,
    },
  }
}

/** Fetch one cloud document through the provider its host implies. */
async function cloudDoc(ports: IngestPorts, url: string): Promise<IngestResult> {
  const recognized = recognizeLink(url)
  if (recognized === undefined) return { ok: false, failure: 'unsupported-link' }
  if (recognized.provider === 'web' || recognized.provider === 'wechat') {
    if (ports.fetchWeb === undefined) return { ok: false, failure: 'tool-missing' }
    const result = await ports.fetchWeb(recognized.url)
    if ('failure' in result) return { ok: false, ...(result.detail === undefined ? { failure: result.failure } : { failure: result.failure, detail: result.detail }) }
    return {
      ok: true,
      material: {
        kind: 'cloud-doc',
        provider: 'web-fetch',
        title: result.title ?? recognized.url,
        origin: recognized.url,
        markdown: result.markdown.slice(0, MATERIAL_BODY_MAX),
      },
    }
  }
  if (recognized.provider === 'feishu') {
    if (ports.fetchFeishu === undefined) return { ok: false, failure: 'tool-missing' }
    const result = await ports.fetchFeishu(recognized.url)
    if ('failure' in result) return { ok: false, ...(result.detail === undefined ? { failure: result.failure } : { failure: result.failure, detail: result.detail }) }
    return {
      ok: true,
      material: {
        kind: 'cloud-doc',
        provider: 'feishu',
        title: result.title ?? '飞书文档',
        origin: recognized.url,
        markdown: result.markdown.slice(0, MATERIAL_BODY_MAX),
      },
    }
  }
  if (recognized.provider === 'tencent-docs') {
    if (ports.fetchTencent === undefined) return { ok: false, failure: 'not-connected' }
    const result = await ports.fetchTencent(recognized.url)
    if ('failure' in result) return { ok: false, ...(result.detail === undefined ? { failure: result.failure } : { failure: result.failure, detail: result.detail }) }
    return {
      ok: true,
      material: {
        kind: 'cloud-doc',
        provider: 'tencent-docs',
        title: result.title ?? '腾讯文档',
        origin: recognized.url,
        markdown: result.markdown.slice(0, MATERIAL_BODY_MAX),
      },
    }
  }
  if (ports.fetchWps === undefined) return { ok: false, failure: 'tool-missing' }
  const result = await ports.fetchWps(recognized.url)
  if ('failure' in result) return { ok: false, ...(result.detail === undefined ? { failure: result.failure } : { failure: result.failure, detail: result.detail }) }
  return {
    ok: true,
    material: {
      kind: 'cloud-doc',
      provider: result.provider,
      title: result.title ?? '金山文档',
      origin: recognized.url,
      markdown: result.markdown.slice(0, MATERIAL_BODY_MAX),
    },
  }
}

/** Normalize one request. The provider choice comes from `registry.classify`. */
export async function ingest(request: MaterialRequest, ports: IngestPorts): Promise<IngestResult> {
  const kind = classify(request)
  if (kind === 'unknown') {
    // A cloud document whose link cannot be read is a link problem, not a
    // format problem; the page tells the user to paste the body instead.
    return { ok: false, failure: request.kind === 'cloud-doc' ? 'unsupported-link' : 'unsupported-format' }
  }
  if (kind === 'pasted') {
    const text = (request.text ?? '').trim()
    if (text.length === 0) return { ok: false, failure: 'unsupported-format' }
    const firstLine = text.split('\n')[0] ?? ''
    return {
      ok: true,
      material: {
        kind: 'pasted',
        provider: 'builtin',
        title: request.title?.trim() || (firstLine.length > 0 ? firstLine.slice(0, 40) : '粘贴的正文'),
        origin: 'pasted',
        markdown: text.slice(0, MATERIAL_BODY_MAX),
      },
    }
  }
  if (kind === 'local-text') {
    const path = (request.path ?? '').trim()
    return path.length === 0 ? { ok: false, failure: 'unreadable' } : localText(ports, path)
  }
  if (kind === 'local-doc') {
    const path = (request.path ?? '').trim()
    return path.length === 0 ? { ok: false, failure: 'unreadable' } : localDoc(ports, path)
  }
  if (kind === 'image') {
    const path = (request.path ?? '').trim()
    return path.length === 0 ? { ok: false, failure: 'unreadable' } : localImage(ports, path)
  }
  const url = (request.url ?? '').trim()
  return url.length === 0 ? { ok: false, failure: 'unsupported-link' } : cloudDoc(ports, url)
}
