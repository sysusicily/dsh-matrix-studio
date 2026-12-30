/**
 * WeChat Official Account Tietu (Image-Post / `newspic`) Studio.
 * - Left: Reused host native conversation slot (`renderChat`) + focused card quote banner
 * - Right: 1:1 aligned with the official WeChat image-post editor:
 *     1) Horizontal 3:4 drag-sortable card strip + dashed `＋ 选择或拖拽图片到此处` + per-card zoom preview
 *     2) Borderless title input (`请在这里输入标题`) + live `x/20` counter (warn >20, block >32)
 *     3) Strictly plain-text description (`填写描述信息，让大家了解更多内容`) + `#话题` chips + `x/1000`
 * - Side-by-side live mini phone swipe preview + inline template card editor + fullscreen lightbox
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type MutableRefObject, type ReactNode } from 'react'
import {
  defaultTietuSpec,
  extractHashtags,
  renderTietuCardSvg,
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
import {
  DEFAULT_WX_SKILL_STATE,
  extractTietuFromAssistantText,
  type WxBuiltinSkillState,
} from '../shared/wx-skill.js'
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js'
import type { TietuCard, TietuSkinId, TietuSpec, TietuTemplateKind, Work } from '../shared/work.js'
import type { StudioApi } from './api.js'
import { chatFor } from './doc-chat-bridge.js'
import type { SentQuoteItem } from './doc-sent-quotes.js'
import { useWxLiveSync } from './use-wx-live-sync.js'
import { useWxQuotes, WxQuoteDock } from './wx-quote-kit.js'
import type { WxQuoteItem } from '../shared/wx-quote.js'

export interface WxTietuStudioProps {
  api: StudioApi
  work: Work
  zh: boolean
  account: WxAccountSummary | undefined
  accountOutcome: AdapterOutcome | undefined
  skillState?: WxBuiltinSkillState
  onToggleSkill?: (enabled: boolean) => void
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
  skillState = DEFAULT_WX_SKILL_STATE,
  onToggleSkill,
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
  const [syncNotice, setSyncNotice] = useState<string | undefined>(undefined)
  const [fallbackInput, setFallbackInput] = useState('')
  const [fallbackFeed, setFallbackFeed] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: '已进入贴图创作台（HTML/CSS 渲染 1080×1440 PNG + 本地图混排）。点击上方任意卡片即可聚焦精修，描述信息将自动净化为纯文本格式。',
    },
  ])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const chatStageRef = useRef<HTMLDivElement>(null)
  const titleInputRef = useRef<HTMLInputElement>(null)
  const descInputRef = useRef<HTMLTextAreaElement>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pendingSpecRef = useRef<TietuSpec | undefined>(undefined)
  const [selectedFieldQuote, setSelectedFieldQuote] = useState<{ field: 'tietu-title' | 'tietu-desc'; text: string } | undefined>(undefined)
  const [pickMode, setPickMode] = useState(false)
  const [previewIdx, setPreviewIdx] = useState<number | undefined>(undefined)
  const [previewActual, setPreviewActual] = useState(false)

  const {
    quotes,
    sentQuotes,
    notice: quoteNotice,
    clearNotice: clearQuoteNotice,
    addQuote,
    removeQuote,
    clearQuotes,
    buildPromptWithQuotes,
    lookupQuoteMeta,
  } = useWxQuotes({
    api,
    workId: work.id,
    sessionId: work.sessionId,
    mode: 'tietu',
    zh,
  })

  useEffect(() => {
    setSpec(work.tietu ?? defaultTietuSpec(work.title))
    setSelectedIdx(0)
    setPreviewIdx(undefined)
    setPreviewActual(false)
  }, [work.id])

  // Live sync: when AI updates this tietu via wx_set_tietu_deck / wx_update_tietu_card
  // OR outputs structured tietu pages in chat, automatically update the right-hand view.
  useWxLiveSync({
    api,
    work,
    hasLocalPending: () => pendingSpecRef.current !== undefined,
    onRemoteWork: latest => {
      if (latest.tietu) {
        setSpec(latest.tietu)
        setSelectedIdx(idx => Math.min(idx, Math.max(0, latest.tietu!.cards.length - 1)))
      }
      onWorkChange(latest)
      setSyncNotice('已同步 AI 贴图分镜')
      setTimeout(() => setSyncNotice(undefined), 3500)
    },
    onAssistantFallbackText: async text => {
      const parsed = extractTietuFromAssistantText(text, spec)
      if (!parsed) return
      setSpec(parsed)
      setSelectedIdx(0)
      if (api.saveWxTietu) {
        const saved = await api.saveWxTietu(work.id, parsed)
        const rendered = api.renderTietuCards
          ? await api.renderTietuCards(work.id).catch(() => saved)
          : saved
        if (rendered.tietu) setSpec(rendered.tietu)
        onWorkChange(rendered)
      }
      setSyncNotice('已自动将贴图同步到右侧视图')
      setTimeout(() => setSyncNotice(undefined), 3500)
    },
  })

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
  const activePreviewIdx = previewIdx !== undefined && previewIdx >= 0 && previewIdx < spec.cards.length ? previewIdx : undefined
  const previewCard: TietuCard | undefined = activePreviewIdx !== undefined ? spec.cards[activePreviewIdx] : undefined
  const validation = useMemo(() => validateTietu(spec), [spec])

  const openCardPreview = useCallback((idx: number) => {
    setSelectedIdx(idx)
    setPreviewIdx(idx)
    setPreviewActual(false)
  }, [])

  const stepCardPreview = useCallback((delta: -1 | 1) => {
    if (spec.cards.length <= 1) return
    setPreviewIdx(prev => {
      if (prev === undefined) return undefined
      const next = (prev + delta + spec.cards.length) % spec.cards.length
      setSelectedIdx(next)
      return next
    })
    setPreviewActual(false)
  }, [spec.cards.length])

  useEffect(() => {
    if (activePreviewIdx === undefined) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewIdx(undefined)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepCardPreview(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepCardPreview(1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activePreviewIdx, stepCardPreview])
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

  async function quoteCardToChat(card: TietuCard, index: number): Promise<void> {
    let imageUrl = card.assetPath ? assetUrls[card.assetPath] : undefined
    if (!imageUrl && card.assetPath && api.readWxAsset) {
      imageUrl = await api.readWxAsset(work.id, card.assetPath).catch(() => undefined) || undefined
      if (imageUrl) {
        const path = card.assetPath
        setAssetUrls(prev => (prev[path] ? prev : { ...prev, [path]: imageUrl! }))
      }
    }
    const labelParts = [
      card.payload?.badge,
      card.payload?.heading,
      card.payload?.subheading,
      ...(card.payload?.bullets ?? []).slice(0, 3),
    ].filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    const excerpt = labelParts.join(' · ') || `卡片 #${index + 1}`
    const isUploadedImg = card.source === 'upload'
    await addQuote({
      kind: isUploadedImg ? 'image' : 'card',
      quote: excerpt,
      ...(isUploadedImg ? {
        image: {
          ordinal: 1,
          alt: card.payload?.heading || `贴图卡片 #${index + 1}`,
          ...(imageUrl ? { src: imageUrl } : {}),
        },
      } : {}),
      tietuCard: {
        cardId: card.id,
        index,
        source: card.source,
      },
      field: 'tietu-card',
    }, imageUrl)
  }

  function handleFieldSelect(field: 'tietu-title' | 'tietu-desc', el: HTMLInputElement | HTMLTextAreaElement): void {
    const start = el.selectionStart ?? 0
    const end = el.selectionEnd ?? 0
    if (end > start) {
      const selected = el.value.slice(start, end).trim()
      if (selected.length > 0) {
        setSelectedFieldQuote({ field, text: selected.slice(0, 400) })
        return
      }
    }
    setSelectedFieldQuote(prev => (prev?.field === field ? undefined : prev))
  }

  const locateTietuQuote = useCallback((meta: WxQuoteItem | undefined) => {
    if (!meta) return
    if (meta.tietuCard) {
      const idx = spec.cards.findIndex(c => c.id === meta.tietuCard!.cardId)
      if (idx >= 0) setSelectedIdx(idx)
      else if (meta.tietuCard.index >= 0 && meta.tietuCard.index < spec.cards.length) {
        setSelectedIdx(meta.tietuCard.index)
      }
      return
    }
    if (meta.field === 'tietu-title') {
      titleInputRef.current?.focus()
      return
    }
    if (meta.field === 'tietu-desc') {
      descInputRef.current?.focus()
    }
  }, [spec.cards])

  const locateTietuSentQuote = useCallback((item: SentQuoteItem) => {
    const id = item.kind === 'text' ? item.rangeId : item.refId
    locateTietuQuote(lookupQuoteMeta(id))
  }, [locateTietuQuote, lookupQuoteMeta])

  function sendTietuPrompt(instruction: string): void {
    const { message: withStaged, usedStaged } = buildPromptWithQuotes(instruction)
    const label = !usedStaged && activeCard ? `【聚焦卡片 #${safeIdx + 1} (${activeCard.id})】` : ''
    const message = `${label}${withStaged}`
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
    if (usedStaged) void clearQuotes()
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
    if (fixedTitle !== spec.shortTitle || fixedDesc !== spec.description) {
      scheduleSave({ ...spec, shortTitle: fixedTitle, description: fixedDesc, tags: extractHashtags(fixedDesc) }, true)
      const count = compliance.issues.filter(i => i.word && i.suggestion).length
      setSyncNotice(count > 0 ? `已客观化替换 ${count} 处极限词` : '已客观化替换违规表述')
      setTimeout(() => setSyncNotice(undefined), 3500)
      return
    }
    sendTietuPrompt('请全面排查贴图标题、卡片文案与描述中的广告法极限词和绝对化表述，全部改写为客观自然的纯文本并更新到右侧贴图视图')
  }

  const hasDraft = Boolean(work.receipt?.draftId)
  const syncLabel = syncNotice
    ? syncNotice
    : saving
      ? '保存中…'
      : hasDraft
        ? (work.dirtySinceSync ? '有未推修改' : '已同步草稿箱')
        : '已保存'
  const syncTone = syncNotice ? 'ok' : hasDraft ? (work.dirtySinceSync ? 'warn' : 'ok') : 'muted'
  const SKIN_DOT: Record<TietuSkinId, string> = {
    sage: '#11654f',
    dark: '#222b28',
    warm: '#b07a44',
  }
  const titleColor = validation.titleChars > TIETU_LIMITS.titleHard
    ? '#a63d2f'
    : validation.titleChars > TIETU_LIMITS.titleRecommended
      ? '#8a4b12'
      : '#9aa8a2'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }} data-wx-studio="tietu">
      <div className="dsh-wx-split">
        {/* Left: Reused Native Chat Slot */}
        <aside className="dsh-wx-chat-col">
          <div className="dsh-wx-chat-head">
            <span className="dsh-wx-chat-title">
              <span className="dsh-wx-chat-dot" aria-hidden="true" />
              贴图导演
            </span>
            <span
              className="dsh-wx-chat-scope"
              data-active={quotes.length > 0 ? 'true' : 'false'}
              title="引用卡片或选中标题/描述文字即可精准对话修改"
            >
              {quotes.length > 0 ? `已引用 ${quotes.length} 处` : `${spec.cards.length} / 20 张`}
            </span>
          </div>
          <div className="dsh-wx-skill-bar" data-wx-skill-bar="">
            <label
              className="dsh-wx-skill-toggle"
              data-enabled={skillState.enabled ? 'true' : 'false'}
              title={`${skillState.name}（wechat-mp-writer v${skillState.version}）：${skillState.description}`}
            >
              <input
                type="checkbox"
                data-action="toggle-wx-skill"
                checked={skillState.enabled}
                onChange={e => onToggleSkill?.(e.target.checked)}
              />
              <span>{skillState.name}</span>
            </label>
            <span className="dsh-wx-skill-ver">
              {skillState.enabled ? `自动调用 · v${skillState.version}` : `已关闭 · v${skillState.version}`}
            </span>
          </div>

          {quoteNotice ? (
            <div className="dsh-wx-quote-chip" data-wx-quote-notice="">
              <span>{quoteNotice}</span>
              <button type="button" aria-label="关闭提示" onClick={clearQuoteNotice}>✕</button>
            </div>
          ) : activeCard ? (
            <div className="dsh-wx-quote-chip" data-wx-focused-card={activeCard.id}>
              <span>已聚焦：卡片 #{safeIdx + 1}（{activeCard.source === 'upload' ? '本地图' : '模板卡'}）</span>
              <button
                type="button"
                data-action="tietu-quote-to-chat"
                onClick={() => { void quoteCardToChat(activeCard, safeIdx) }}
              >
                ＋ 引用到对话
              </button>
            </div>
          ) : null}

          <div ref={chatStageRef} className="dsh-wx-chat-slot">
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
                        sendTietuPrompt(fallbackInput.trim())
                        setFallbackInput('')
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="dsh-wx-btn primary"
                    onClick={() => {
                      if (!fallbackInput.trim()) return
                      sendTietuPrompt(fallbackInput.trim())
                      setFallbackInput('')
                    }}
                  >
                    发送
                  </button>
                </div>
              </div>
            )}
            <WxQuoteDock
              stageRef={chatStageRef}
              quotes={quotes}
              sentQuotes={sentQuotes}
              zh={zh}
              onLocateStaged={locateTietuQuote}
              onLocateSent={locateTietuSentQuote}
              onRemove={id => { void removeQuote(id) }}
              onClear={() => { void clearQuotes() }}
            />
          </div>

          <div className="dsh-wx-quick-pills" title={WX_TIETU_EDITORIAL_PROMPT}>
            <button type="button" className="dsh-wx-quick-pill" onClick={() => sendTietuPrompt('精简这张卡片字数，增大主标题冲击力')}>精修当前卡</button>
            <button type="button" className="dsh-wx-quick-pill" onClick={addTemplateCard}>追加模板卡</button>
            <button type="button" className="dsh-wx-quick-pill" onClick={() => fileInputRef.current?.click()}>插入本地图</button>
            <button type="button" className="dsh-wx-quick-pill" onClick={() => sendTietuPrompt('帮我用纯文本重写贴图描述并补全 5 个精准 #话题标签')}>润色描述</button>
            {compliance.errorCount > 0 ? (
              <button type="button" className="dsh-wx-quick-pill" onClick={fixCompliance}>去极限词</button>
            ) : null}
          </div>
        </aside>

        {/* Right: 1:1 Official WeChat Image-Post Editor + Mini Phone Swipe Preview */}
        <section className="dsh-wx-canvas-col">
          <div className="dsh-wx-canvas-bar">
            <div className="dsh-wx-bar-group">
              <button
                type="button"
                className="dsh-wx-pick-toggle"
                data-action="toggle-wx-pick-mode"
                aria-pressed={pickMode}
                data-active={pickMode ? 'true' : undefined}
                title={pickMode
                  ? '拾取已开启：单击任意卡片、标题或描述区块即可引用到对话（再次点击退出）'
                  : '开启后单击任意卡片、标题或描述区块即可添加到对话'}
                onClick={() => setPickMode(prev => !prev)}
              >
                <span className="dsh-wx-pick-mark" aria-hidden="true" />
                拾取区块
              </button>
              <span className="dsh-wx-bar-sep" aria-hidden="true" />
              <div className="dsh-wx-swatches" role="group" aria-label="卡片皮肤">
                {TIETU_SKINS.map(s => {
                  const active = spec.skinId === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className="dsh-wx-swatch-btn"
                      data-tietu-skin={s.id}
                      aria-pressed={active}
                      title={`${s.name} — ${s.desc}`}
                      onClick={() => switchSkin(s.id)}
                    >
                      <span className="dsh-wx-swatch-dot" style={{ background: SKIN_DOT[s.id] }} aria-hidden="true" />
                      {active ? <span className="dsh-wx-swatch-label">{s.name}</span> : null}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="dsh-wx-bar-group">
              <span className="dsh-wx-sync-dot-label" data-tone={syncTone} data-wx-sync-badge="">
                <i aria-hidden="true" />
                {syncLabel}
              </span>
              {compliance.errorCount > 0 ? (
                <button type="button" className="dsh-wx-status-btn danger" onClick={fixCompliance}>
                  {compliance.errorCount} 处极限词 · 修复
                </button>
              ) : (
                <span className="dsh-wx-quiet-meta">纯文本合规</span>
              )}
              <span className="dsh-wx-bar-sep" aria-hidden="true" />
              {api.renderTietuCards ? (
                <button type="button" className="dsh-wx-ghost-btn" disabled={rendering} onClick={() => { void renderAllPngs() }}>
                  {rendering ? '渲染中…' : '刷新出图'}
                </button>
              ) : null}
              <button type="button" className="dsh-wx-ghost-btn" data-action="convert-to-article" onClick={onConvertToArticle}>
                扩写长文
              </button>
              <button type="button" className="dsh-wx-btn push" data-action="open-wx-push" onClick={onOpenPush}>
                {hasDraft ? '更新草稿箱' : '推草稿箱'}
              </button>
            </div>
          </div>

          <div className="dsh-wx-tietu-stage">
            <div className="dsh-wx-tietu-editor" data-wx-tietu-official-editor="">
              {/* 1. Horizontal 3:4 Image Strip + Official Dashed Dropzone */}
              <div className="dsh-wx-img-strip">
                {spec.cards.map((card, i) => {
                  const uploadedUrl = card.assetPath ? assetUrls[card.assetPath] : undefined
                  const isAttached = quotes.some(q => q.tietuCard?.cardId === card.id)
                  return (
                    <div
                      key={card.id}
                      className="dsh-wx-img-slot"
                      data-selected={i === safeIdx ? 'true' : 'false'}
                      data-attached={isAttached ? 'true' : undefined}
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
                      onClick={() => {
                        setSelectedIdx(i)
                        if (pickMode) {
                          void quoteCardToChat(card, i).then(() => setPickMode(false))
                        }
                      }}
                      onDoubleClick={() => openCardPreview(i)}
                    >
                      {card.source === 'upload' && uploadedUrl ? (
                        <img src={uploadedUrl} alt={card.payload?.heading ?? `图片 ${i + 1}`} />
                      ) : (
                        <div
                          className="dsh-wx-card-svg"
                          dangerouslySetInnerHTML={{ __html: renderTietuCardSvg(card, spec.skinId, i, spec.cards.length) }}
                        />
                      )}
                      <button
                        type="button"
                        className="dsh-wx-img-zoom"
                        data-action="tietu-preview-card"
                        data-card-index={i}
                        aria-label={`放大预览卡片 #${i + 1}`}
                        title="点击放大预览"
                        onMouseDown={e => e.stopPropagation()}
                        onClick={e => {
                          e.stopPropagation()
                          openCardPreview(i)
                        }}
                      >
                        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="7" cy="7" r="4.5" />
                          <path d="M10.5 10.5 14 14" />
                          <path d="M7 5v4M5 7h4" />
                        </svg>
                      </button>
                      <span className="dsh-wx-img-index">{i + 1}</span>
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
                <div className="dsh-wx-tietu-inspector">
                  <div className="dsh-wx-tietu-inspector-head">
                    <strong>当前卡片 #{safeIdx + 1}（{activeCard.source === 'upload' ? '本地上传图' : 'HTML 模板卡'}）</strong>
                    <div className="dsh-wx-tietu-inspector-actions">
                      <button
                        type="button"
                        className="dsh-wx-btn"
                        style={{ padding: '2px 8px', fontSize: 11 }}
                        data-action="tietu-preview-active"
                        onClick={() => openCardPreview(safeIdx)}
                      >
                        放大预览
                      </button>
                      <button
                        type="button"
                        className="dsh-wx-btn primary"
                        style={{ padding: '2px 8px', fontSize: 11 }}
                        data-action="tietu-quote-card"
                        onClick={() => { void quoteCardToChat(activeCard, safeIdx) }}
                      >
                        ＋ 引用此卡
                      </button>
                      <button type="button" className="dsh-wx-btn" style={{ padding: '2px 7px', fontSize: 11 }} disabled={safeIdx === 0} onClick={() => moveCard(safeIdx, safeIdx - 1)}>← 前移</button>
                      <button type="button" className="dsh-wx-btn" style={{ padding: '2px 7px', fontSize: 11 }} disabled={safeIdx >= spec.cards.length - 1} onClick={() => moveCard(safeIdx, safeIdx + 1)}>后移 →</button>
                      <button type="button" className="dsh-wx-btn" style={{ padding: '2px 7px', fontSize: 11 }} onClick={addTemplateCard}>＋ 模板卡</button>
                      <button type="button" className="dsh-wx-btn danger" style={{ padding: '2px 7px', fontSize: 11 }} disabled={spec.cards.length <= 1} onClick={() => removeCard(safeIdx)}>删除</button>
                    </div>
                  </div>
                  {activeCard.source === 'template' ? (
                    <div className="dsh-wx-tietu-inspector-grid">
                      <select
                        aria-label="卡片模板类型"
                        value={activeCard.templateKind ?? 'grid'}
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
                        onChange={e => updateCardPayload(safeIdx, { badge: e.target.value })}
                      />
                      <input
                        type="text"
                        className="is-full"
                        aria-label="卡片主标题"
                        placeholder="卡片主标题"
                        value={activeCard.payload?.heading ?? ''}
                        onChange={e => updateCardPayload(safeIdx, { heading: e.target.value })}
                      />
                      <input
                        type="text"
                        className="is-full"
                        aria-label="卡片副标题"
                        placeholder="卡片副标题（可选）"
                        value={activeCard.payload?.subheading ?? ''}
                        onChange={e => updateCardPayload(safeIdx, { subheading: e.target.value })}
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* 2. Borderless Title + Live x/20 Counter (Image 2 exact design) */}
              <div
                className="dsh-wx-tietu-title-row"
                data-pickable={pickMode ? 'true' : undefined}
                onClick={e => {
                  if (!pickMode || !spec.shortTitle.trim()) return
                  e.preventDefault()
                  void addQuote({ kind: 'block', quote: spec.shortTitle.trim(), field: 'tietu-title' }).then(() => setPickMode(false))
                }}
              >
                <input
                  ref={titleInputRef}
                  className="dsh-wx-tietu-title"
                  aria-label="贴图标题"
                  data-tietu-title=""
                  type="text"
                  readOnly={pickMode}
                  placeholder="请在这里输入标题"
                  value={spec.shortTitle}
                  onChange={e => scheduleSave({ ...spec, shortTitle: e.target.value })}
                  onSelect={e => handleFieldSelect('tietu-title', e.currentTarget)}
                />
                <span className="wx-counter" data-tietu-title-count="" style={{ color: titleColor, fontSize: 12.5, fontWeight: 600 }}>
                  {validation.titleChars}/{TIETU_LIMITS.titleRecommended}
                </span>
              </div>

              {/* 3. Plain-Text Description Input (Image 2 exact design) */}
              <textarea
                ref={descInputRef}
                className="dsh-wx-tietu-desc"
                aria-label="贴图描述信息"
                data-tietu-desc=""
                data-pickable={pickMode ? 'true' : undefined}
                readOnly={pickMode}
                placeholder="填写描述信息，让大家了解更多内容"
                value={spec.description}
                onChange={e => scheduleSave({ ...spec, description: e.target.value })}
                onSelect={e => handleFieldSelect('tietu-desc', e.currentTarget)}
                onClick={e => {
                  if (!pickMode || !spec.description.trim()) return
                  e.preventDefault()
                  void addQuote({ kind: 'block', quote: spec.description.trim(), field: 'tietu-desc' }).then(() => setPickMode(false))
                }}
                onBlur={handleDescBlur}
              />

              {selectedFieldQuote ? (
                <div className="dsh-wx-field-quote-bar" data-wx-field-quote="">
                  <span>
                    已选中{selectedFieldQuote.field === 'tietu-title' ? '标题' : '描述'}片段：「
                    {selectedFieldQuote.text.slice(0, 28)}
                    {selectedFieldQuote.text.length > 28 ? '…' : ''}」
                  </span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <button
                      type="button"
                      className="dsh-wx-btn primary"
                      style={{ padding: '3px 9px', fontSize: 11.5 }}
                      data-action="tietu-quote-text"
                      onClick={() => {
                        const target = selectedFieldQuote
                        setSelectedFieldQuote(undefined)
                        void addQuote({
                          kind: 'text',
                          quote: target.text,
                          field: target.field,
                        })
                      }}
                    >
                      添加到对话
                    </button>
                    <button
                      type="button"
                      className="dsh-wx-btn"
                      style={{ padding: '3px 7px', fontSize: 11.5 }}
                      onClick={() => setSelectedFieldQuote(undefined)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ) : null}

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
            </div>

            {/* Live Mini Phone Swipe Preview */}
            <div className="dsh-wx-mini-phone" data-tietu-phone-preview="">
              <div className="dsh-wx-mini-head">
                <span>📱 手机滑屏预览</span>
                <span>{safeIdx + 1} / {spec.cards.length}</span>
              </div>
              <div
                className="dsh-wx-mini-screen"
                role="button"
                tabIndex={0}
                data-action="tietu-preview-phone"
                aria-label={`放大预览当前卡片 #${safeIdx + 1}`}
                title="点击放大预览"
                onClick={() => openCardPreview(safeIdx)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCardPreview(safeIdx) } }}
              >
                {activeCard ? (
                  activeCard.source === 'upload' && activeCard.assetPath && assetUrls[activeCard.assetPath] ? (
                    <img src={assetUrls[activeCard.assetPath]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div
                      className="dsh-wx-card-svg"
                      dangerouslySetInnerHTML={{ __html: renderTietuCardSvg(activeCard, spec.skinId, safeIdx, spec.cards.length) }}
                    />
                  )
                ) : null}
                <span className="dsh-wx-mini-zoom-badge" aria-hidden="true">点击放大</span>
              </div>
              <div className="dsh-wx-mini-meta">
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
          </div>
        </section>
      </div>

      {/* Fullscreen Tietu Card Zoom Lightbox */}
      {activePreviewIdx !== undefined && previewCard ? (
        <div
          className="dsh-wx-lightbox"
          data-tietu-lightbox="open"
          role="dialog"
          aria-modal="true"
          aria-label={`贴图卡片 #${activePreviewIdx + 1} 放大预览`}
          onClick={e => { if (e.target === e.currentTarget) setPreviewIdx(undefined) }}
        >
          <div className="dsh-wx-lightbox-tools">
            <button
              type="button"
              onClick={() => {
                void quoteCardToChat(previewCard, activePreviewIdx)
                setPreviewIdx(undefined)
              }}
            >
              引用此卡
            </button>
            {previewCard.source === 'upload' && previewCard.assetPath && assetUrls[previewCard.assetPath] ? (
              <button
                type="button"
                aria-pressed={previewActual}
                onClick={() => setPreviewActual(prev => !prev)}
              >
                {previewActual ? '适应屏幕' : '实际大小'}
              </button>
            ) : null}
            <button
              type="button"
              data-action="tietu-lightbox-close"
              aria-label="关闭预览"
              onClick={() => setPreviewIdx(undefined)}
            >
              ✕
            </button>
          </div>

          <div className="dsh-wx-tietu-lightbox-body">
            {spec.cards.length > 1 ? (
              <button
                type="button"
                className="dsh-wx-lightbox-nav prev"
                data-action="tietu-lightbox-prev"
                aria-label="上一张卡片"
                onClick={() => stepCardPreview(-1)}
              >
                ‹
              </button>
            ) : null}

            <div className="dsh-wx-lightbox-stage">
              {previewCard.source === 'upload' && previewCard.assetPath && assetUrls[previewCard.assetPath] ? (
                <img
                  src={assetUrls[previewCard.assetPath]}
                  alt={previewCard.payload?.heading ?? `贴图图片 ${activePreviewIdx + 1}`}
                  data-actual={previewActual ? 'true' : undefined}
                  onClick={() => setPreviewActual(prev => !prev)}
                />
              ) : (
                <div
                  className="dsh-wx-tietu-lightbox-card"
                  dangerouslySetInnerHTML={{
                    __html: renderTietuCardSvg(previewCard, spec.skinId, activePreviewIdx, spec.cards.length),
                  }}
                />
              )}
            </div>

            {spec.cards.length > 1 ? (
              <button
                type="button"
                className="dsh-wx-lightbox-nav next"
                data-action="tietu-lightbox-next"
                aria-label="下一张卡片"
                onClick={() => stepCardPreview(1)}
              >
                ›
              </button>
            ) : null}
          </div>

          <div className="dsh-wx-lightbox-foot">
            <span className="dsh-wx-lightbox-alt" data-tietu-lightbox-caption="">
              卡片 #{activePreviewIdx + 1} / {spec.cards.length}
              {previewCard.payload?.heading
                ? ` · ${previewCard.payload.heading}`
                : previewCard.source === 'upload'
                  ? ' · 本地上传图'
                  : ''}
            </span>
            <span className="dsh-wx-lightbox-hint">
              {spec.cards.length > 1 ? '按 ← / → 切换卡片 · ' : ''}
              按 Esc 或点击空白处关闭
            </span>
          </div>
        </div>
      ) : null}
    </div>
  )
}
