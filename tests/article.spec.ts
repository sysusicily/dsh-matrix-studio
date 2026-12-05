import { describe, expect, it } from 'vitest'
import {
  ARTICLE_LIMITS,
  charCount,
  escapeHtml,
  serializeArticle,
  serializeList,
  sliceChars,
  type ArticleTheme,
} from '../src/shared/article.ts'
import { createBlock, type Block } from '../src/shared/work.ts'

function blocks(...items: Array<[string, string]>): Block[] {
  return items.map(([kind, text], index) => createBlock(`b${index}`, kind, text))
}

const theme: ArticleTheme = {
  body: 'BODY',
  heading: 'HEADING',
  quote: 'QUOTE',
  list: 'LIST',
  image: 'IMAGE',
  caption: 'CAPTION',
}

describe('serializeArticle', () => {
  it('serializes a paragraph with inline styles only', () => {
    const article = serializeArticle({ blocks: blocks(['title', '标题'], ['paragraph', '第一段']), theme })
    expect(article.title).toBe('标题')
    expect(article.html).toBe('<p style="BODY">第一段</p>')
  })

  it('emits a heading block as h2', () => {
    const article = serializeArticle({ blocks: blocks(['heading', '一、肩线']), theme })
    expect(article.html).toBe('<h2 style="HEADING">一、肩线</h2>')
  })

  it('emits a quote block as blockquote', () => {
    const article = serializeArticle({ blocks: blocks(['quote', '原话']), theme })
    expect(article.html).toBe('<blockquote style="QUOTE">原话</blockquote>')
  })

  it('never emits a style element or a class attribute', () => {
    const article = serializeArticle({
      blocks: blocks(
        ['title', '标题'],
        ['heading', '小标题'],
        ['quote', '引用'],
        ['list', '一\n二'],
        ['paragraph', '正文'],
        ['image', '图注'],
      ),
      theme,
      imageUrl: () => 'https://example.com/a.png',
    })
    expect(article.html).not.toContain('<style')
    expect(article.html).not.toContain('class=')
    expect(article.html).toContain('style="')
  })

  it('escapes every character that could break out of text or an attribute', () => {
    const article = serializeArticle({ blocks: blocks(['paragraph', '& < > " \'']), theme })
    expect(article.html).toContain('&amp; &lt; &gt; &quot; &#39;')
    expect(article.html).not.toContain('<script')
  })

  it('keeps a script tag as text instead of markup', () => {
    const article = serializeArticle({ blocks: blocks(['paragraph', '<script>alert(1)</script>']), theme })
    expect(article.html).toContain('&lt;script&gt;')
    expect(article.html).not.toContain('<script>')
  })

  it('ignores cover, source, and digest blocks in the body', () => {
    const article = serializeArticle({
      blocks: blocks(['cover', '封面'], ['title', '标题'], ['digest', '摘要'], ['source', 'https://x'], ['paragraph', '正文']),
      theme,
    })
    expect(article.html).toBe('<p style="BODY">正文</p>')
  })

  it('drops empty paragraphs instead of writing blank tags', () => {
    const article = serializeArticle({ blocks: blocks(['paragraph', '  '], ['paragraph', '正文']), theme })
    expect(article.html).toBe('<p style="BODY">正文</p>')
  })
})

describe('serializeList', () => {
  it('keeps unordered items with a bullet marker', () => {
    expect(serializeList('- 一\n- 二', theme)).toBe(
      '<section style="LIST">• 一</section><section style="LIST">• 二</section>',
    )
  })

  it('keeps the original numbers of an ordered list', () => {
    expect(serializeList('1. 一\n2. 二', theme)).toBe(
      '<section style="LIST">1. 一</section><section style="LIST">2. 二</section>',
    )
  })

  it('treats a bare line as an unordered item', () => {
    expect(serializeList('一\n二', theme)).toBe(
      '<section style="LIST">• 一</section><section style="LIST">• 二</section>',
    )
  })

  it('escapes item text', () => {
    expect(serializeList('- <b>x</b>', theme)).toContain('&lt;b&gt;x&lt;/b&gt;')
  })

  it('returns an empty string for an empty list', () => {
    expect(serializeList('   \n\n', theme)).toBe('')
  })
})

