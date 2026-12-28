/**
 * Unified Preflight Gate modal for pushing or updating WeChat Official Account drafts.
 * - First push -> `POST /cgi-bin/draft/add`
 * - Subsequent pushes -> `POST /cgi-bin/draft/update` (in-place update)
 * - Deleted remote draft (`draft-missing`) -> offers one-click recreate via `draft/add` (`forceNew: true`)
 */
import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react'
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js'
import { extractDigestFromHtml, workToWechatHtml } from '../shared/article.js'
import { validateTietu } from '../shared/tietu.js'
import { scanWxCompliance } from '../shared/wx-compliance.js'
import { wxTypeOf, type Work } from '../shared/work.js'
import type { StudioApi } from './api.js'

export interface WxPushModalProps {
  api: StudioApi
  work: Work
  open: boolean
  account: WxAccountSummary | undefined
  accountOutcome: AdapterOutcome | undefined
  onClose: () => void
  onUpdatedWork: (work: Work) => void
  onOpenSettings: () => void
  onQuickFixCompliance?: () => void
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
  onQuickFixCompliance,
}: WxPushModalProps): ReactNode {
  const isTietu = wxTypeOf(work) === 'tietu'
  const hasExistingDraft = Boolean(work.receipt?.draftId)
  const [author, setAuthor] = useState(accountOutcome?.draftAuthor ?? '')
  const [digest, setDigest] = useState(work.articleDigest ?? '')
  const [sourceUrl, setSourceUrl] = useState(accountOutcome?.draftSourceUrl ?? '')
  const [openComment, setOpenComment] = useState(
    isTietu ? (work.tietu?.settings?.openComment ?? accountOutcome?.openComment ?? true) : (accountOutcome?.openComment ?? true),
  )
  const [fansOnlyComment, setFansOnlyComment] = useState(
    isTietu ? (work.tietu?.settings?.fansOnlyComment ?? accountOutcome?.fansOnlyComment ?? false) : (accountOutcome?.fansOnlyComment ?? false),
  )
  const [coverPayload, setCoverPayload] = useState<{ filename: string; mime: string; base64: string } | undefined>(undefined)
  const [pushing, setPushing] = useState(false)
  const [result, setResult] = useState<AdapterOutcome | undefined>(undefined)

  useEffect(() => {
    if (!open) return
    setAuthor(accountOutcome?.draftAuthor ?? '')
    setDigest(work.articleDigest ?? '')
    setSourceUrl(accountOutcome?.draftSourceUrl ?? '')
    setOpenComment(
      isTietu
        ? (work.tietu?.settings?.openComment ?? accountOutcome?.openComment ?? true)
        : (accountOutcome?.openComment ?? true),
    )
    setFansOnlyComment(
      isTietu
        ? (work.tietu?.settings?.fansOnlyComment ?? accountOutcome?.fansOnlyComment ?? false)
        : (accountOutcome?.fansOnlyComment ?? false),
    )
    setCoverPayload(undefined)
    setResult(undefined)
  }, [open, work.id, work.articleDigest, work.tietu?.settings?.openComment, work.tietu?.settings?.fansOnlyComment, account?.id, accountOutcome, isTietu])

  if (!open) return null

  const articleHtml = isTietu ? '' : workToWechatHtml(work, work.articleThemeId)
  const compliance = isTietu
    ? scanWxCompliance({
      mode: 'tietu',
      title: work.tietu?.shortTitle ?? work.title,
      plainText: work.tietu?.description ?? '',
      ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
    })
    : scanWxCompliance({
      mode: 'article',
      title: work.title,
      html: articleHtml,
      ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
    })

  const tietuCheck = isTietu && work.tietu ? validateTietu(work.tietu) : undefined
  const coverReady = isTietu || coverPayload !== undefined || Boolean(work.coverCrop?.assetPath || work.coverCrop?.dataUrl)
  const accountReady = Boolean(account && accountOutcome?.loggedIn)
  const strictBlock = (accountOutcome?.strictCompliance ?? true) && compliance.errorCount > 0
  const canPush = accountReady && coverReady && !strictBlock && (isTietu ? tietuCheck?.ok === true : articleHtml.trim().length > 0)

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
        void api.saveWxCover(work.id, file.name, mime, base64).then(onUpdatedWork).catch(() => undefined)
      }
    }
    reader.readAsDataURL(file)
  }

  async function executePush(forceNew = false): Promise<void> {
    if (pushing) return
    setPushing(true)
    setResult(undefined)
    try {
      const payload = {
        workId: work.id,
        accountId: account?.id,
        updateExisting: hasExistingDraft && !forceNew,
        forceNew,
        openComment,
        fansOnlyComment: openComment && fansOnlyComment,
        ...(isTietu ? {} : {
          author,
          digest: digest.trim().length > 0 ? digest.trim() : extractDigestFromHtml(articleHtml),
          contentSourceUrl: sourceUrl,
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

  const endpointLabel = hasExistingDraft
    ? `draft/update · article_type: "${isTietu ? 'newspic' : 'news'}"`
    : `draft/add · article_type: "${isTietu ? 'newspic' : 'news'}"`

  return (
    <div
      className="dsh-wx-modal-backdrop"
      data-wx-push-modal="open"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="dsh-wx-modal" role="dialog" aria-label="推送到公众号草稿箱">
        <div className="dsh-wx-modal-head">
          <span>{hasExistingDraft ? '🚀 更新公众号草稿箱' : '🚀 推送到公众号草稿箱'}</span>
          <button type="button" className="dsh-wx-btn" onClick={onClose}>✕</button>
        </div>

        <div className="dsh-wx-modal-body">
          <p style={{ margin: '0 0 12px', fontSize: 12.5, color: '#586d68' }}>
            目标账号：<strong style={{ color: '#1b302d' }}>{account?.label ?? '未绑定'}</strong> · 接口：<code>{endpointLabel}</code>
          </p>

          {/* 1. Account check */}
          <div className={`dsh-wx-check-row ${accountReady ? '' : 'warn'}`}>
            <span>1. 公众号凭据与草稿箱连通性</span>
            {accountReady ? (
              <span className="dsh-wx-tag ok">{hasExistingDraft ? '✓ 原地更新' : '✓ 已连通'}</span>
            ) : (
              <button type="button" className="dsh-wx-btn" onClick={() => { onClose(); onOpenSettings() }}>
                去绑定凭据
              </button>
            )}
          </div>

          {/* 2. Compliance check */}
          <div className={`dsh-wx-check-row ${compliance.errorCount > 0 ? 'danger' : compliance.warnCount > 0 ? 'warn' : ''}`}>
            <span>
              2. 广告法极限词与内容规范体检
              {compliance.errorCount > 0 ? `（${compliance.errorCount} 处严禁词）` : compliance.warnCount > 0 ? `（${compliance.warnCount} 条建议）` : ''}
            </span>
            {compliance.errorCount > 0 && onQuickFixCompliance ? (
              <button type="button" className="dsh-wx-btn danger" onClick={onQuickFixCompliance}>一键客观化替换</button>
            ) : (
              <span className={`dsh-wx-tag ${compliance.errorCount > 0 ? 'danger' : 'ok'}`}>
                {compliance.errorCount > 0 ? '✕ 需修正' : '✓ 通过'}
              </span>
            )}
          </div>

          {/* 3. Media / Cover check */}
          {isTietu ? (
            <div className={`dsh-wx-check-row ${tietuCheck?.ok ? '' : 'danger'}`}>
              <span>3. 贴图标题与图片序列（{tietuCheck?.titleChars ?? 0}/20 字 · {tietuCheck?.cardCount ?? 0}/20 张）</span>
              <span className={`dsh-wx-tag ${tietuCheck?.ok ? 'ok' : 'danger'}`}>
                {tietuCheck?.ok ? '✓ 哈希去重就绪' : `✕ ${tietuCheck?.errors.join(', ')}`}
              </span>
            </div>
          ) : (
            <div className={`dsh-wx-check-row ${coverReady ? '' : 'warn'}`}>
              <span>3. 文章封面图（JPG/PNG ≤2MB）</span>
              {coverReady ? (
                <span className="dsh-wx-tag ok">✓ 已就绪</span>
              ) : (
                <label className="dsh-wx-btn" style={{ margin: 0 }}>
                  选择封面图
                  <input type="file" accept="image/jpeg,image/png" style={{ display: 'none' }} onChange={onCoverFile} />
                </label>
              )}
            </div>
          )}

          {/* Optional Article Overrides */}
          {!isTietu ? (
            <div style={{ marginTop: 10 }}>
              <div className="dsh-wx-field">
                <label htmlFor="wx-push-author">作者（≤16 字）</label>
                <input id="wx-push-author" type="text" value={author} maxLength={16} onChange={e => setAuthor(e.target.value)} />
              </div>
              <div className="dsh-wx-field">
                <label htmlFor="wx-push-digest">文章摘要（≤120 字，留空自动提取导语）</label>
                <input id="wx-push-digest" type="text" value={digest} maxLength={120} placeholder={extractDigestFromHtml(articleHtml)} onChange={e => setDigest(e.target.value)} />
              </div>
              <div className="dsh-wx-field">
                <label htmlFor="wx-push-url">原文链接（可选）</label>
                <input id="wx-push-url" type="text" value={sourceUrl} placeholder="https://..." onChange={e => setSourceUrl(e.target.value)} />
              </div>
            </div>
          ) : null}

          <div className="dsh-wx-toggle">
            <span>开启留言</span>
            <input type="checkbox" checked={openComment} onChange={e => setOpenComment(e.target.checked)} />
          </div>
          <div className="dsh-wx-toggle">
            <span>仅关注粉丝可留言</span>
            <input type="checkbox" disabled={!openComment} checked={openComment && fansOnlyComment} onChange={e => setFansOnlyComment(e.target.checked)} />
          </div>

          {result ? (
            result.status === 'ready' ? (
              <div className="dsh-wx-check-row" data-wx-push-result="ok" style={{ marginTop: 12, background: '#e7f8ef', borderColor: '#a9e5c5' }}>
                <span>
                  ✓ {hasExistingDraft ? '已原地更新微信草稿箱（draft/update）' : '已成功推送至微信草稿箱（draft/add）'} · Media ID: <code>{result.work?.receipt?.draftId}</code>
                </span>
              </div>
            ) : result.reason === 'draft-missing' ? (
              <div className="dsh-wx-check-row warn" data-wx-push-result="draft-missing" style={{ marginTop: 12 }}>
                <span>原草稿在微信公众平台后台可能已被删除，无法原地更新。</span>
                <button type="button" className="dsh-wx-btn primary" disabled={pushing} onClick={() => { void executePush(true) }}>
                  重新创建草稿
                </button>
              </div>
            ) : (
              <div className="dsh-wx-check-row danger" data-wx-push-result="error" style={{ marginTop: 12 }}>
                <span>推送失败：{result.reason ?? result.status}{result.detail ? `（${result.detail}）` : ''}</span>
              </div>
            )
          ) : null}
        </div>

        <div className="dsh-wx-modal-foot">
          <button type="button" className="dsh-wx-btn" onClick={onClose}>关闭</button>
          <button
            type="button"
            className="dsh-wx-btn push"
            data-action="confirm-wx-push"
            disabled={pushing || !canPush}
            onClick={() => { void executePush(false) }}
          >
            {pushing ? '正在同步到微信草稿箱…' : hasExistingDraft ? '确认更新原草稿' : '确认推送到草稿箱'}
          </button>
        </div>
      </div>
    </div>
  )
}
