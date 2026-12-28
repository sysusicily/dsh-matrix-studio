/**
 * WeChat Official Account Article Studio (`news`).
 * - Reuses `DocCanvas` host native conversation slot (`renderChat`)
 * - Strict WeChat Draft Box-compatible inline-style HTML invariant
 * - 4 mobile-optimized reading typography templates
 * - Click / text-selection surgical quoting ("指哪改哪") + direct inline editing
 * - Live Advertising Law & editorial compliance scanner + one-click objective replacement
 */
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type MutableRefObject, type ReactNode } from 'react'
import {
  ARTICLE_TEMPLATE_IDS,
  ARTICLE_TEMPLATES,
  articleTemplateFor,
  extractPlainTextFromHtml,
  sanitizeWechatHtml,
  workToWechatHtml,
  type ArticleTemplateId,
} from '../shared/article.js'
import {
  applyObjectiveReplacements,
  scanWxCompliance,
  WX_ARTICLE_EDITORIAL_PROMPT,
} from '../shared/wx-compliance.js'
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js'
import type { VersionSummary } from '../shared/version.js'
import type { Work } from '../shared/work.js'
import type { StudioApi } from './api.js'
import { chatFor } from './doc-chat-bridge.js'

export interface WxArticleStudioProps {
  api: StudioApi
  work: Work
  zh: boolean
  account: WxAccountSummary | undefined
  accountOutcome: AdapterOutcome | undefined
  renderChat?: (owner: { workId: string; sessionId: string; zh: boolean }) => ReactNode
  beforeLeave?: MutableRefObject<(() => Promise<boolean>) | undefined>
  onWorkChange: (work: Work) => void
  onConvertToTietu: () => void
  onOpenPush: () => void
}

