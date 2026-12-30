/**
 * Per-account Works Library for WeChat Article Creation (`wx-article`)
 * and Tietu Creation (`wx-tietu`), including 4-state filtering, search,
 * offline Quick-Create modal, and one-click Article <-> Tietu conversion.
 */
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { ARTICLE_TEMPLATE_IDS, ARTICLE_TEMPLATES, extractPlainTextFromHtml } from '../shared/article.js'
import { isStackedDualCover } from '../shared/wx-cover.js'
import { TIETU_SKINS } from '../shared/tietu.js'
import { wxTypeOf, type TietuSkinId, type Work, type WxContentType } from '../shared/work.js'
import type { WxAccountSummary } from '../shared/adapter.js'

export type WxLibraryFilter = 'all' | 'drafting' | 'synced' | 'dirty'

export interface WxWorkListProps {
  mode: WxContentType
  works: readonly Work[]
  account: WxAccountSummary | undefined
  defaultArticleTheme?: string
  defaultTietuSkin?: string
  loading: boolean
  notice?: string
  onOpen: (workId: string) => void
  onCreate: (input: { title: string; topic: string; themeId?: string; skinId?: TietuSkinId; confirmOutline: boolean }) => Promise<void>
  onConvert: (workId: string, target: WxContentType) => Promise<void>
  onCopy: (workId: string) => Promise<void>
  onRename: (workId: string, title: string) => Promise<void>
  onDelete: (workId: string) => Promise<void>
}

export function classifyWorkSync(work: Work): 'drafting' | 'synced' | 'dirty' {
  if (work.receipt?.draftId) {
    return work.dirtySinceSync ? 'dirty' : 'synced'
  }
  return 'drafting'
}

const listDateFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function formatWorkTime(iso: string | undefined): string | undefined {
  if (!iso) return undefined
  const ts = Date.parse(iso)
  if (!Number.isFinite(ts)) return undefined
  return listDateFormatter.format(new Date(ts))
}

