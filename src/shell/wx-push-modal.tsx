/**
 * Redesigned Preflight Gate modal for pushing or updating WeChat Official Account drafts.
 * Focused strictly on the 4 core content fields: Title, Digest, Body, and Dual-Aspect Cover.
 * Author, original URL, comments, and declaration settings stay in the WeChat MP backend.
 */
import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react'
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js'
import { extractPlainTextFromHtml, workToWechatHtml } from '../shared/article.js'
import { validateTietu } from '../shared/tietu.js'
import { scanWxCompliance } from '../shared/wx-compliance.js'
import {
  generateArticleDigest,
  isStackedDualCover,
  WX_DIGEST_API_MAX,
  WX_DIGEST_EDITOR_MAX,
} from '../shared/wx-cover.js'
import { wxTypeOf, type Work } from '../shared/work.js'
import type { StudioApi } from './api.js'
import { describeWxAccountConnection } from './wx-settings-drawer.js'

export const WX_MP_ADMIN_URL = 'https://mp.weixin.qq.com/'

export interface WxPushModalProps {
  api: StudioApi
  work: Work
  open: boolean
  account: WxAccountSummary | undefined
  accountOutcome: AdapterOutcome | undefined
  onClose: () => void
  onUpdatedWork: (work: Work) => void
  onOpenSettings: () => void
  onRoster?: (result: AdapterOutcome) => void
  onQuickFixCompliance?: () => void
}

function formatPushError(outcome: AdapterOutcome): string {
  switch (outcome.reason) {
    case 'whitelist':
      return `当前 IP${outcome.detail ? `（${outcome.detail}）` : ''}未加入微信公众平台 IP 白名单，请先在公众号后台添加后重试。`
    case 'credentials':
      return 'AppID 或 AppSecret 校验失败，请在公众号设置中核对凭据。'
    case 'permission':
      return '当前公众号账号缺少草稿箱接口权限。'
    case 'network':
      return '暂未连上微信公众平台接口服务器，请检查网络后重试。'
    case 'cover':
      return '缺少有效封面图，请先生成或上传一张封面图。'
    case 'title-long':
      return '文章标题超出微信 64 字上限，请精简后再推送。'
    case 'digest-long':
      return '文章摘要超出微信限制，请精简后再推送。'
    default:
      return outcome.detail ? `${outcome.reason ?? outcome.status}（${outcome.detail}）` : (outcome.reason ?? outcome.status)
  }
}