export function WxArticleStudio({
  api,
  work,
  zh,
  account,
  accountOutcome,
  renderChat,
  beforeLeave,
  onWorkChange,
  onConvertToTietu,
  onOpenPush,
}: WxArticleStudioProps): ReactNode {
  const initialTheme = (work.articleThemeId as ArticleTemplateId) || (accountOutcome?.defaultArticleTheme as ArticleTemplateId) || 'editorial-sage'
  const [title, setTitle] = useState(work.title)
  const [themeId, setThemeId] = useState<ArticleTemplateId>(
    initialTheme in ARTICLE_TEMPLATES ? initialTheme : 'editorial-sage',
  )
  const [html, setHtml] = useState<string>(() => workToWechatHtml(work, initialTheme))
  const [quote, setQuote] = useState<string | undefined>(undefined)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<string | undefined>(undefined)
  const [showIssues, setShowIssues] = useState(false)
  const [showVersions, setShowVersions] = useState(false)
  const [versions, setVersions] = useState<readonly VersionSummary[]>([])
  const [coverRatio, setCoverRatio] = useState<'2.35:1' | '1:1'>('2.35:1')
  const [fallbackInput, setFallbackInput] = useState('')
  const [fallbackFeed, setFallbackFeed] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: '已接入公众号文章写作规范（导语 80–150 字、手机短段 40–110 字、严禁广告法极限词）。选中右侧任意文字即可精准引用改写，也可直接双击正文编辑。',
    },
  ])
  const bodyRef = useRef<HTMLDivElement>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pendingRef = useRef<{ title: string; html: string; theme: ArticleTemplateId } | undefined>(undefined)

  useEffect(() => {
    const nextTheme = (work.articleThemeId as ArticleTemplateId) || 'editorial-sage'
    setTitle(work.title)
    setThemeId(nextTheme in ARTICLE_TEMPLATES ? nextTheme : 'editorial-sage')
    const nextHtml = workToWechatHtml(work, nextTheme)
    setHtml(nextHtml)
    if (bodyRef.current && bodyRef.current.innerHTML !== nextHtml) {
      bodyRef.current.innerHTML = nextHtml
    }
  }, [work.id])

  useEffect(() => {
    if (bodyRef.current && bodyRef.current.innerHTML.trim().length === 0 && html.length > 0) {
      bodyRef.current.innerHTML = html
    }
  }, [html])

  // Register leave guard to flush any pending debounced edits before switching pages/works.
  useEffect(() => {
    if (!beforeLeave) return
    const flushPending = async (): Promise<boolean> => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current)
        saveTimer.current = undefined
      }
      const p = pendingRef.current
      if (p) {
        pendingRef.current = undefined
        await persist(p.title, p.html, p.theme)
      }
      return true
    }
    beforeLeave.current = flushPending
    return () => {
      if (beforeLeave.current === flushPending) beforeLeave.current = undefined
      if (saveTimer.current) {
        clearTimeout(saveTimer.current)
        saveTimer.current = undefined
        const p = pendingRef.current
        if (p) {
          pendingRef.current = undefined
          void persist(p.title, p.html, p.theme)
        }
      }
    }
  }, [beforeLeave, work.id])

  async function toggleVersions(): Promise<void> {
    const next = !showVersions
    setShowVersions(next)
    if (next && api.listVersions) {
      try {
        setVersions(await api.listVersions(work.id))
      } catch {
        setVersions([])
      }
    }
  }

  async function restoreArticleVersion(n: number): Promise<void> {
    if (!api.restoreVersion) return
    const outcome = await api.restoreVersion(work.id, n)
    const restoredTheme = (outcome.work.articleThemeId as ArticleTemplateId) || themeId
    const restoredHtml = workToWechatHtml(outcome.work, restoredTheme)
    setTitle(outcome.work.title)
    setThemeId(restoredTheme in ARTICLE_TEMPLATES ? restoredTheme : themeId)
    setHtml(restoredHtml)
    if (bodyRef.current) bodyRef.current.innerHTML = restoredHtml
    onWorkChange(outcome.work)
    if (api.listVersions) {
      try { setVersions(await api.listVersions(work.id)) } catch { /* ignore */ }
    }
  }

  const template = articleTemplateFor(themeId)
  const plainText = useMemo(() => extractPlainTextFromHtml(html), [html])
  const charCount = useMemo(() => [...plainText].length, [plainText])
  const readMinutes = Math.max(1, Math.round(charCount / 420))

  const compliance = useMemo(() => scanWxCompliance({
    mode: 'article',
    title,
    html,
    ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
  }), [title, html, accountOutcome?.customForbiddenWords])

  function scheduleSave(nextTitle: string, nextHtml: string, nextTheme: ArticleTemplateId): void {
    pendingRef.current = { title: nextTitle, html: nextHtml, theme: nextTheme }
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      pendingRef.current = undefined
      void persist(nextTitle, nextHtml, nextTheme)
    }, 350)
  }

  async function persist(nextTitle: string, nextHtml: string, nextTheme: ArticleTemplateId): Promise<void> {
    if (!api.saveWxArticle) return
    setSaving(true)
    try {
      const sanitized = sanitizeWechatHtml(nextHtml, nextTheme)
      const updated = await api.saveWxArticle(work.id, {
        title: nextTitle,
        articleHtml: sanitized,
        articleThemeId: nextTheme,
      })
      onWorkChange(updated)
      setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    } finally {
      setSaving(false)
    }
  }

  function switchTemplate(next: ArticleTemplateId): void {
    const raw = bodyRef.current?.innerHTML ?? html
    const rethemed = sanitizeWechatHtml(raw, next)
    setThemeId(next)
    setHtml(rethemed)
    if (bodyRef.current) bodyRef.current.innerHTML = rethemed
    void persist(title, rethemed, next)
  }

  function handleBodyInput(): void {
    const raw = bodyRef.current?.innerHTML ?? ''
    setHtml(raw)
    scheduleSave(title, raw, themeId)
  }

  function handleBodyBlur(): void {
    const raw = bodyRef.current?.innerHTML ?? html
    const sanitized = sanitizeWechatHtml(raw, themeId)
    setHtml(sanitized)
    if (bodyRef.current) bodyRef.current.innerHTML = sanitized
    void persist(title, sanitized, themeId)
  }

  function handleSelectionQuote(): void {
    const sel = globalThis.window?.getSelection?.()
    const selectedText = sel?.toString().trim() ?? ''
    if (selectedText.length > 0) {
      setQuote(selectedText.slice(0, 140))
    }
  }

  function handleObjectiveFix(): void {
    const fixedTitle = applyObjectiveReplacements(title, compliance.issues)
    const raw = bodyRef.current?.innerHTML ?? html
    const fixedHtml = sanitizeWechatHtml(applyObjectiveReplacements(raw, compliance.issues), themeId)
    setTitle(fixedTitle)
    setHtml(fixedHtml)
    if (bodyRef.current) bodyRef.current.innerHTML = fixedHtml
    void persist(fixedTitle, fixedHtml, themeId)
  }

  function handleCoverUpload(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0]
    if (!file || !api.saveWxCover) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] ?? '' : ''
      if (!base64) return
      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
      void api.saveWxCover!(work.id, file.name, mime, base64).then(onWorkChange).catch(() => undefined)
    }
    reader.readAsDataURL(file)
  }

  function sendQuickPrompt(instruction: string): void {
    const prefix = quote ? `【引用片段】「${quote}」\n` : ''
    const message = `${prefix}${instruction}`
    const bridge = chatFor(work.id)
    if (bridge.append(message)) {
      bridge.focus()
      setQuote(undefined)
      return
    }
    setFallbackFeed(prev => [
      ...prev,
      { role: 'user', text: message },
      { role: 'assistant', text: `已收到指令（遵循公众号规范与广告法合规约束）：${instruction}` },
    ])
    setQuote(undefined)
  }

  const hasDraft = Boolean(work.receipt?.draftId)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }} data-wx-studio="article">
      {/* 5-stage pipeline bar */}
      <div className="dsh-wx-pipeline">
        <div className="dsh-wx-pipe-steps">
          <span className="dsh-wx-pipe-step done">✓ 1. 选题素材</span>
          <span>→</span>
          <span className="dsh-wx-pipe-step done">✓ 2. 大纲结构</span>
          <span>→</span>
          <span className="dsh-wx-pipe-step done">✓ 3. HTML 初稿</span>
          <span>→</span>
          <span className="dsh-wx-pipe-step now">● 4. 指哪改哪精修</span>
          <span>→</span>
          <span className="dsh-wx-pipe-step">{hasDraft ? '✓ 5. 更新草稿箱' : '5. 推草稿箱'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className={`dsh-wx-tag ${hasDraft ? (work.dirtySinceSync ? 'warn' : 'ok') : 'accent'}`}>
            {saving ? '保存中…' : hasDraft ? (work.dirtySinceSync ? '已关联草稿 · 有未推修改' : '已同步草稿箱 ✓') : (savedAt ? `已保存 ${savedAt}` : '微信兼容 HTML')}
          </span>
          <button type="button" className="dsh-wx-btn" data-action="convert-to-tietu" onClick={onConvertToTietu}>
            ⇄ 一键转为贴图
          </button>
          <button type="button" className="dsh-wx-btn push" data-action="open-wx-push" onClick={onOpenPush}>
            🚀 {hasDraft ? '更新草稿箱' : '推草稿箱'}
          </button>
        </div>
      </div>

      {/* Main Split: Left Native Chat + Right Mobile Phone HTML Canvas */}
      <div className="dsh-wx-split">
        <aside className="dsh-wx-chat-col">
          <div className="dsh-wx-chat-head">
            <span>🤖 宿主原生对话（复用工作台）</span>
            <span style={{ fontWeight: 400 }}>{work.sources?.length ?? 0} 份素材</span>
          </div>

          {quote ? (
            <div className="dsh-wx-quote-chip" data-wx-quote="">
              <span>已引用：「{quote.slice(0, 32)}{quote.length > 32 ? '…' : ''}」</span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  type="button"
                  data-action="quote-to-chat"
                  onClick={() => sendQuickPrompt('请帮我局部优化这段表达，保持其他段落不变')}
                >
                  添加到对话
                </button>
                <button type="button" aria-label="清除引用" onClick={() => setQuote(undefined)}>✕</button>
              </div>
            </div>
          ) : null}

          <div className="dsh-wx-chat-slot">
            {renderChat && work.sessionId ? (
              renderChat({ workId: work.id, sessionId: work.sessionId, zh })
            ) : (
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                {fallbackFeed.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 9,
                      fontSize: 12.5,
                      lineHeight: 1.55,
                      background: m.role === 'user' ? '#e1f3ea' : '#fff',
                      border: m.role === 'user' ? 'none' : '1px solid #dce5e0',
                      alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    {m.text}
                  </div>
                ))}
                <div style={{ marginTop: 'auto', display: 'flex', gap: 6 }}>
                  <input
                    type="text"
                    value={fallbackInput}
                    placeholder="输入修改要求或选中右侧文字引用…"
                    style={{ flex: 1, border: '1px solid #dce5e0', borderRadius: 8, padding: '6px 9px', fontSize: 12.5 }}
                    onChange={e => setFallbackInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && fallbackInput.trim()) {
                        sendQuickPrompt(fallbackInput.trim())
                        setFallbackInput('')
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="dsh-wx-btn primary"
                    onClick={() => {
                      if (!fallbackInput.trim()) return
                      sendQuickPrompt(fallbackInput.trim())
                      setFallbackInput('')
                    }}
                  >
                    发送
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="dsh-wx-quick-pills" title={WX_ARTICLE_EDITORIAL_PROMPT}>
            <button type="button" className="dsh-wx-quick-pill" onClick={handleObjectiveFix}>🛡️ 一键去极限词</button>
            <button type="button" className="dsh-wx-quick-pill" onClick={() => sendQuickPrompt('将导语精炼到 80–150 字，明确说明这篇文章解决什么问题')}>✨ 精炼导语</button>
            <button type="button" className="dsh-wx-quick-pill" onClick={() => sendQuickPrompt('将过长段落拆分为 40–110 字短段，适配手机阅读')}>📱 优化手机断行</button>
          </div>
        </aside>

        <section className="dsh-wx-canvas-col">
          {/* Template & Compliance Toolbar */}
          <div className="dsh-wx-canvas-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ color: '#586d68' }}>手机排版模版：</span>
              {ARTICLE_TEMPLATE_IDS.map(id => (
                <button
                  key={id}
                  type="button"
                  className="dsh-wx-theme-btn"
                  data-article-template={id}
                  aria-pressed={themeId === id}
                  onClick={() => switchTemplate(id)}
                >
                  {ARTICLE_TEMPLATES[id].name}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {compliance.errorCount > 0 ? (
                <button
                  type="button"
                  className="dsh-wx-tag danger"
                  data-compliance-badge="error"
                  style={{ cursor: 'pointer' }}
                  onClick={handleObjectiveFix}
                >
                  ⚠️ {compliance.errorCount} 处广告法极限词 · 点此客观化
                </button>
              ) : (
                <button
                  type="button"
                  className="dsh-wx-tag ok"
                  data-compliance-badge="ok"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setShowIssues(v => !v)}
                >
                  ✓ 广告法体检通过{compliance.warnCount > 0 ? `（${compliance.warnCount} 建议）` : ''}
                </button>
              )}
              {compliance.leadChars !== undefined ? (
                <span className={`dsh-wx-tag ${compliance.leadOk ? 'accent' : 'warn'}`}>
                  导语 {compliance.leadChars} 字 {compliance.leadOk ? '✓' : '(建议80–150)'}
                </span>
              ) : null}
              <span className="dsh-wx-tag">{charCount} 字 · 约读 {readMinutes} 分钟</span>
              <button
                type="button"
                className="dsh-wx-btn"
                style={{ padding: '3px 8px', fontSize: 11.5 }}
                data-action="toggle-wx-versions"
                onClick={() => { void toggleVersions() }}
              >
                📜 版本历史
              </button>
            </div>
          </div>

          {showVersions ? (
            <div style={{ padding: '10px 16px', background: '#fff', borderBottom: '1px solid #dce5e0', fontSize: 12.5 }} data-wx-version-strip="">
              {versions.length === 0 ? (
                <span style={{ color: '#586d68' }}>暂无历史版本快照，编辑或 AI 改稿后自动记录。</span>
              ) : (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  {versions.slice(0, 8).map(v => (
                    <span key={v.n} className="dsh-wx-tag" style={{ gap: 6 }}>
                      <strong>v{v.n}</strong>
                      <span>{v.chars} 字</span>
                      <button
                        type="button"
                        style={{ border: 0, background: 'transparent', color: '#11654f', cursor: 'pointer', fontWeight: 600, padding: 0 }}
                        onClick={() => { void restoreArticleVersion(v.n) }}
                      >
                        恢复
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {showIssues && compliance.issues.length > 0 ? (
            <div style={{ padding: '10px 16px', background: '#fff', borderBottom: '1px solid #dce5e0', fontSize: 12.5 }}>
              {compliance.issues.map(issue => (
                <div key={issue.id} style={{ marginBottom: 4, color: issue.severity === 'error' ? '#a63d2f' : '#8a4b12' }}>
                  • {issue.message}
                </div>
              ))}
            </div>
          ) : null}

          {/* Mobile Phone WYSIWYG HTML Stage */}
          <div className="dsh-wx-article-stage">
            <article
              className="dsh-wx-phone"
              data-template-id={themeId}
              style={{ background: template.canvasBg }}
            >
              <div
                className="dsh-wx-cover"
                style={{
                  minHeight: coverRatio === '1:1' ? 220 : 142,
                  ...(work.coverCrop?.dataUrl ? { backgroundImage: `url(${work.coverCrop.dataUrl})` } : {}),
                }}
              >
                <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="dsh-wx-cover-upload"
                    style={{ position: 'static' }}
                    onClick={() => setCoverRatio(r => (r === '2.35:1' ? '1:1' : '2.35:1'))}
                  >
                    封面比例 {coverRatio}
                  </button>
                </div>
                <label className="dsh-wx-cover-upload">
                  更换封面
                  <input type="file" accept="image/jpeg,image/png" style={{ display: 'none' }} onChange={handleCoverUpload} />
                </label>
                <input
                  className="dsh-wx-article-title-input"
                  aria-label="文章标题"
                  placeholder="请输入文章标题（≤64 字）"
                  maxLength={64}
                  value={title}
                  onChange={e => {
                    setTitle(e.target.value)
                    scheduleSave(e.target.value, bodyRef.current?.innerHTML ?? html, themeId)
                  }}
                />
              </div>

              <div style={{ padding: '12px 20px 0', fontSize: 12, color: '#7a8a85', display: 'flex', gap: 10 }}>
                <span>原创 · {accountOutcome?.draftAuthor || account?.label || '未绑定账号'}</span>
                <span>{template.name}</span>
                <span>全程微信兼容 HTML</span>
              </div>

              <div
                ref={bodyRef}
                className="dsh-wx-article-body"
                data-wx-article-editor=""
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-label="公众号文章 HTML 正文"
                onInput={handleBodyInput}
                onBlur={handleBodyBlur}
                onMouseUp={handleSelectionQuote}
              />
            </article>
          </div>
        </section>
      </div>
    </div>
  )
}