export function WxWorkList({
  mode,
  works,
  account,
  defaultArticleTheme = 'editorial-sage',
  defaultTietuSkin = 'sage',
  loading,
  notice,
  onOpen,
  onCreate,
  onConvert,
  onCopy,
  onRename,
  onDelete,
}: WxWorkListProps): ReactNode {
  const [filter, setFilter] = useState<WxLibraryFilter>('all')
  const [search, setSearch] = useState('')
  const [newOpen, setNewOpen] = useState(false)
  const [topic, setTopic] = useState('')
  const [themeId, setThemeId] = useState(defaultArticleTheme)
  const [skinId, setSkinId] = useState<TietuSkinId>(
    defaultTietuSkin === 'dark' || defaultTietuSkin === 'warm' ? defaultTietuSkin : 'sage',
  )
  const [confirmOutline, setConfirmOutline] = useState(true)
  const [creating, setCreating] = useState(false)
  const [renamingId, setRenamingId] = useState<string | undefined>(undefined)
  const [renameText, setRenameText] = useState('')
  const [deletingId, setDeletingId] = useState<string | undefined>(undefined)

  const isArt = mode === 'article'
  const scoped = useMemo(() => works.filter(w => wxTypeOf(w) === mode), [works, mode])

  const counts = useMemo(() => {
    const c = { all: scoped.length, drafting: 0, synced: 0, dirty: 0 }
    for (const w of scoped) c[classifyWorkSync(w)] += 1
    return c
  }, [scoped])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return scoped.filter(w => {
      if (filter !== 'all' && classifyWorkSync(w) !== filter) return false
      if (q.length > 0) {
        const hay = `${w.title} ${w.brief?.topic ?? ''} ${w.tietu?.shortTitle ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [scoped, filter, search])

  async function createBlankArticle(): Promise<void> {
    if (creating) return
    setCreating(true)
    try {
      await onCreate({
        title: '',
        topic: '',
        themeId: defaultArticleTheme,
        confirmOutline: false,
      })
    } finally {
      setCreating(false)
    }
  }

  function handleNewClick(): void {
    if (isArt) {
      void createBlankArticle()
      return
    }
    setNewOpen(true)
  }

  async function submitCreate(event: FormEvent): Promise<void> {
    event.preventDefault()
    const clean = topic.trim()
    if (!clean || creating) return
    setCreating(true)
    try {
      await onCreate({
        title: clean.slice(0, 64),
        topic: clean,
        ...(isArt ? { themeId } : { skinId }),
        confirmOutline,
      })
      setTopic('')
      setNewOpen(false)
    } finally {
      setCreating(false)
    }
  }

  return (
    <section className="dsh-wx-lib" data-wx-library={mode}>
      <div className="dsh-wx-lib-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="dsh-wx-seg" role="group" aria-label="状态筛选">
            <button type="button" aria-pressed={filter === 'all'} data-wx-filter="all" onClick={() => setFilter('all')}>
              全部 ({counts.all})
            </button>
            <button type="button" aria-pressed={filter === 'drafting'} data-wx-filter="drafting" onClick={() => setFilter('drafting')}>
              创作中 ({counts.drafting})
            </button>
            <button type="button" aria-pressed={filter === 'synced'} data-wx-filter="synced" onClick={() => setFilter('synced')}>
              已推草稿箱 ({counts.synced})
            </button>
            <button type="button" aria-pressed={filter === 'dirty'} data-wx-filter="dirty" onClick={() => setFilter('dirty')}>
              有待更新 ({counts.dirty})
            </button>
          </div>
          <input
            className="dsh-wx-search"
            type="search"
            aria-label="搜索作品"
            placeholder={isArt ? '搜索文章标题或选题…' : '搜索贴图标题或话题…'}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#586d68' }}>
            当前账号：<strong style={{ color: '#1b302d' }}>{account?.label ?? '本地离线创作'}</strong>
          </span>
          <button
            type="button"
            className="dsh-wx-btn primary"
            data-action="wx-new-work"
            disabled={creating}
            onClick={handleNewClick}
          >
            {creating && isArt ? '正在创建…' : `＋ ${isArt ? '新建文章' : '新建贴图'}`}
          </button>
        </div>
      </div>

      {notice ? <div className="dsh-wx-check-row warn">{notice}</div> : null}

      {loading ? (
        <p style={{ color: '#586d68', fontSize: 13 }}>正在读取作品…</p>
      ) : visible.length === 0 ? (
        <div className="dsh-wx-empty" data-wx-empty="">
          <h4 style={{ margin: '0 0 6px', color: '#1b302d' }}>
            {scoped.length === 0
              ? (isArt ? '还没有公众号文章' : '还没有公众号贴图')
              : '没有符合筛选条件的作品'}
          </h4>
          <p style={{ margin: '0 0 14px', fontSize: 13 }}>
            {scoped.length === 0
              ? (isArt
                ? '无需先绑定 AppSecret 或预填主题；点击新建空白草稿，进入后直接在对话框向 AI 提要求即可自动生成。'
                : '无需先绑定 AppSecret，现在就能输入一句话开始自动化创作；推送草稿箱时再绑定即可。')
              : '尝试清空搜索关键词或切换到「全部」状态查看。'}
          </p>
          <button type="button" className="dsh-wx-btn primary" disabled={creating} onClick={handleNewClick}>
            {creating && isArt ? '正在创建…' : `＋ ${isArt ? '立即新建第一篇文章' : '立即新建第一套贴图'}`}
          </button>
        </div>
      ) : (
        <div className="dsh-wx-list" data-wx-view="list" role="list">
          <div className="dsh-wx-list-head" aria-hidden="true">
            <span>{isArt ? '文章作品' : '贴图作品'}</span>
            <span>同步状态</span>
            <span className="dsh-wx-list-head-actions">操作</span>
          </div>
          {visible.map(work => {
            const sync = classifyWorkSync(work)
            const tpl = ARTICLE_TEMPLATES[(work.articleThemeId as keyof typeof ARTICLE_TEMPLATES) ?? 'editorial-sage']
              ?? ARTICLE_TEMPLATES['editorial-sage']
            const cardCount = work.tietu?.cards.length ?? 0
            const wordCount = isArt
              ? [...extractPlainTextFromHtml(work.articleHtml ?? work.blocks.map(b => b.text).join(' '))].length
              : [...(work.tietu?.description ?? '')].length
            const titleText = work.title || work.tietu?.shortTitle || '未命名'
            const updatedLabel = formatWorkTime(work.updatedAt)

            return (
              <article key={work.id} className="dsh-wx-row" role="listitem" data-wx-work-id={work.id}>
                <div className="dsh-wx-row-main" onClick={() => onOpen(work.id)}>
                  <div className={`dsh-wx-row-thumb ${isArt ? 'article' : 'tietu'}`} aria-hidden="true">
                    {isArt && work.coverCrop?.dataUrl ? (
                      <img
                        src={work.coverCrop.dataUrl}
                        alt=""
                        style={isStackedDualCover(work.coverCrop) ? { objectPosition: 'center top' } : undefined}
                      />
                    ) : (
                      <span className="dsh-wx-row-thumb-mark">{isArt ? '文' : `${cardCount || 1}图`}</span>
                    )}
                  </div>

                  <div className="dsh-wx-row-info">
                    {renamingId === work.id ? (
                      <form
                        className="dsh-wx-row-rename"
                        onClick={e => e.stopPropagation()}
                        onSubmit={e => {
                          e.preventDefault()
                          void onRename(work.id, renameText).then(() => setRenamingId(undefined))
                        }}
                      >
                        <input
                          type="text"
                          autoFocus
                          aria-label="重命名作品"
                          value={renameText}
                          onChange={e => setRenameText(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Escape') {
                              e.stopPropagation()
                              setRenamingId(undefined)
                            }
                          }}
                        />
                        <button type="submit" className="dsh-wx-btn primary">保存</button>
                        <button type="button" className="dsh-wx-btn" onClick={() => setRenamingId(undefined)}>取消</button>
                      </form>
                    ) : (
                      <h4 className="dsh-wx-row-title" title={titleText}>{titleText}</h4>
                    )}

                    <div className="dsh-wx-row-meta">
                      <span className="dsh-wx-row-pill">
                        {isArt ? tpl.name : `${cardCount} 张 · ${work.tietu?.aspectRatio ?? '3:4'}`}
                      </span>
                      <span aria-hidden="true" className="dsh-wx-row-sep">·</span>
                      <span>{isArt ? `${wordCount} 字` : `描述 ${wordCount} 字`}</span>
                      {updatedLabel ? (
                        <>
                          <span aria-hidden="true" className="dsh-wx-row-sep">·</span>
                          <span>更新于 {updatedLabel}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="dsh-wx-row-status">
                  <span className={`dsh-wx-tag ${sync === 'synced' ? 'ok' : sync === 'dirty' ? 'warn' : 'accent'}`}>
                    {sync === 'synced' ? '已推草稿箱 ✓' : sync === 'dirty' ? '有待更新' : '创作中'}
                  </span>
                </div>

                <div className="dsh-wx-row-actions">
                  <button type="button" className="go" onClick={() => onOpen(work.id)}>进入精修</button>
                  <button
                    type="button"
                    data-action="wx-convert"
                    onClick={() => { void onConvert(work.id, isArt ? 'tietu' : 'article') }}
                  >
                    {isArt ? '⇄ 转贴图' : '⇄ 扩写长文'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setRenamingId(work.id); setRenameText(work.title) }}
                  >
                    重命名
                  </button>
                  <button type="button" onClick={() => { void onCopy(work.id) }}>复制</button>
                  {deletingId === work.id ? (
                    <>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => { void onDelete(work.id).then(() => setDeletingId(undefined)) }}
                      >
                        确认删
                      </button>
                      <button type="button" onClick={() => setDeletingId(undefined)}>取消</button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setDeletingId(work.id)}>删除</button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {newOpen ? (
        <div
          className="dsh-wx-modal-backdrop"
          data-wx-new-modal="open"
          onClick={e => { if (e.target === e.currentTarget) setNewOpen(false) }}
        >
          <form className="dsh-wx-modal" onSubmit={e => { void submitCreate(e) }}>
            <div className="dsh-wx-modal-head">
              <span>{isArt ? '✍️ 新建公众号文章' : '🖼️ 新建公众号贴图'}</span>
              <button type="button" className="dsh-wx-btn" onClick={() => setNewOpen(false)}>✕</button>
            </div>
            <div className="dsh-wx-modal-body">
              <div className="dsh-wx-field">
                <label htmlFor="wx-new-topic">你想写什么主题？（必填）</label>
                <input
                  id="wx-new-topic"
                  type="text"
                  required
                  placeholder={isArt ? '例如：用 DeepSeek + 矩阵工坊打造自动化公众号写稿流' : '例如：DeepSeek写文档：指哪改哪超省心'}
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                />
              </div>
              {isArt ? (
                <div className="dsh-wx-field">
                  <label htmlFor="wx-new-theme">默认手机阅读排版模版</label>
                  <select id="wx-new-theme" value={themeId} onChange={e => setThemeId(e.target.value)}>
                    {ARTICLE_TEMPLATE_IDS.map(id => (
                      <option key={id} value={id}>{ARTICLE_TEMPLATES[id].name}（{ARTICLE_TEMPLATES[id].tagline}）</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="dsh-wx-field">
                  <label htmlFor="wx-new-skin">默认贴图卡片皮肤（3:4 · 1080×1440）</label>
                  <select id="wx-new-skin" value={skinId} onChange={e => setSkinId(e.target.value as TietuSkinId)}>
                    {TIETU_SKINS.map(s => (
                      <option key={s.id} value={s.id}>{s.name} — {s.desc}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="dsh-wx-toggle">
                <span>AI 先出大纲/分镜供我确认（关闭则直接生成初稿）</span>
                <input type="checkbox" checked={confirmOutline} onChange={e => setConfirmOutline(e.target.checked)} />
              </div>
            </div>
            <div className="dsh-wx-modal-foot">
              <button type="button" className="dsh-wx-btn" onClick={() => setNewOpen(false)}>取消</button>
              <button type="submit" className="dsh-wx-btn primary" disabled={creating || !topic.trim()}>
                {creating ? '正在创建…' : '开始自动化创作 →'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  )
}
