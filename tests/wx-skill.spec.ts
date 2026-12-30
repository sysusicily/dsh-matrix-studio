import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { bundledWxSkillDir, getWxSkillState, setWxSkillEnabled } from '../src/host/wx-skill.js'
import { buildWxTurnContextText, installWxContext, WX_CONTEXT_MARKER } from '../src/host/wx-context.js'
import { extractArticleFromAssistantText, extractTietuFromAssistantText } from '../src/shared/wx-skill.js'
import { defaultTietuSpec } from '../src/shared/tietu.js'
import { newWork, withArticleContent, withSession, withTietu, withWxType } from '../src/shared/work.js'
import { saveWork, WorkStore } from '../src/host/store.js'
import { worksDirectory } from '../src/host/profile.js'

describe('Bundled wechat-mp-writer skill & WeChat right-hand view sync', () => {
  it('bundles SKILL.md, references, and scripts inside the plugin and defaults to enabled=true', async () => {
    const dir = bundledWxSkillDir()
    expect(existsSync(join(dir, 'SKILL.md'))).toBe(true)
    expect(existsSync(join(dir, 'references', 'article-playbook.md'))).toBe(true)
    expect(existsSync(join(dir, 'references', 'tietu-playbook.md'))).toBe(true)
    expect(existsSync(join(dir, 'references', 'de-ai-guide.md'))).toBe(true)
    expect(existsSync(join(dir, 'scripts', 'lint_draft.py'))).toBe(true)

    const profile = await mkdtemp(join(tmpdir(), 'dsh-wx-skill-'))
    try {
      const initial = await getWxSkillState(profile)
      expect(initial.enabled).toBe(true)
      expect(initial.name).toBe('公众号文章与贴图写作')
      expect(initial.version).toBe('1.0.2')

      const off = await setWxSkillEnabled(profile, false)
      expect(off.enabled).toBe(false)
      expect((await getWxSkillState(profile)).enabled).toBe(false)

      const on = await setWxSkillEnabled(profile, true)
      expect(on.enabled).toBe(true)
    } finally {
      await rm(profile, { recursive: true, force: true })
    }
  })

  it('injects bundled skill + mandatory right-hand view tool sync on agent/pre-step and respects toggle', async () => {
    const profile = await mkdtemp(join(tmpdir(), 'dsh-wx-ctx-'))
    try {
      const worksDir = worksDirectory(profile)
      const store = new WorkStore(worksDir)
      const art = withSession(
        withArticleContent(withWxType(newWork('wx', 'wx-ctx-1', '测试文章'), 'article'), {
          title: '测试文章',
          articleHtml: '<p>初始草稿正文。</p>',
        }),
        'sess-wx-1',
      )
      await saveWork(worksDir, art)

      // Enabled by default -> includes skill playbook + proactive invocation + wx_patch_article_html sync rule
      const ctxEnabled = await buildWxTurnContextText(art, profile)
      expect(ctxEnabled).toContain(WX_CONTEXT_MARKER)
      expect(ctxEnabled).toContain('wx_patch_article_html')
      expect(ctxEnabled).toContain('wechat-mp-writer')
      expect(ctxEnabled).toContain('主动调用')
      expect(ctxEnabled).toContain('去 AI 味')

      // Blank article draft -> explicitly guides auto-generation on first user requirement
      const blankArt = withSession(
        withArticleContent(withWxType(newWork('wx', 'wx-blank-1', ''), 'article'), {
          title: '',
          articleHtml: '',
          articleDigest: '',
        }),
        'sess-wx-blank',
      )
      const ctxBlank = await buildWxTurnContextText(blankArt, profile)
      expect(ctxBlank).toContain('空白标题')
      expect(ctxBlank).toContain('空白文章草稿')
      expect(ctxBlank).toContain('主动调用')
      expect(ctxBlank).toContain('wx_patch_article_html')

      // Disabled -> omits skill playbook, still enforces right-hand canvas tool sync
      await setWxSkillEnabled(profile, false)
      const ctxDisabled = await buildWxTurnContextText(art, profile)
      expect(ctxDisabled).toContain('wx_patch_article_html')
      expect(ctxDisabled).not.toContain('已启用内置技能')

      // Re-enable and verify installWxContext hooks agent/pre-step cleanly
      await setWxSkillEnabled(profile, true)
      const listeners: Array<(payload: unknown, next: () => Promise<{ messages: unknown[] }>) => Promise<{ messages: unknown[] }>> = []
      const fakeCtx = {
        on(name: string, fn: (payload: unknown, next: () => Promise<{ messages: unknown[] }>) => Promise<{ messages: unknown[] }>) {
          if (name === 'agent/pre-step') listeners.push(fn)
          return () => {}
        },
      }
      installWxContext(fakeCtx as never, store, profile)
      expect(listeners.length).toBe(1)

      const decision = await listeners[0]!(
        { step: 1, agent: { session: { id: 'sess-wx-1' } }, messages: [] },
        async () => ({ messages: [] }),
      )
      expect(decision.messages.length).toBe(1)
      const injectedText = JSON.stringify(decision.messages[0])
      expect(injectedText).toContain('wx-ctx-1')
      expect(injectedText).toContain('wx_patch_article_html')
      expect(injectedText).toContain('wechat-mp-writer')

      // Creating a new article via StudioRemote produces a truly blank draft (empty title/html/digest/cover)
      const { Context } = await import('@deepseek-ai/cordis')
      const { StudioRemote } = await import('../src/host/remote.js')
      const remote = new StudioRemote(new Context(), { profileDir: profile })
      const created = await remote.createWxWork('article', '', '', 'sess-new-blank', JSON.stringify({ themeId: 'editorial-sage' }))
      expect(created.title).toBe('')
      expect(created.articleHtml).toBe('')
      expect(created.articleDigest).toBe('')
      expect(created.coverCrop).toBeUndefined()
    } finally {
      await rm(profile, { recursive: true, force: true })
    }
  })

  it('extracts fallback article and tietu drafts from assistant text while ignoring short clarifying questions and status summaries', () => {
    // Short clarifying question -> ignored
    expect(extractArticleFromAssistantText('请问你的目标读者是谁？想重点讲哪个场景？', '未命名')).toBeUndefined()

    // Status confirmation + alternative options reply (must NEVER overwrite article canvas!)
    const statusReply = `文章摘要已优化并同步到右侧画布，仍为 95 字，符合 80–115 字的建议长度。新摘要在保留原有“痛点开场、核心内容悬念、读者可带走的收获”结构的同时，不再复述标题原句，也更贴近文章里的数据表。

**当前摘要：**

> AI一天一个样，今天熬夜赶的活，会不会下个月被新模型一键抹平？“大睡理论”因此刷屏。本文翻完 36 页预印本论文，把关键数据整理成一张表：哪些活值得等、哪些活现在就得做，也说说它没讲透的另一半。

**备选一（82字）：**

> AI越来越强，今天加的班会不会明天就被一键抹平？“大睡理论”因此走红。本文翻完 36 页预印本论文，用一张表拆清哪些活值得等、哪些活现在就得做，也说说它没讲透的另一半。`
    expect(extractArticleFromAssistantText(statusReply, 'AI 负责卷，人负责睡')).toBeUndefined()

    // Full markdown article -> extracted cleanly into WeChat HTML + title + digest
    const mdArticle = `# 3 步把流水账周报改成领导一眼看懂的重点汇报

摘要：周五晚上九点还在改周报？本文拆解 3 个顺手就能改的动作，帮你 10 分钟交出重点清晰的工作汇报。

周五晚上九点，办公室只剩你还在改那份周报，领导只回了四个字：缺乏重点。这篇文章专门解决干了很多活却写不出重点的汇报难题，给你一套直接可套用的动作清单。

## 01 · 先给结论再列事实

写总结不是记账，是替领导省时间。开头两行直接写出本周核心产出与风险点，让阅读者在三十秒内掌握全局。`
    const parsedArt = extractArticleFromAssistantText(mdArticle, '旧标题', 'editorial-sage')
    expect(parsedArt).toBeDefined()
    expect(parsedArt?.title).toBe('3 步把流水账周报改成领导一眼看懂的重点汇报')
    expect(parsedArt?.digest).toContain('周五晚上九点')
    expect(parsedArt?.html).toContain('先给结论再列事实')

    // Structured tietu text -> extracted cleanly into TietuSpec cards + plain-text description
    const tietuText = `推荐标题：改稿别再整篇重写了

第 1 页（首图）
主标题：只想改一句，别让它重写整篇
副文案：选中哪段，就只动哪段

第 2 页
主标题：3 个顺手就能用的局部改稿动作
要点：先锁定段落，再说明只改语气不改数据

配图文案：
改方案头疼的不是写不出来，是只想动一句话结果整篇被重写。这 2 张卡片帮你直接上手。
你平时改稿常踩什么坑？收藏起来下次照着做。

话题标签：#职场效率 #AI办公`
    const parsedTietu = extractTietuFromAssistantText(tietuText, defaultTietuSpec('旧贴图'))
    expect(parsedTietu).toBeDefined()
    expect(parsedTietu?.shortTitle).toBe('改稿别再整篇重写了')
    expect(parsedTietu?.cards.length).toBe(2)
    expect(parsedTietu?.description).toContain('#职场效率')
    expect(parsedTietu?.description).not.toContain('<p>')
  })
})
