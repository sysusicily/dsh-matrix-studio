import { describe, expect, it, vi } from 'vitest'
import { csvToMarkdown, ingest, IMAGE_MAX_BYTES, type IngestPorts } from '../src/host/materials/ingest.ts'
import type { MaterialRequest } from '../src/shared/material.ts'

const encoder = new TextEncoder()

function bytes(text: string): Uint8Array {
  return encoder.encode(text)
}

function ports(overrides: Partial<IngestPorts> = {}): IngestPorts {
  return {
    readFile: async () => undefined,
    ...overrides,
  }
}

describe('csvToMarkdown', () => {
  it('builds a table with a header row and separator', () => {
    const table = csvToMarkdown('a,b\n1,2')
    expect(table).toBe('| a | b |\n| --- | --- |\n| 1 | 2 |')
  })

  it('keeps commas inside quotes', () => {
    const table = csvToMarkdown('"一,二",三\n1,2')
    expect(table).toContain('| 一,二 | 三 |')
  })

  it('pads a ragged row', () => {
    expect(csvToMarkdown('a,b\n1')).toContain('| 1 |')
  })

  it('returns an empty string for empty input', () => {
    expect(csvToMarkdown('')).toBe('')
  })
})

describe('pasted material', () => {
  it('marks a local text file that had to be cut', async () => {
    const big = 'a'.repeat(600 * 1024)
    const result = await ingest({ kind: 'local-text', path: '/tmp/big.md' }, ports({
      readFile: async () => ({ bytes: bytes(big), name: 'big.md' }),
    }))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.material.truncated).toBe(true)
  })

  it('does not mark a local text file that fits', async () => {
    const result = await ingest({ kind: 'local-text', path: '/tmp/small.md' }, ports({
      readFile: async () => ({ bytes: bytes('# 小文件'), name: 'small.md' }),
    }))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.material.truncated).toBeUndefined()
  })

  it('titles the material from its first line', async () => {
    const result = await ingest({ kind: 'pasted', text: '春季上新\n\n正文。' }, ports())
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.material.title).toBe('春季上新')
    expect(result.material.provider).toBe('builtin')
  })

  it('rejects blank text', async () => {
    const result = await ingest({ kind: 'pasted', text: '   ' }, ports())
    expect(result).toMatchObject({ ok: false, failure: 'unsupported-format' })
  })

  it('uses the caller title when one is given', async () => {
    const result = await ingest({ kind: 'pasted', text: '正文', title: '我起的名字' }, ports())
    if (!result.ok) throw new Error('expected success')
    expect(result.material.title).toBe('我起的名字')
  })
})

describe('local text', () => {
  it('reads a markdown file as-is', async () => {
    const result = await ingest({ kind: 'local-text', path: '/tmp/说明.md' }, ports({
      readFile: async () => ({ bytes: bytes('# 说明'), name: '说明.md' }),
    }))
    if (!result.ok) throw new Error('expected success')
    expect(result.material.markdown).toBe('# 说明')
    expect(result.material.title).toBe('说明.md')
  })

  it('turns a csv into a table', async () => {
    const result = await ingest({ kind: 'local-text', path: '/tmp/清单.csv' }, ports({
      readFile: async () => ({ bytes: bytes('a,b\n1,2'), name: '清单.csv' }),
    }))
    if (!result.ok) throw new Error('expected success')
    expect(result.material.markdown).toContain('| a | b |')
  })

  it('reports an unreadable file', async () => {
    const result = await ingest({ kind: 'local-text', path: '/tmp/missing.md' }, ports())
    expect(result).toMatchObject({ ok: false, failure: 'unreadable' })
  })

  it('reads a file without an extension as text when the caller says so', async () => {
    const result = await ingest({ kind: 'local-text', path: '/tmp/notes.md' }, ports({
      readFile: async () => ({ bytes: bytes('正文'), name: 'notes.md' }),
    }))
    expect(result.ok).toBe(true)
  })
})

describe('local document', () => {
  it('converts a Word file through the kit', async () => {
    const result = await ingest({ kind: 'local-doc', path: '/tmp/说明.docx' }, ports({
      convertOffice: async () => ({ markdown: '# 说明\n\n正文' }),
    }))
    if (!result.ok) throw new Error('expected success')
    expect(result.material.provider).toBe('office-kit')
    expect(result.material.markdown).toContain('# 说明')
  })

  it('keeps the provider the converter names', async () => {
    const result = await ingest({ kind: 'local-doc', path: '/tmp/说明.docx' }, ports({
      convertOffice: async () => ({ markdown: '# 说明', provider: 'office-wps' }),
    }))
    if (!result.ok) throw new Error('expected success')
    expect(result.material.provider).toBe('office-wps')
  })

  it('reports the kit as unavailable when the host has none', async () => {
    const result = await ingest({ kind: 'local-doc', path: '/tmp/说明.docx' }, ports())
    expect(result).toMatchObject({ ok: false, failure: 'office-unavailable' })
  })

  it('passes a conversion failure through', async () => {
    const result = await ingest({ kind: 'local-doc', path: '/tmp/说明.docx' }, ports({
      convertOffice: async () => ({ failure: 'unsupported-format' }),
    }))
    expect(result).toMatchObject({ ok: false, failure: 'unsupported-format' })
  })

  it('treats an empty conversion as unsupported', async () => {
    const result = await ingest({ kind: 'local-doc', path: '/tmp/说明.docx' }, ports({
      convertOffice: async () => ({ markdown: '   ' }),
    }))
    expect(result).toMatchObject({ ok: false, failure: 'unsupported-format' })
  })

  it('reports a throwing converter as a generic failure', async () => {
    const result = await ingest({ kind: 'local-doc', path: '/tmp/说明.docx' }, ports({
      convertOffice: async () => { throw new Error('boom') },
    }))
    expect(result).toMatchObject({ ok: false, failure: 'failed' })
  })
})