describe('digest rules', () => {
  it('prefers the explicit digest block', () => {
    const article = serializeArticle({
      blocks: blocks(['title', '标题'], ['digest', '显式摘要'], ['paragraph', '首段内容']),
      theme,
    })
    expect(article.digest).toBe('显式摘要')
  })

  it('uses the override when there is no digest block', () => {
    const article = serializeArticle({
      blocks: blocks(['paragraph', '首段内容']),
      theme,
      digest: '来自闸门的摘要',
    })
    expect(article.digest).toBe('来自闸门的摘要')
  })

  it('takes at most 54 characters from the first paragraph', () => {
    const long = '甲'.repeat(80)
    const article = serializeArticle({ blocks: blocks(['paragraph', long]), theme })
    expect(charCount(article.digest)).toBe(ARTICLE_LIMITS.digestFromBody)
  })

  it('truncates an over-long digest and says so', () => {
    const article = serializeArticle({ blocks: blocks(['digest', '乙'.repeat(200)]), theme })
    expect(charCount(article.digest)).toBe(ARTICLE_LIMITS.digest)
    expect(article.warnings).toContain('digest-truncated')
  })
})

describe('title rules', () => {
  it('keeps a title within the limit', () => {
    const article = serializeArticle({ blocks: blocks(['title', '甲'.repeat(64)]), theme })
    expect(charCount(article.title)).toBe(64)
    expect(article.warnings).not.toContain('title-too-long')
  })

  it('truncates an over-long title and says so', () => {
    const article = serializeArticle({ blocks: blocks(['title', '甲'.repeat(80)]), theme })
    expect(charCount(article.title)).toBe(ARTICLE_LIMITS.title)
    expect(article.warnings).toContain('title-too-long')
  })

  it('does not split a surrogate pair', () => {
    const article = serializeArticle({ blocks: blocks(['title', '😀'.repeat(80)]), theme })
    expect(article.title).toBe('😀'.repeat(64))
  })
})

describe('images', () => {
  it('writes an img when a URL resolves', () => {
    const article = serializeArticle({
      blocks: blocks(['image', '图注']),
      theme,
      imageUrl: () => 'https://example.com/a.png',
    })
    expect(article.html).toContain('<img src="https://example.com/a.png"')
    expect(article.html).toContain('<figcaption style="CAPTION">图注</figcaption>')
    expect(article.warnings).not.toContain('image-missing-url')
  })

  it('warns and keeps only the caption when no URL resolves', () => {
    const article = serializeArticle({ blocks: blocks(['image', '图注']), theme })
    expect(article.html).toBe('<p style="CAPTION">图注</p>')
    expect(article.warnings).toContain('image-missing-url')
  })

  it('escapes the image URL into the attribute', () => {
    const article = serializeArticle({
      blocks: blocks(['image', 'x']),
      theme,
      imageUrl: () => 'https://example.com/a.png?a=1&b="2"',
    })
    expect(article.html).toContain('&amp;b=&quot;2&quot;')
  })
})

describe('warnings', () => {
  it('reports an empty body when there is nothing to publish', () => {
    const article = serializeArticle({ blocks: blocks(['title', '只有标题']), theme })
    expect(article.html).toBe('')
    expect(article.warnings).toContain('empty-body')
  })

  it('does not report an empty body for a heading-only article', () => {
    const article = serializeArticle({ blocks: blocks(['heading', '小标题']), theme })
    expect(article.warnings).not.toContain('empty-body')
  })
})

describe('helpers', () => {
  it('strips nothing that a reader would see', () => {
    expect(escapeHtml('a&b')).toBe('a&amp;b')
    expect(charCount('😀a')).toBe(2)
    expect(sliceChars('😀abc', 2)).toBe('😀a')
  })
})
