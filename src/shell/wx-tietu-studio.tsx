/**
 * WeChat Official Account Tietu (Image-Post / `newspic`) Studio.
 * - Left: Reused host native conversation slot (`renderChat`) + focused card quote banner
 * - Right: 1:1 aligned with the official WeChat image-post editor:
 *     1) Horizontal 3:4 drag-sortable card strip + dashed `＋ 选择或拖拽图片到此处`
 *     2) Borderless title input (`请在这里输入标题`) + live `x/20` counter (warn >20, block >32)
 *     3) Strictly plain-text description (`填写描述信息，让大家了解更多内容`) + `#话题` chips + `x/1000`
 *     4) Bottom 4-row official settings card (`位置 / 赞赏 / 留言 / 链接`)
 * - Side-by-side live mini phone swipe preview + inline template card editor
 */
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type MutableRefObject, type ReactNode } from 'react'
import {
  defaultTietuSpec,
  extractHashtags,
  renderTietuCardHtml,
  sanitizeTietuPlainText,
  TIETU_LIMITS,
  TIETU_SKINS,
  TIETU_TEMPLATES,
  validateTietu,
} from '../shared/tietu.js'
import {
  applyObjectiveReplacements,
  scanWxCompliance,
  WX_TIETU_EDITORIAL_PROMPT,
} from '../shared/wx-compliance.js'
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js'
import type { TietuCard, TietuSkinId, TietuSpec, TietuTemplateKind, Work } from '../shared/work.js'
import type { StudioApi } from './api.js'
import { chatFor } from './doc-chat-bridge.js'

export interface WxTietuStudioProps {
  api: StudioApi
  work: Work
  zh: boolean
  account: WxAccountSummary | undefined
  accountOutcome: AdapterOutcome | undefined
  renderChat?: (owner: { workId: string; sessionId: string; zh: boolean }) => ReactNode
  beforeLeave?: MutableRefObject<(() => Promise<boolean>) | undefined>
  onWorkChange: (work: Work) => void
  onConvertToArticle: () => void
  onOpenPush: () => void
}

const SUGGESTED_TOPICS = ['#DeepSeek', '#矩阵工坊', '#AI写文档', '#效率工具', '#打工人必备']