describe('image', () => {
  it('accepts a small png and records a descriptor, not the bytes', async () => {
    const result = await ingest({ kind: 'image', path: '/tmp/图.png' }, ports({
      readFile: async () => ({ bytes: new Uint8Array(1200), name: '图.png' }),
    }))
    if (!result.ok) throw new Error('expected success')
    expect(result.material.kind).toBe('image')
    expect(result.material.markdown).toContain('图.png')
  })

  it('refuses an image above the byte bound', async () => {
    const result = await ingest({ kind: 'image', path: '/tmp/大.png' }, ports({
      readFile: async () => ({ bytes: new Uint8Array(IMAGE_MAX_BYTES + 1), name: '大.png' }),
    }))
    expect(result).toMatchObject({ ok: false, failure: 'image-too-large' })
  })

  it('refuses an empty image', async () => {
    const result = await ingest({ kind: 'image', path: '/tmp/空.png' }, ports({
      readFile: async () => ({ bytes: new Uint8Array(0), name: '空.png' }),
    }))
    expect(result).toMatchObject({ ok: false, failure: 'image-unsupported' })
  })
})

describe('cloud documents', () => {
  it('reports a missing Feishu tool instead of failing silently', async () => {
    const result = await ingest(
      { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/Z1Fj' },
      ports(),
    )
    expect(result).toMatchObject({ ok: false, failure: 'tool-missing' })
  })

  it('fetches a Feishu document when the tool is present', async () => {
    const fetchFeishu = vi.fn(async () => ({ markdown: '# 门店清单', title: '门店清单' }))
    const result = await ingest(
      { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/Z1Fj' },
      ports({ fetchFeishu }),
    )
    if (!result.ok) throw new Error('expected success')
    expect(result.material.provider).toBe('feishu')
    expect(result.material.title).toBe('门店清单')
    expect(fetchFeishu).toHaveBeenCalledOnce()
  })

  it('passes a permission failure through with its detail', async () => {
    const result = await ingest(
      { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/Z1Fj' },
      ports({ fetchFeishu: async () => ({ failure: 'denied', detail: 'no access' }) }),
    )
    expect(result).toEqual({ ok: false, failure: 'denied', detail: 'no access' })
  })

  it('reports Tencent Docs as not connected when the MCP is absent', async () => {
    const result = await ingest({ kind: 'cloud-doc', url: 'https://docs.qq.com/doc/DU3' }, ports())
    expect(result).toMatchObject({ ok: false, failure: 'not-connected' })
  })

  it('fetches a Tencent document when the MCP is present', async () => {
    const result = await ingest(
      { kind: 'cloud-doc', url: 'https://docs.qq.com/doc/DU3' },
      ports({ fetchTencent: async () => ({ markdown: '# 排期', title: '排期' }) }),
    )
    if (!result.ok) throw new Error('expected success')
    expect(result.material.provider).toBe('tencent-docs')
  })

  it('records which Kingsoft path answered', async () => {
    const cli = await ingest(
      { kind: 'cloud-doc', url: 'https://kdocs.cn/l/abc' },
      ports({ fetchWps: async () => ({ markdown: '# 一', provider: 'wps-cli' }) }),
    )
    if (!cli.ok) throw new Error('expected success')
    expect(cli.material.provider).toBe('wps-cli')

    const mcp = await ingest(
      { kind: 'cloud-doc', url: 'https://kdocs.cn/l/abc' },
      ports({ fetchWps: async () => ({ markdown: '# 一', provider: 'wps-mcp' }) }),
    )
    if (!mcp.ok) throw new Error('expected success')
    expect(mcp.material.provider).toBe('wps-mcp')
  })

  it('reports a missing generic fetch port', async () => {
    const result = await ingest({ kind: 'cloud-doc', url: 'https://example.com/a' }, ports())
    expect(result).toMatchObject({ ok: false, failure: 'tool-missing' })
  })

  it('rejects a link that is not a URL', async () => {
    const result = await ingest({ kind: 'cloud-doc', url: 'not a url' }, ports())
    expect(result).toMatchObject({ ok: false, failure: 'unsupported-link' })
  })
})
