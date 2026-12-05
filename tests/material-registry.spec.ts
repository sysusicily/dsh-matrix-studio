import { describe, expect, it } from 'vitest'
import { classify, extensionOf, linkSupport, looksLikeLink, recognizeLink } from '../src/host/materials/registry.ts'

describe('extensionOf', () => {
  it('lowercases the extension', () => {
    expect(extensionOf('/tmp/说明.DOCX')).toBe('docx')
  })

  it('returns empty for a path without an extension', () => {
    expect(extensionOf('/tmp/notes')).toBe('')
  })
})

describe('recognizeLink', () => {
  it('recognizes a Feishu docx link', () => {
    expect(recognizeLink('https://acme.feishu.cn/docx/Z1FjAbCd')).toMatchObject({ provider: 'feishu' })
  })

  it('recognizes a Feishu wiki link', () => {
    expect(recognizeLink('https://acme.feishu.cn/wiki/AbCdEf')).toMatchObject({ provider: 'feishu' })
  })

  it('recognizes the international Feishu host', () => {
    expect(recognizeLink('https://acme.larksuite.com/docx/AbCd')).toMatchObject({ provider: 'feishu' })
  })

  it('recognizes a Tencent Docs link', () => {
    expect(recognizeLink('https://docs.qq.com/doc/DU3V6Z1')).toMatchObject({ provider: 'tencent-docs' })
    expect(recognizeLink('https://docs.qq.com/sheet/DWk1x')).toMatchObject({ provider: 'tencent-docs' })
  })

  it('recognizes a Kingsoft link', () => {
    expect(recognizeLink('https://kdocs.cn/l/cnAbCdEf')).toMatchObject({ provider: 'wps' })
  })

  it('recognizes a WeChat article as a public page, not a document', () => {
    expect(recognizeLink('https://mp.weixin.qq.com/s/AbCdEf')).toMatchObject({ provider: 'wechat' })
  })

  it('falls back to a generic web link', () => {
    expect(recognizeLink('https://example.com/post/1')).toMatchObject({ provider: 'web' })
  })

  it('refuses a non-http scheme', () => {
    expect(recognizeLink('ftp://example.com/a.docx')).toBeUndefined()
    expect(recognizeLink('file:///tmp/a.docx')).toBeUndefined()
  })

  it('refuses a sentence that is not a URL', () => {
    expect(recognizeLink('帮我写一篇春季上新')).toBeUndefined()
  })

  it('does not fetch anything: it is a pure classifier', () => {
    // The function has no await and no global access; this test documents that.
    expect(recognizeLink('https://acme.feishu.cn/docx/x')?.url).toBe('https://acme.feishu.cn/docx/x')
  })
})

describe('looksLikeLink', () => {
  it('accepts a URL and rejects prose', () => {
    expect(looksLikeLink('https://kdocs.cn/l/abc')).toBe(true)
    expect(looksLikeLink('春季上新')).toBe(false)
  })
})

describe('classify', () => {
  it('classifies a markdown file as local text', () => {
    expect(classify({ kind: 'local-text', path: '/tmp/a.md' })).toBe('local-text')
    expect(classify({ kind: 'local-text', path: '/tmp/a.csv' })).toBe('local-text')
  })

  it('classifies a Word file as a local document whatever the caller said', () => {
    expect(classify({ kind: 'local-text', path: '/tmp/a.docx' })).toBe('local-doc')
    expect(classify({ kind: 'local-text', path: '/tmp/a.pdf' })).toBe('local-doc')
  })

  it('classifies an image by extension', () => {
    expect(classify({ kind: 'local-text', path: '/tmp/a.JPG' })).toBe('image')
  })

  it('rejects an unknown extension', () => {
    expect(classify({ kind: 'local-text', path: '/tmp/a.bin' })).toBe('unknown')
  })

  it('classifies a document URL as a cloud document', () => {
    expect(classify({ kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/x' })).toBe('cloud-doc')
  })

  it('rejects a URL that is not a document', () => {
    expect(classify({ kind: 'cloud-doc', url: 'not a url' })).toBe('unknown')
  })

  it('treats plain text as pasted body', () => {
    expect(classify({ kind: 'pasted', text: '一段正文' })).toBe('pasted')
  })

  it('rejects an empty request', () => {
    expect(classify({ kind: 'pasted', text: '   ' })).toBe('unknown')
  })
})

describe('linkSupport', () => {
  it('reports a cloud document as needing a tool', () => {
    expect(linkSupport('https://acme.feishu.cn/docx/x')).toBe('needs-tool')
    expect(linkSupport('https://docs.qq.com/doc/x')).toBe('needs-tool')
    expect(linkSupport('https://kdocs.cn/l/x')).toBe('needs-tool')
  })

  it('reports a generic page as not a document', () => {
    expect(linkSupport('https://example.com/a')).toBe('not-a-document')
  })

  it('reports prose as not a document', () => {
    expect(linkSupport('一段话')).toBe('not-a-document')
  })
})