export function WxTietuStudio({
  api,
  work,
  zh,
  accountOutcome,
  renderChat,
  beforeLeave,
  onWorkChange,
  onConvertToArticle,
  onOpenPush,
}: WxTietuStudioProps): ReactNode {
  const [spec, setSpec] = useState<TietuSpec>(() => work.tietu ?? defaultTietuSpec(work.title))
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [dragIdx, setDragIdx] = useState<number | undefined>(undefined)
  const [assetUrls, setAssetUrls] = useState<Record<string, string>>({})
  const [rendering, setRendering] = useState(false)
  const [saving, setSaving] = useState(false)
  const [fallbackInput, setFallbackInput] = useState('')
  const [fallbackFeed, setFallbackFeed] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: '已进入贴图创作台（HTML/CSS 渲染 1080×1440 PNG + 本地图混排）。点击上方任意卡片即可聚焦精修，描述信息将自动净化为纯文本格式。',
    },
  ])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pendingSpecRef = useRef<TietuSpec | undefined>(undefined)

  useEffect(() => {
    setSpec(work.tietu ?? defaultTietuSpec(work.title))
    setSelectedIdx(0)
  }, [work.id])

  // Flush any pending debounced edits when leaving Tietu Studio.
  useEffect(() => {
    if (!beforeLeave) return
    const flushPending = async (): Promise<boolean> => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current)
        saveTimer.current = undefined
      }
      const p = pendingSpecRef.current
      if (p && api.saveWxTietu) {
        pendingSpecRef.current = undefined
        const cleanDesc = sanitizeTietuPlainText(p.description)
        const saved = await api.saveWxTietu(work.id, { ...p, description: cleanDesc, tags: extractHashtags(cleanDesc) })
        onWorkChange(saved)
      }
      return true
    }
    beforeLeave.current = flushPending
    return () => {
      if (beforeLeave.current === flushPending) beforeLeave.current = undefined
      if (saveTimer.current) {
        clearTimeout(saveTimer.current)
        saveTimer.current = undefined
        const p = pendingSpecRef.current
        if (p && api.saveWxTietu) {
          pendingSpecRef.current = undefined
          const cleanDesc = sanitizeTietuPlainText(p.description)
          void api.saveWxTietu(work.id, { ...p, description: cleanDesc, tags: extractHashtags(cleanDesc) }).then(onWorkChange).catch(() => undefined)
        }
      }
    }
  }, [beforeLeave, work.id, api])

  // Load local uploaded image data URLs for preview
  useEffect(() => {
    if (!api.readWxAsset) return
    let cancel = false
    for (const card of spec.cards) {
      if (card.source === 'upload' && card.assetPath && !assetUrls[card.assetPath]) {
        const path = card.assetPath
        void api.readWxAsset(work.id, path).then(url => {
          if (!cancel && url) setAssetUrls(prev => ({ ...prev, [path]: url }))
        }).catch(() => undefined)
      }
    }
    return () => { cancel = true }
  }, [api, work.id, spec.cards])

  const safeIdx = Math.min(selectedIdx, Math.max(0, spec.cards.length - 1))
  const activeCard: TietuCard | undefined = spec.cards[safeIdx]
  const validation = useMemo(() => validateTietu(spec), [spec])
  const compliance = useMemo(() => scanWxCompliance({
    mode: 'tietu',
    title: spec.shortTitle,
    plainText: spec.description,
    ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
  }), [spec.shortTitle, spec.description, accountOutcome?.customForbiddenWords])

  function scheduleSave(next: TietuSpec, immediate = false): void {
    setSpec(next)
    pendingSpecRef.current = next
    if (saveTimer.current) clearTimeout(saveTimer.current)
    const run = async () => {
      pendingSpecRef.current = undefined
      if (!api.saveWxTietu) return
      setSaving(true)
      try {
        const cleaned: TietuSpec = {
          ...next,
          description: sanitizeTietuPlainText(next.description),
          tags: extractHashtags(sanitizeTietuPlainText(next.description)),
        }
        const saved = await api.saveWxTietu(work.id, cleaned)
        onWorkChange(saved)
      } finally {
        setSaving(false)
      }
    }
    if (immediate) void run()
    else saveTimer.current = setTimeout(() => { void run() }, 320)
  }

  function sendTietuPrompt(instruction: string): void {
    const label = activeCard ? `【聚焦卡片 #${safeIdx + 1} (${activeCard.id})】` : ''
    const message = `${label}${instruction}`
    const bridge = chatFor(work.id)
    if (bridge.append(message)) {
      bridge.focus()
      return
    }
    setFallbackFeed(prev => [
      ...prev,
      { role: 'user', text: message },
      { role: 'assistant', text: '已记录卡片精修指令；你也可以在右侧卡片属性条直接调整文案并刷新 1080×1440 PNG。' },
    ])
  }

  function updateCard(index: number, patch: Partial<TietuCard>): void {
    const nextCards = spec.cards.map((c, i) => (i === index ? { ...c, ...patch } : c))
    scheduleSave({ ...spec, cards: nextCards })
  }

  function updateCardPayload(index: number, patch: Partial<NonNullable<TietuCard['payload']>>): void {
    const target = spec.cards[index]
    if (!target) return
    updateCard(index, {
      payload: {
        heading: target.payload?.heading ?? '',
        ...target.payload,
        ...patch,
      },
    })
  }

  function addTemplateCard(): void {
    if (spec.cards.length >= TIETU_LIMITS.cardsMax) return
    const n = spec.cards.length + 1
    const nextCard: TietuCard = {
      id: `card-${Date.now().toString(36)}`,
      order: spec.cards.length,
      source: 'template',
      templateKind: 'grid',
      skinId: spec.skinId,
      aspectRatio: spec.aspectRatio,
      payload: {
        badge: `${String(n).padStart(2, '0')} 新增`,
        heading: `要点卡片 #${n}`,
        subheading: '点击编辑文案或用左侧 AI 局部精修',
      },
    }
    const nextSpec = { ...spec, cards: [...spec.cards, nextCard] }
    setSelectedIdx(nextSpec.cards.length - 1)
    scheduleSave(nextSpec, true)
  }

  function removeCard(index: number): void {
    if (spec.cards.length <= 1) return
    const nextCards = spec.cards.filter((_, i) => i !== index).map((c, i) => ({ ...c, order: i }))
    setSelectedIdx(Math.max(0, Math.min(safeIdx, nextCards.length - 1)))
    scheduleSave({ ...spec, cards: nextCards }, true)
  }

  function moveCard(from: number, to: number): void {
    if (from === to || to < 0 || to >= spec.cards.length) return
    const arr = [...spec.cards]
    const [moved] = arr.splice(from, 1)
    if (!moved) return
    arr.splice(to, 0, moved)
    const reordered = arr.map((c, i) => ({ ...c, order: i }))
    setSelectedIdx(to)
    scheduleSave({ ...spec, cards: reordered }, true)
  }

  async function importFiles(files: FileList | null): Promise<void> {
    if (!files || files.length === 0) return
    for (const file of Array.from(files)) {
      if (spec.cards.length >= TIETU_LIMITS.cardsMax) break
      if (file.type !== 'image/png' && file.type !== 'image/jpeg') continue
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
        reader.readAsDataURL(file)
      })
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] ?? '' : ''
      if (!base64) continue
      if (api.importTietuImage) {
        const updated = await api.importTietuImage(work.id, file.name, file.type, base64)
        if (updated.tietu) {
          setSpec(updated.tietu)
          setSelectedIdx(updated.tietu.cards.length - 1)
          const added = updated.tietu.cards[updated.tietu.cards.length - 1]
          if (added?.assetPath) {
            setAssetUrls(prev => ({ ...prev, [added.assetPath!]: dataUrl }))
          }
        }
        onWorkChange(updated)
      } else {
        const localId = `upload-${Date.now().toString(36)}`
        const localCard: TietuCard = {
          id: localId,
          order: spec.cards.length,
          source: 'upload',
          aspectRatio: spec.aspectRatio,
          assetPath: localId,
          payload: { heading: file.name },
        }
        setAssetUrls(prev => ({ ...prev, [localId]: dataUrl }))
        const nextSpec = { ...spec, cards: [...spec.cards, localCard] }
        setSelectedIdx(nextSpec.cards.length - 1)
        scheduleSave(nextSpec, true)
      }
    }
  }

  function handleDropOnAdd(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault()
    if (event.dataTransfer.files?.length) {
      void importFiles(event.dataTransfer.files)
    }
  }

  function switchSkin(skin: TietuSkinId): void {
    const nextCards = spec.cards.map(c => (c.source === 'template' ? { ...c, skinId: skin } : c))
    scheduleSave({ ...spec, skinId: skin, cards: nextCards }, true)
  }

  async function renderAllPngs(): Promise<void> {
    if (!api.renderTietuCards || rendering) return
    setRendering(true)
    try {
      const updated = await api.renderTietuCards(work.id)
      if (updated.tietu) setSpec(updated.tietu)
      onWorkChange(updated)
    } finally {
      setRendering(false)
    }
  }

  function handleDescBlur(): void {
    const cleaned = sanitizeTietuPlainText(spec.description)
    if (cleaned !== spec.description) {
      scheduleSave({ ...spec, description: cleaned, tags: extractHashtags(cleaned) }, true)
    }
  }

  function appendTopic(tag: string): void {
    if (spec.description.includes(tag)) return
    const nextDesc = sanitizeTietuPlainText(`${spec.description.trimEnd()} ${tag}`)
    scheduleSave({ ...spec, description: nextDesc, tags: extractHashtags(nextDesc) }, true)
  }

  function fixCompliance(): void {
    const fixedTitle = applyObjectiveReplacements(spec.shortTitle, compliance.issues)
    const fixedDesc = sanitizeTietuPlainText(applyObjectiveReplacements(spec.description, compliance.issues))
    scheduleSave({ ...spec, shortTitle: fixedTitle, description: fixedDesc, tags: extractHashtags(fixedDesc) }, true)
  }

  const hasDraft = Boolean(work.receipt?.draftId)
  const titleColor = validation.titleChars > TIETU_LIMITS.titleHard
    ? '#a63d2f'
    : validation.titleChars > TIETU_LIMITS.titleRecommended
      ? '#8a4b12'
      : '#9aa8a2'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }} data-wx-studio="tietu">
      {/* 5-stage pipeline bar */}
      <div className="dsh-wx-pipeline">
        <div className="dsh-wx-pipe-steps">
          <span className="dsh-wx-pipe-step done">✓ 1. 选题素材</span>
          <span>→</span>
          <span className="dsh-wx-pipe-step done">✓ 2. 卡片分镜</span>
          <span>→</span>
          <span className="dsh-wx-pipe-step done">✓ 3. HTML 出图</span>
          <span>→</span>
          <span className="dsh-wx-pipe-step now">● 4. 单卡精修</span>
          <span>→</span>
          <span className="dsh-wx-pipe-step">{hasDraft ? '✓ 5. 更新草稿箱' : '5. 推草稿箱'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className={`dsh-wx-tag ${hasDraft ? (work.dirtySinceSync ? 'warn' : 'ok') : 'accent'}`}>
            {saving ? '保存中…' : hasDraft ? (work.dirtySinceSync ? '已关联草稿 · 有未推修改' : '已同步草稿箱 ✓') : '纯文本描述 · newspic'}
          </span>
          <button type="button" className="dsh-wx-btn" data-action="convert-to-article" onClick={onConvertToArticle}>
            ⇄ 扩写为长文
          </button>
          <button type="button" className="dsh-wx-btn push" data-action="open-wx-push" onClick={onOpenPush}>
            🚀 {hasDraft ? '更新草稿箱' : '推草稿箱'}
          </button>
        </div>
      </div>

      <div className="dsh-wx-split">
        {/* Left: Reused Native Chat Slot */}
        <aside className="dsh-wx-chat-col">
          <div className="dsh-wx-chat-head">
            <span>🤖 AI 贴图导演（复用原生对话）</span>
            <span style={{ fontWeight: 400 }}>{spec.cards.length} / 20 张</span>
          </div>

          {activeCard ? (
            <div className="dsh-wx-quote-chip" data-wx-focused-card={activeCard.id}>
              <span>已聚焦：卡片 #{safeIdx + 1}（{activeCard.source === 'upload' ? '本地图' : 'HTML 模板卡'}）</span>
              <button
                type="button"
                data-action="tietu-quote-to-chat"
                onClick={() => sendTietuPrompt('请帮我优化这张卡片的标题和要点，让信息更聚焦')}
              >
                引用到对话
              </button>
            </div>
          ) : null}

          <div className="dsh-wx-chat-slot">
            {renderChat && work.sessionId ? (
              renderChat({ workId: work.id, sessionId: work.sessionId, zh })
            ) : (
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                {fallbackFeed.map((m, i) => (
                  <div
                    key={i}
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
                    placeholder="对当前聚焦卡片或贴图描述提修改要求…"
                    style={{ flex: 1, border: '1px solid #dce5e0', borderRadius: 8, padding: '6px 9px', fontSize: 12.5 }}
                    onChange={e => setFallbackInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && fallbackInput.trim()) {
                        const text = fallbackInput.trim()
                        setFallbackFeed(prev => [
                          ...prev,
                          { role: 'user', text: `[卡片 #${safeIdx + 1}] ${text}` },
                          { role: 'assistant', text: '已记录卡片精修指令；你也可以在右侧卡片属性条直接调整文案并导出 1080×1440 PNG。' },
                        ])
                        setFallbackInput('')
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="dsh-wx-btn primary"
                    onClick={() => {
                      if (!fallbackInput.trim()) return
                      const text = fallbackInput.trim()
                      setFallbackFeed(prev => [
                        ...prev,
                        { role: 'user', text: `[卡片 #${safeIdx + 1}] ${text}` },
                        { role: 'assistant', text: '已记录卡片精修指令。' },
                      ])
                      setFallbackInput('')
                    }}
                  >
                    发送
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="dsh-wx-quick-pills" title={WX_TIETU_EDITORIAL_PROMPT}>
            <button type="button" className="dsh-wx-quick-pill" onClick={() => sendTietuPrompt('精简这张卡片字数，增大主标题冲击力')}>🎨 精修当前卡</button>
            <button type="button" className="dsh-wx-quick-pill" onClick={addTemplateCard}>➕ 追加模板卡</button>
            <button type="button" className="dsh-wx-quick-pill" onClick={() => fileInputRef.current?.click()}>📷 插入本地图</button>
            <button type="button" className="dsh-wx-quick-pill" onClick={() => sendTietuPrompt('帮我用纯文本重写贴图描述并补全 5 个精准 #话题标签')}>💬 润色描述</button>
            {compliance.errorCount > 0 ? (
              <button type="button" className="dsh-wx-quick-pill" onClick={fixCompliance}>🛡️ 一键去极限词</button>
            ) : null}
          </div>
        </aside>

        {/* Right: 1:1 Official WeChat Image-Post Editor + Mini Phone Swipe Preview */}
        <section className="dsh-wx-canvas-col">
          <div className="dsh-wx-canvas-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ color: '#586d68' }}>卡片皮肤：</span>
              {TIETU_SKINS.map(s => (
                <button
                  key={s.id}
                  type="button"
                  className="dsh-wx-theme-btn"
                  data-tietu-skin={s.id}
                  aria-pressed={spec.skinId === s.id}
                  onClick={() => switchSkin(s.id)}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span className="dsh-wx-tag accent">HTML → 1080×1440 PNG</span>
              {api.renderTietuCards ? (
                <button type="button" className="dsh-wx-btn" style={{ padding: '3px 9px', fontSize: 11.5 }} disabled={rendering} onClick={() => { void renderAllPngs() }}>
                  {rendering ? '渲染中…' : '刷新 PNG'}
                </button>
              ) : null}
              {compliance.errorCount > 0 ? (
                <button type="button" className="dsh-wx-tag danger" style={{ cursor: 'pointer' }} onClick={fixCompliance}>
                  ⚠️ {compliance.errorCount} 处极限词
                </button>
              ) : (
                <span className="dsh-wx-tag ok">✓ 纯文本合规</span>
              )}
            </div>
          </div>

          <div className="dsh-wx-tietu-stage">
            <div className="dsh-wx-tietu-editor" data-wx-tietu-official-editor="">
              {/* 1. Horizontal 3:4 Image Strip + Official Dashed Dropzone */}
              <div className="dsh-wx-img-strip">
                {spec.cards.map((card, i) => {
                  const uploadedUrl = card.assetPath ? assetUrls[card.assetPath] : undefined
                  return (
                    <div
                      key={card.id}
                      className="dsh-wx-img-slot"
                      data-selected={i === safeIdx ? 'true' : 'false'}
                      data-tietu-card={card.id}
                      draggable
                      onDragStart={() => setDragIdx(i)}
                      onDragOver={e => e.preventDefault()}
                      onDrop={e => {
                        e.preventDefault()
                        if (dragIdx !== undefined) {
                          moveCard(dragIdx, i)
                          setDragIdx(undefined)
                        }
                      }}
                      onClick={() => setSelectedIdx(i)}
                    >
                      {card.source === 'upload' && uploadedUrl ? (
                        <img src={uploadedUrl} alt={card.payload?.heading ?? `图片 ${i + 1}`} />
                      ) : (
                        <div
                          style={{ width: '182%', height: '182%', transform: 'scale(0.55)', transformOrigin: 'top left' }}
                          dangerouslySetInnerHTML={{ __html: renderTietuCardHtml(card, spec.skinId, i, spec.cards.length) }}
                        />
                      )}
                      <span
                        style={{
                          position: 'absolute', bottom: 4, right: 4, fontSize: 9.5,
                          background: 'rgba(0,0,0,0.55)', color: '#fff', padding: '1px 5px', borderRadius: 4,
                        }}
                      >
                        {i + 1}
                      </span>
                    </div>
                  )
                })}

                {spec.cards.length < TIETU_LIMITS.cardsMax ? (
                  <div
                    className="dsh-wx-img-add"
                    data-action="tietu-add-dropzone"
                    role="button"
                    tabIndex={0}
                    onDragOver={e => e.preventDefault()}
                    onDrop={handleDropOnAdd}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click() }}
                  >
                    <span style={{ fontSize: 22, fontWeight: 300, lineHeight: 1 }}>＋</span>
                    <span>选择或拖拽图片到此处</span>
                  </div>
                ) : null}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    void importFiles(e.target.files)
                    e.target.value = ''
                  }}
                />
              </div>

              {/* Inline Focused Card Inspector */}
              {activeCard ? (
                <div style={{ background: '#f8fbf9', border: '1px solid #e1efe7', borderRadius: 10, padding: '10px 12px', marginBottom: 14, fontSize: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 6, flexWrap: 'wrap' }}>
                    <strong>当前卡片 #{safeIdx + 1}（{activeCard.source === 'upload' ? '本地上传图' : 'HTML 模板卡'}）</strong>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button type="button" className="dsh-wx-btn" style={{ padding: '2px 7px', fontSize: 11 }} disabled={safeIdx === 0} onClick={() => moveCard(safeIdx, safeIdx - 1)}>← 前移</button>
                      <button type="button" className="dsh-wx-btn" style={{ padding: '2px 7px', fontSize: 11 }} disabled={safeIdx >= spec.cards.length - 1} onClick={() => moveCard(safeIdx, safeIdx + 1)}>后移 →</button>
                      <button type="button" className="dsh-wx-btn" style={{ padding: '2px 7px', fontSize: 11 }} onClick={addTemplateCard}>＋ 模板卡</button>
                      <button type="button" className="dsh-wx-btn danger" style={{ padding: '2px 7px', fontSize: 11 }} disabled={spec.cards.length <= 1} onClick={() => removeCard(safeIdx)}>删除</button>
                    </div>
                  </div>
                  {activeCard.source === 'template' ? (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <select
                        aria-label="卡片模板类型"
                        value={activeCard.templateKind ?? 'grid'}
                        style={{ border: '1px solid #dce5e0', borderRadius: 7, padding: '5px 8px', fontSize: 12 }}
                        onChange={e => updateCard(safeIdx, { templateKind: e.target.value as TietuTemplateKind })}
                      >
                        {TIETU_TEMPLATES.map(t => (
                          <option key={t.kind} value={t.kind}>{t.label} — {t.desc}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        aria-label="卡片角标"
                        placeholder="角标（如 01 封面）"
                        value={activeCard.payload?.badge ?? ''}
                        style={{ border: '1px solid #dce5e0', borderRadius: 7, padding: '5px 8px', fontSize: 12 }}
                        onChange={e => updateCardPayload(safeIdx, { badge: e.target.value })}
                      />
                      <input
                        type="text"
                        aria-label="卡片主标题"
                        placeholder="卡片主标题"
                        value={activeCard.payload?.heading ?? ''}
                        style={{ gridColumn: '1 / -1', border: '1px solid #dce5e0', borderRadius: 7, padding: '5px 8px', fontSize: 12 }}
                        onChange={e => updateCardPayload(safeIdx, { heading: e.target.value })}
                      />
                      <input
                        type="text"
                        aria-label="卡片副标题"
                        placeholder="卡片副标题（可选）"
                        value={activeCard.payload?.subheading ?? ''}
                        style={{ gridColumn: '1 / -1', border: '1px solid #dce5e0', borderRadius: 7, padding: '5px 8px', fontSize: 12 }}
                        onChange={e => updateCardPayload(safeIdx, { subheading: e.target.value })}
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* 2. Borderless Title + Live x/20 Counter (Image 2 exact design) */}
              <div className="dsh-wx-tietu-title-row">
                <input
                  className="dsh-wx-tietu-title"
                  aria-label="贴图标题"
                  data-tietu-title=""
                  type="text"
                  placeholder="请在这里输入标题"
                  value={spec.shortTitle}
                  onChange={e => scheduleSave({ ...spec, shortTitle: e.target.value })}
                />
                <span className="wx-counter" data-tietu-title-count="" style={{ color: titleColor, fontSize: 12.5, fontWeight: 600 }}>
                  {validation.titleChars}/{TIETU_LIMITS.titleRecommended}
                </span>
              </div>

              {/* 3. Plain-Text Description Input (Image 2 exact design) */}
              <textarea
                className="dsh-wx-tietu-desc"
                aria-label="贴图描述信息"
                data-tietu-desc=""
                placeholder="填写描述信息，让大家了解更多内容"
                value={spec.description}
                onChange={e => scheduleSave({ ...spec, description: e.target.value })}
                onBlur={handleDescBlur}
              />

              <div className="dsh-wx-topic-bar">
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {SUGGESTED_TOPICS.map(tag => (
                    <button key={tag} type="button" className="dsh-wx-topic-chip" onClick={() => appendTopic(tag)}>
                      + {tag}
                    </button>
                  ))}
                </div>
                <span style={{ color: validation.descriptionChars > TIETU_LIMITS.descriptionMax ? '#a63d2f' : '#586d68' }}>
                  纯文本 {validation.descriptionChars} / {TIETU_LIMITS.descriptionMax}
                </span>
              </div>

              {/* 4. Official 4-Row Bottom Settings Card (Image 2 exact structure) */}
              <div className="dsh-wx-native-settings" data-tietu-native-settings="">
                <div className="dsh-wx-native-row">
                  <span>位置</span>
                  <input
                    type="text"
                    aria-label="位置备忘"
                    placeholder="添加当前位置信息（草稿箱后台补选） ›"
                    value={spec.settings?.locationNote ?? ''}
                    onChange={e => scheduleSave({ ...spec, settings: { ...spec.settings, locationNote: e.target.value } })}
                  />
                </div>
                <div className="dsh-wx-native-row">
                  <span>赞赏</span>
                  <input
                    type="text"
                    aria-label="赞赏备忘"
                    placeholder="不开启 ›"
                    value={spec.settings?.rewardNote ?? '不开启'}
                    onChange={e => scheduleSave({ ...spec, settings: { ...spec.settings, rewardNote: e.target.value } })}
                  />
                </div>
                <div className="dsh-wx-native-row">
                  <span>留言</span>
                  <button
                    type="button"
                    style={{ border: 0, background: 'transparent', cursor: 'pointer', color: '#11654f', fontWeight: 550, fontSize: 12.5 }}
                    onClick={() => {
                      const open = spec.settings?.openComment !== false
                      const fans = spec.settings?.fansOnlyComment === true
                      const next = !open
                        ? { openComment: true, fansOnlyComment: false }
                        : !fans
                          ? { openComment: true, fansOnlyComment: true }
                          : { openComment: false, fansOnlyComment: false }
                      scheduleSave({ ...spec, settings: { ...spec.settings, ...next } }, true)
                    }}
                  >
                    {spec.settings?.openComment === false
                      ? '不开启留言 ›'
                      : spec.settings?.fansOnlyComment
                        ? '仅关注粉丝可留言（同步推草稿） ›'
                        : '留言自动精选公开（同步推草稿） ›'}
                  </button>
                </div>
                <div className="dsh-wx-native-row">
                  <span>链接</span>
                  <input
                    type="text"
                    aria-label="链接备忘"
                    placeholder="支持添加内容链接、小程序、小店商品 ›"
                    value={spec.settings?.linkNote ?? ''}
                    onChange={e => scheduleSave({ ...spec, settings: { ...spec.settings, linkNote: e.target.value } })}
                  />
                </div>
              </div>
            </div>

            {/* Live Mini Phone Swipe Preview */}
            <div className="dsh-wx-mini-phone" data-tietu-phone-preview="">
              <div style={{ fontSize: 11, color: '#586d68', marginBottom: 6, display: 'flex', justifyContent: 'space-between' }}>
                <span>📱 手机滑屏预览</span>
                <span>{safeIdx + 1} / {spec.cards.length}</span>
              </div>
              <div className="dsh-wx-mini-screen">
                {activeCard ? (
                  activeCard.source === 'upload' && activeCard.assetPath && assetUrls[activeCard.assetPath] ? (
                    <img src={assetUrls[activeCard.assetPath]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div
                      style={{ width: '100%', height: '100%' }}
                      dangerouslySetInnerHTML={{ __html: renderTietuCardHtml(activeCard, spec.skinId, safeIdx, spec.cards.length) }}
                    />
                  )
                ) : null}
              </div>
              <div className="dsh-wx-mini-dots">
                {spec.cards.map((c, i) => (
                  <span key={c.id} data-on={i === safeIdx ? 'true' : 'false'} style={{ cursor: 'pointer' }} onClick={() => setSelectedIdx(i)} />
                ))}
              </div>
              <div style={{ fontSize: 11.5, lineHeight: 1.45, color: '#1b302d' }}>
                <strong style={{ display: 'block', marginBottom: 3 }}>{spec.shortTitle || '请在这里输入标题'}</strong>
                <span style={{ color: '#586d68', fontSize: 11, whiteSpace: 'pre-line', display: 'block', maxHeight: 54, overflow: 'hidden' }}>
                  {sanitizeTietuPlainText(spec.description) || '填写描述信息，让大家了解更多内容'}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
