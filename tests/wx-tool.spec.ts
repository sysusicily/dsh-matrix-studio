import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { WorkStore, readWork, saveWork } from '../src/host/store.js'
import { createWxToolDefinitions, WX_TOOL_NAMES } from '../src/host/wx-tool.js'
import { defaultTietuSpec } from '../src/shared/tietu.js'
import { newWork, withAccount, withArticleContent, withTietu, withWxType } from '../src/shared/work.js'

const dirs: string[] = []
afterEach(async () => {
  while (dirs.length > 0) {
    await rm(dirs.pop()!, { recursive: true, force: true })
  }
})

async function setupStore() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-wx-tools-'))
  dirs.push(dir)
  const store = new WorkStore(dir)
  const tools = new Map(createWxToolDefinitions(store).map(def => [def.name, def]))
  return { dir, store, tools }
}

describe('WeChat AI co-editing tools (wx-tool.ts)', () => {
  it('patches article HTML with strict WeChat sanitization and reports compliance', async () => {
    const { dir, tools } = await setupStore()
    const base = withArticleContent(
      withAccount(withWxType(newWork('wx', 'art-t1', '原文章'), 'article'), 'acct-1'),
      { title: '原文章', articleHtml: '<p>原段落内容。</p>', articleThemeId: 'editorial-sage' },
    )
    await saveWork(dir, base)

    const tool = tools.get(WX_TOOL_NAMES.patchArticleHtml)!
    const rawResult = await tool.execute({
      workId: 'art-t1',
      title: '更新后标题',
      articleThemeId: 'tech-slate',
      html: '<style>.bad{}</style><p class="x">这是最好用的方案。</p><h2>第一节</h2><p>详细步骤。</p>',
    }, {})
    const res = JSON.parse(String(rawResult)) as { ok: boolean; compliance: { ok: boolean; errorCount: number } }
    expect(res.ok).toBe(true)
    expect(res.compliance.ok).toBe(false)
    expect(res.compliance.errorCount).toBeGreaterThan(0)

    const updated = await readWork(dir, 'art-t1')
    expect(updated.title).toBe('更新后标题')
    expect(updated.articleThemeId).toBe('tech-slate')
    expect(updated.articleHtml).not.toContain('<style')
    expect(updated.articleHtml).not.toContain('class=')
    expect(updated.articleHtml).toContain('#1D5B9B')
  })

  it('sets a full tietu deck with plain-text description sanitization and updates a single card', async () => {
    const { dir, tools } = await setupStore()
    const base = withTietu(
      withAccount(withWxType(newWork('wx', 'tie-t1', '初始贴图'), 'tietu'), 'acct-1'),
      defaultTietuSpec('初始贴图'),
    )
    await saveWork(dir, base)

    const setDeck = tools.get(WX_TOOL_NAMES.setTietuDeck)!
    const deckRes = JSON.parse(String(await setDeck.execute({
      workId: 'tie-t1',
      shortTitle: 'DeepSeek效率贴图',
      description: '## 标题\n**重点** 介绍贴图用法 #DeepSeek',
      skinId: 'dark',
      cards: [
        { templateKind: 'cover', badge: '01 封面', heading: '封面大字' },
        { templateKind: 'steps', badge: '02 步骤', heading: '三步上手', bullets: ['第一步', '第二步'] },
      ],
    }, {}))) as { ok: boolean; cardCount: number }
    expect(deckRes.ok).toBe(true)
    expect(deckRes.cardCount).toBe(2)

    const afterDeck = await readWork(dir, 'tie-t1')
    expect(afterDeck.tietu?.description).toBe('标题\n重点 介绍贴图用法 #DeepSeek')
    expect(afterDeck.tietu?.cards[0]?.assetPath).toBe('card-card-1.png')

    const updateCard = tools.get(WX_TOOL_NAMES.updateTietuCard)!
    const cardRes = JSON.parse(String(await updateCard.execute({
      workId: 'tie-t1',
      cardId: 'card-2',
      heading: '两步极速上手',
    }, {}))) as { ok: boolean }
    expect(cardRes.ok).toBe(true)
    const afterCard = await readWork(dir, 'tie-t1')
    expect(afterCard.tietu?.cards[1]?.payload?.heading).toBe('两步极速上手')
    expect(afterCard.tietu?.cards[0]?.payload?.heading).toBe('封面大字')
  })

  it('converts Article <-> Tietu non-destructively and records derivedFromWorkId', async () => {
    const { dir, tools } = await setupStore()
    const art = withArticleContent(
      withAccount(withWxType(newWork('wx', 'art-src', '长文转贴图测试'), 'article'), 'acct-1'),
      { title: '长文转贴图测试', articleHtml: '<p>导语说明核心问题。</p><h2>核心亮点</h2><p>支持自动化渲染。</p>' },
    )
    await saveWork(dir, art)

    const toTietu = tools.get(WX_TOOL_NAMES.convertArticleToTietu)!
    const tOut = JSON.parse(String(await toTietu.execute({ workId: 'art-src', skinId: 'warm' }, {}))) as { ok: boolean; workId: string; derivedFromWorkId: string }
    expect(tOut.ok).toBe(true)
    expect(tOut.derivedFromWorkId).toBe('art-src')

    const createdTietu = await readWork(dir, tOut.workId)
    expect(createdTietu.wxType).toBe('tietu')
    expect(createdTietu.tietu?.cards.length).toBeGreaterThanOrEqual(2)
    // Original article untouched
    expect((await readWork(dir, 'art-src')).wxType).toBe('article')

    const toArticle = tools.get(WX_TOOL_NAMES.convertTietuToArticle)!
    const aOut = JSON.parse(String(await toArticle.execute({ workId: tOut.workId, articleThemeId: 'warm-paper' }, {}))) as { ok: boolean; workId: string; derivedFromWorkId: string }
    expect(aOut.ok).toBe(true)
    expect(aOut.derivedFromWorkId).toBe(tOut.workId)

    const createdArt = await readWork(dir, aOut.workId)
    expect(createdArt.wxType).toBe('article')
    expect(createdArt.articleThemeId).toBe('warm-paper')
    expect(createdArt.articleHtml).toContain('<h2')
  })
})