export function WxPushModal({
  api,
  work,
  open,
  account,
  accountOutcome,
  onClose,
  onUpdatedWork,
  onOpenSettings,
  onRoster,
  onQuickFixCompliance,
}: WxPushModalProps): ReactNode {
  const isTietu = wxTypeOf(work) === 'tietu'
  const hasExistingDraft = Boolean(work.receipt?.draftId)
  const [title, setTitle] = useState(isTietu ? (work.tietu?.shortTitle ?? work.title) : work.title)
  const [digest, setDigest] = useState(work.articleDigest ?? '')
  const [coverPayload, setCoverPayload] = useState<{ filename: string; mime: string; base64: string } | undefined>(undefined)
  const [generatingCover, setGeneratingCover] = useState(false)
  const [pushing, setPushing] = useState(false)
  const [rechecking, setRechecking] = useState(false)
  const [copiedIp, setCopiedIp] = useState(false)
  const [result, setResult] = useState<AdapterOutcome | undefined>(undefined)

  useEffect(() => {
    if (!open) return
    const html = isTietu ? '' : workToWechatHtml(work, work.articleThemeId)
    const initialDigest = work.articleDigest && work.articleDigest.trim().length > 0
      ? work.articleDigest
      : (isTietu ? '' : generateArticleDigest(work.title, html))
    setTitle(isTietu ? (work.tietu?.shortTitle ?? work.title) : work.title)
    setDigest(initialDigest)
    setCoverPayload(undefined)
    setResult(undefined)
  }, [open, work.id, work.title, work.articleHtml, work.articleThemeId, work.articleDigest, work.tietu?.shortTitle, isTietu])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !pushing) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, pushing, onClose])

  if (!open) return null

  const articleHtml = isTietu ? '' : workToWechatHtml(work, work.articleThemeId)
  const plainBody = isTietu ? (work.tietu?.description ?? '') : extractPlainTextFromHtml(articleHtml)
  const bodyChars = [...plainBody].length
  const bodyExcerpt = plainBody.replaceAll(/\s+/g, ' ').trim()
  const autoDigest = isTietu ? '' : generateArticleDigest(title, articleHtml)
  const titleChars = [...title.trim()].length
  const digestChars = [...digest].length

  const compliance = isTietu
    ? scanWxCompliance({
      mode: 'tietu',
      title,
      plainText: work.tietu?.description ?? '',
      ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
    })
    : scanWxCompliance({
      mode: 'article',
      title,
      html: articleHtml,
      ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
    })

  const tietuCheck = isTietu && work.tietu ? validateTietu(work.tietu) : undefined
  const isV2Article = !isTietu && typeof work.articleHtml === 'string'
  const hasStoredCover = coverPayload !== undefined || Boolean(work.coverCrop?.assetPath || work.coverCrop?.dataUrl)
  const coverPreviewUrl = coverPayload
    ? `data:${coverPayload.mime};base64,${coverPayload.base64}`
    : work.coverCrop?.dataUrl
  const stackedCover = !coverPayload && isStackedDualCover(work.coverCrop)
  const coverReady = isTietu || hasStoredCover || isV2Article
  const conn = describeWxAccountConnection(account, accountOutcome)
  const accountReady = Boolean(account && conn.connected)
  const strictBlock = (accountOutcome?.strictCompliance ?? true) && compliance.errorCount > 0
  const hasBody = isTietu ? tietuCheck?.ok === true : articleHtml.trim().length > 0
  const hasTitle = titleChars > 0
  const canPush = accountReady && coverReady && !strictBlock && hasBody && (isTietu || hasTitle)

  async function recheckAccount(): Promise<void> {
    if (rechecking) return
    setRechecking(true)
    try {
      const payload = account?.id ? JSON.stringify({ accountId: account.id }) : ''
      const res = await api.callAdapter('wx', 'loginStatus', payload)
      onRoster?.(res)
    } finally {
      setRechecking(false)
    }
  }

  async function handleGenerateCover(): Promise<void> {
    if (!api.generateWxCover || generatingCover) return
    setGeneratingCover(true)
    try {
      const updated = await api.generateWxCover(work.id, digest.trim().slice(0, 36))
      setCoverPayload(undefined)
      onUpdatedWork(updated)
    } finally {
      setGeneratingCover(false)
    }
  }

  function onCoverFile(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] ?? '' : ''
      if (!base64) return
      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
      setCoverPayload({ filename: file.name, mime, base64 })
      if (api.saveWxCover) {
        void api.saveWxCover(work.id, file.name, mime, base64).then(updated => {
          setCoverPayload(undefined)
          onUpdatedWork(updated)
        }).catch(() => undefined)
      }
    }
    reader.readAsDataURL(file)
  }

  async function executePush(forceNew = false): Promise<void> {
    if (pushing) return
    setPushing(true)
    setResult(undefined)
    try {
      const finalTitle = title.trim()
      const finalDigest = digest.trim().length > 0 ? digest.trim() : autoDigest
      if (!isTietu && api.saveWxArticle && (finalTitle !== work.title || finalDigest !== (work.articleDigest ?? ''))) {
        const synced = await api.saveWxArticle(work.id, {
          title: finalTitle,
          articleDigest: finalDigest,
        })
        onUpdatedWork(synced)
      }
      const payload = {
        workId: work.id,
        accountId: account?.id,
        updateExisting: hasExistingDraft && !forceNew,
        forceNew,
        ...(isTietu ? {} : {
          digest: finalDigest,
          ...(work.coverCrop?.ratio235 ? { picCrop235_1: work.coverCrop.ratio235 } : {}),
          ...(work.coverCrop?.ratio11 ? { picCrop1_1: work.coverCrop.ratio11 } : {}),
          ...(coverPayload ? { cover: coverPayload } : {}),
        }),
      }
      const outcome = await api.callAdapter('wx', 'deliver', JSON.stringify(payload))
      setResult(outcome)
      if (outcome.work) onUpdatedWork(outcome.work)
    } finally {
      setPushing(false)
    }
  }

  return (
    <div
      className="dsh-wx-modal-backdrop"
      data-wx-push-modal="open"
      onClick={e => { if (e.target === e.currentTarget && !pushing) onClose() }}
    >
      <div className="dsh-wx-modal dsh-wx-push-modal" role="dialog" aria-modal="true" aria-label="推送到公众号草稿箱">
        {/* Clean Editorial Header */}
        <div className="dsh-wx-push-head">
          <div className="dsh-wx-push-head-left">
            <h3 className="dsh-wx-push-title">
              {hasExistingDraft ? '更新公众号草稿箱' : '推送到公众号草稿箱'}
            </h3>
            <span className={`dsh-wx-push-acct-pill ${accountReady ? 'ok' : conn.tone}`}>
              <i aria-hidden="true" />
              <span>{account?.label ?? '未绑定账号'}</span>
              <em>{accountReady ? (hasExistingDraft ? '原地更新' : '已连通') : conn.shortBadge}</em>
            </span>
          </div>
          <button type="button" className="dsh-wx-push-close" aria-label="关闭" onClick={onClose}>✕</button>
        </div>

        <div className="dsh-wx-push-body">
          {/* Actionable Account Alert (only when account is not ready) */}
          {!accountReady ? (
            <div className={`dsh-wx-push-alert ${conn.tone === 'danger' ? 'danger' : 'warn'}`} data-wx-push-account-alert="">
              <div className="dsh-wx-push-alert-text">
                <strong>{conn.summary}</strong>
                {conn.state === 'whitelist' && conn.ip ? (
                  <div className="dsh-wx-ip-box" style={{ marginTop: 4 }}>
                    <span className="dsh-wx-ip-label">需加入白名单的 IP：</span>
                    <code className="dsh-wx-ip-code" data-wx-whitelist-ip="">{conn.ip}</code>
                    <button
                      type="button"
                      className="dsh-wx-push-inline-btn"
                      style={{ padding: '2px 8px', fontSize: 11 }}
                      onClick={() => {
                        void navigator.clipboard?.writeText(conn.ip!).then(() => {
                          setCopiedIp(true)
                          setTimeout(() => setCopiedIp(false), 2000)
                        }).catch(() => undefined)
                      }}
                    >
                      {copiedIp ? '已复制 ✓' : '复制 IP'}
                    </button>
                  </div>
                ) : null}
                {conn.state === 'whitelist' ? (
                  <span>
                    请登录微信公众平台 → 设置与开发 → 基本配置 → IP 白名单，添加{conn.ip ? `当前公网 IP（${conn.ip}）` : '本机公网 IP'}后，点击右侧「重新检测」即可推送。
                  </span>
                ) : conn.hint ? (
                  <span>{conn.hint}</span>
                ) : null}
              </div>
              <div className="dsh-wx-push-alert-actions">
                {conn.state === 'whitelist' || conn.state === 'permission' ? (
                  <>
                    <a
                      className="dsh-wx-push-inline-btn primary"
                      href={WX_MP_ADMIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-action="open-wx-mp-admin"
                    >
                      前往公众号设置 ↗
                    </a>
                    {onRoster ? (
                      <button
                        type="button"
                        className="dsh-wx-push-inline-btn"
                        data-action="push-recheck-account"
                        disabled={rechecking}
                        onClick={() => { void recheckAccount() }}
                      >
                        {rechecking ? '检测中…' : '重新检测'}
                      </button>
                    ) : null}
                  </>
                ) : conn.state === 'network' || conn.state === 'bound' || conn.state === 'platform' ? (
                  <>
                    {onRoster ? (
                      <button
                        type="button"
                        className="dsh-wx-push-inline-btn primary"
                        data-action="push-recheck-account"
                        disabled={rechecking}
                        onClick={() => { void recheckAccount() }}
                      >
                        {rechecking ? '检测中…' : '重新检测'}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="dsh-wx-push-inline-btn"
                      onClick={() => { onClose(); onOpenSettings() }}
                    >
                      账号设置
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="dsh-wx-push-inline-btn"
                    onClick={() => { onClose(); onOpenSettings() }}
                  >
                    {conn.bound ? '核对凭据' : '去绑定凭据'}
                  </button>
                )}
              </div>
            </div>
          ) : null}

          {!isTietu ? (
            /* Balanced 2-Column Article Push Summary: Title + Digest + Body | Cover */
            <div className="dsh-wx-push-grid">
              <div className="dsh-wx-push-col-main">
                {/* 1. Title */}
                <div className="dsh-wx-push-block">
                  <div className="dsh-wx-push-block-head">
                    <label htmlFor="wx-push-title">文章标题</label>
                    <span className={`dsh-wx-push-count ${titleChars === 0 || titleChars > 64 ? 'warn' : ''}`}>
                      {titleChars} / 64
                    </span>
                  </div>
                  <input
                    id="wx-push-title"
                    className="dsh-wx-push-input"
                    type="text"
                    maxLength={64}
                    placeholder="请输入文章标题（≤64 字）"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                  />
                </div>

                {/* 2. Digest */}
                <div className="dsh-wx-push-block">
                  <div className="dsh-wx-push-block-head">
                    <label htmlFor="wx-push-digest">文章摘要</label>
                    <div className="dsh-wx-push-head-tools">
                      <span className={`dsh-wx-push-count ${digestChars > WX_DIGEST_API_MAX ? 'warn' : ''}`}>
                        {digestChars} / {WX_DIGEST_EDITOR_MAX}
                      </span>
                      <button
                        type="button"
                        className="dsh-wx-push-link-btn"
                        data-action="modal-generate-digest"
                        onClick={() => setDigest(autoDigest)}
                      >
                        重新生成
                      </button>
                    </div>
                  </div>
                  <textarea
                    id="wx-push-digest"
                    className="dsh-wx-push-textarea"
                    rows={3}
                    value={digest}
                    maxLength={WX_DIGEST_EDITOR_MAX}
                    placeholder={autoDigest || '自动根据正文提炼摘要…'}
                    onChange={e => setDigest([...e.target.value].slice(0, WX_DIGEST_EDITOR_MAX).join(''))}
                  />
                  {digestChars > WX_DIGEST_API_MAX ? (
                    <div className="dsh-wx-push-subhint warn">
                      微信草稿箱接口限制摘要 ≤ {WX_DIGEST_API_MAX} 字，推送时将自动精简。
                    </div>
                  ) : null}
                </div>

                {/* 3. Body & Compliance Summary */}
                <div className="dsh-wx-push-body-card">
                  <div className="dsh-wx-push-body-card-head">
                    <div className="dsh-wx-push-body-meta">
                      <strong>文章正文</strong>
                      <span>{bodyChars > 0 ? `${bodyChars} 字` : '内容为空'}</span>
                    </div>
                    {compliance.errorCount > 0 ? (
                      <div className="dsh-wx-push-head-tools">
                        <span className="dsh-wx-push-badge danger">{compliance.errorCount} 处极限词</span>
                        {onQuickFixCompliance ? (
                          <button type="button" className="dsh-wx-push-fix-btn" onClick={onQuickFixCompliance}>
                            一键修复
                          </button>
                        ) : null}
                      </div>
                    ) : (
                      <span className={`dsh-wx-push-badge ${bodyChars > 0 ? 'ok' : 'warn'}`}>
                        {bodyChars > 0 ? '✓ 合规通过' : '请先填写正文'}
                      </span>
                    )}
                  </div>
                  <p className="dsh-wx-push-body-excerpt">
                    {bodyExcerpt || '正文内容为空，请返回画布生成或输入文章后再推送。'}
                  </p>
                </div>
              </div>

              {/* 4. Dual-Aspect Cover Preview */}
              <div className="dsh-wx-push-col-cover">
                <div className="dsh-wx-push-cover-card">
                  <div className="dsh-wx-push-block-head">
                    <span className="dsh-wx-push-label">封面图</span>
                    <div className="dsh-wx-push-head-tools">
                      {api.generateWxCover ? (
                        <button
                          type="button"
                          className="dsh-wx-push-link-btn"
                          data-action="modal-generate-cover"
                          disabled={generatingCover || (!hasTitle && bodyChars === 0)}
                          onClick={() => { void handleGenerateCover() }}
                        >
                          {generatingCover ? '生成中…' : hasStoredCover ? '重新生成' : '生成封面'}
                        </button>
                      ) : null}
                      <label className="dsh-wx-push-link-btn">
                        {hasStoredCover ? '更换' : '上传'}
                        <input type="file" accept="image/jpeg,image/png" style={{ display: 'none' }} onChange={onCoverFile} />
                      </label>
                    </div>
                  </div>

                  {coverPreviewUrl ? (
                    <div
                      className="dsh-wx-push-cover-stack"
                      data-wx-cover-dual-preview=""
                      data-stacked-cover={stackedCover ? 'true' : 'false'}
                    >
                      <div className="dsh-wx-push-preview-item">
                        <div className="dsh-wx-push-thumb wide">
                          <img src={coverPreviewUrl} alt="横图封面预览 2.35:1" />
                        </div>
                        <span className="dsh-wx-push-caption">2.35:1 · 消息列表 / 看一看 / 主页</span>
                      </div>

                      <div className="dsh-wx-push-forward-card">
                        <div className="dsh-wx-push-forward-info">
                          <strong className="dsh-wx-push-forward-title">
                            {title.trim() || '公众号文章标题'}
                          </strong>
                          <span className="dsh-wx-push-caption">1:1 · 转发卡片</span>
                        </div>
                        <div className="dsh-wx-push-thumb square">
                          <img src={coverPreviewUrl} alt="方图封面预览 1:1" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="dsh-wx-push-cover-empty">
                      <strong>尚未生成封面图</strong>
                      <span>点击上方「生成封面」可立即预览，推送时也会自动生成上 2.35:1 + 下 1:1 双图拼接封面。</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Clean Tietu Push Summary */
            <div className="dsh-wx-push-tietu">
              <div className="dsh-wx-push-body-card">
                <div className="dsh-wx-push-body-card-head">
                  <div className="dsh-wx-push-body-meta">
                    <strong>贴图标题与配文</strong>
                    <span>{tietuCheck?.titleChars ?? 0}/20 字 · {tietuCheck?.cardCount ?? 0} 张图片</span>
                  </div>
                  <span className={`dsh-wx-push-badge ${tietuCheck?.ok && compliance.errorCount === 0 ? 'ok' : 'danger'}`}>
                    {compliance.errorCount > 0
                      ? `${compliance.errorCount} 处极限词`
                      : tietuCheck?.ok
                        ? '✓ 校验通过'
                        : '待完善'}
                  </span>
                </div>
                <p className="dsh-wx-push-tietu-title">{title.trim() || '未填写贴图标题'}</p>
                <p className="dsh-wx-push-body-excerpt">
                  {bodyExcerpt || '暂无配文说明'}
                </p>
              </div>
            </div>
          )}

          {/* Push Result Feedback */}
          {result ? (
            result.status === 'ready' ? (
              <div className="dsh-wx-push-result ok" data-wx-push-result="ok">
                <span>
                  ✓ {hasExistingDraft ? '已原地更新微信草稿箱' : '已成功推送至微信草稿箱'}
                  {result.work?.receipt?.draftId ? (
                    <> · 草稿 ID: <code>{result.work.receipt.draftId}</code></>
                  ) : null}
                </span>
              </div>
            ) : result.reason === 'draft-missing' ? (
              <div className="dsh-wx-push-result warn" data-wx-push-result="draft-missing">
                <span>原草稿在微信公众平台后台可能已被删除，无法原地更新。</span>
                <button type="button" className="dsh-wx-btn primary" disabled={pushing} onClick={() => { void executePush(true) }}>
                  重新创建草稿
                </button>
              </div>
            ) : (
              <div className="dsh-wx-push-result danger" data-wx-push-result="error">
                <span>推送失败：{formatPushError(result)}</span>
              </div>
            )
          ) : null}
        </div>

        {/* Calm Footer */}
        <div className="dsh-wx-modal-foot dsh-wx-push-foot">
          <span className="dsh-wx-push-foot-note">
            作者、原文链接、留言与原创声明等设置，请推送后在公众号草稿箱后台调整
          </span>
          <div className="dsh-wx-push-foot-actions">
            <button type="button" className="dsh-wx-btn" onClick={onClose}>取消</button>
            <button
              type="button"
              className="dsh-wx-btn push"
              data-action="confirm-wx-push"
              disabled={pushing || !canPush}
              onClick={() => { void executePush(false) }}
            >
              {pushing ? '正在推送…' : hasExistingDraft ? '确认更新草稿' : '确认推送到草稿箱'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
