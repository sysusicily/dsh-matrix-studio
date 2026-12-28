/**
 * In-workspace right-hand slide-over Settings Drawer for WeChat Official Accounts.
 * Replaces the legacy outer `配置` and `来源` sidebar pages with 4 focused tabs:
 * 1. 账号与凭据  2. 草稿与排版默认  3. 写作与合规规则  4. 素材源状态
 */
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import type { AdapterOutcome, WxAccountSummary } from '../shared/adapter.js'
import { ARTICLE_TEMPLATE_IDS, ARTICLE_TEMPLATES } from '../shared/article.js'
import { TIETU_SKINS } from '../shared/tietu.js'
import type { StyleCertificate } from '../shared/style-certificate.js'
import type { ToolStatusReport } from '../shared/tool-status.js'
import type { StudioApi } from './api.js'
import type { StudioKey } from './locales.js'
import { SourcesPage } from './sources.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string
export type WxSettingsTab = 'accounts' | 'defaults' | 'guard' | 'sources'

export interface WxSettingsDrawerProps {
  t: Translate
  api: StudioApi
  open: boolean
  initialTab?: WxSettingsTab
  account: WxAccountSummary | undefined
  accounts: readonly WxAccountSummary[] | undefined
  accountOutcome: AdapterOutcome | undefined
  toolCache: ToolStatusReport | undefined
  onClose: () => void
  onRoster: (result: AdapterOutcome) => void
  onSelectAccount: (id: string) => void
}

export function WxSettingsDrawer({
  t,
  api,
  open,
  initialTab = 'accounts',
  account,
  accounts,
  accountOutcome,
  toolCache,
  onClose,
  onRoster,
  onSelectAccount,
}: WxSettingsDrawerProps): ReactNode {
  const [tab, setTab] = useState<WxSettingsTab>(initialTab)
  const [adding, setAdding] = useState(false)
  const [label, setLabel] = useState(account?.label ?? '')
  const [appId, setAppId] = useState('')
  const [appSecret, setAppSecret] = useState('')
  const [author, setAuthor] = useState(accountOutcome?.draftAuthor ?? '')
  const [sourceUrl, setSourceUrl] = useState(accountOutcome?.draftSourceUrl ?? '')
  const [openComment, setOpenComment] = useState(accountOutcome?.openComment ?? true)
  const [fansOnlyComment, setFansOnlyComment] = useState(accountOutcome?.fansOnlyComment ?? false)
  const [defaultArticleTheme, setDefaultArticleTheme] = useState(accountOutcome?.defaultArticleTheme ?? 'editorial-sage')
  const [defaultTietuSkin, setDefaultTietuSkin] = useState(accountOutcome?.defaultTietuSkin ?? 'sage')
  const [strictCompliance, setStrictCompliance] = useState(accountOutcome?.strictCompliance ?? true)
  const [customForbidden, setCustomForbidden] = useState((accountOutcome?.customForbiddenWords ?? []).join(', '))
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | undefined>(undefined)
  const [cert, setCert] = useState<StyleCertificate | undefined>(undefined)
  const [probingStyle, setProbingStyle] = useState(false)

  useEffect(() => {
    if (open) setTab(initialTab)
  }, [open, initialTab])

  useEffect(() => {
    setLabel(account?.label ?? '')
    setAppId('')
    setAppSecret('')
    setAuthor(accountOutcome?.draftAuthor ?? '')
    setSourceUrl(accountOutcome?.draftSourceUrl ?? '')
    setOpenComment(accountOutcome?.openComment ?? true)
    setFansOnlyComment(accountOutcome?.fansOnlyComment ?? false)
    setDefaultArticleTheme(accountOutcome?.defaultArticleTheme ?? 'editorial-sage')
    setDefaultTietuSkin(accountOutcome?.defaultTietuSkin ?? 'sage')
    setStrictCompliance(accountOutcome?.strictCompliance ?? true)
    setCustomForbidden((accountOutcome?.customForbiddenWords ?? []).join(', '))
  }, [account?.id, account?.label, accountOutcome])

  useEffect(() => {
    if (!open || !account?.id || !api.styleCertificate) return
    let cancel = false
    void api.styleCertificate(account.id).then(res => {
      if (!cancel) setCert(res)
    }).catch(() => undefined)
    return () => { cancel = true }
  }, [open, account?.id, api])

  if (!open) return null

  const activeName = account?.label ?? '未绑定账号'

  async function saveAccountCredentials(event: FormEvent): Promise<void> {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setNotice(undefined)
    try {
      const payload = adding || account === undefined
        ? { op: 'create', label, appId, appSecret }
        : {
          op: 'update',
          accountId: account.id,
          label,
          ...(appId.trim().length > 0 ? { appId: appId.trim() } : {}),
          ...(appSecret.trim().length > 0 ? { appSecret: appSecret.trim() } : {}),
        }
      const res = await api.callAdapter('wx', 'startLogin', JSON.stringify(payload))
      onRoster(res)
      if ((adding || account === undefined) && res.accountId) {
        onSelectAccount(res.accountId)
        setAdding(false)
      }
      setAppSecret('')
      setNotice(res.loggedIn ? '已保存并连通微信公众平台草稿箱' : `已保存（连通状态：${res.reason ?? res.status}）`)
    } finally {
      setBusy(false)
    }
  }

  async function saveSettings(): Promise<void> {
    if (busy || !account) return
    setBusy(true)
    setNotice(undefined)
    try {
      const res = await api.callAdapter('wx', 'startLogin', JSON.stringify({
        op: 'update',
        accountId: account.id,
        settings: {
          author,
          contentSourceUrl: sourceUrl,
          openComment,
          fansOnlyComment: openComment && fansOnlyComment,
          defaultArticleTheme,
          defaultTietuSkin,
          strictCompliance,
          customForbiddenWords: customForbidden,
        },
      }))
      onRoster(res)
      setNotice('设置已保存')
    } finally {
      setBusy(false)
    }
  }

  async function removeCurrentAccount(): Promise<void> {
    if (busy || !account) return
    setBusy(true)
    setNotice(undefined)
    try {
      const res = await api.callAdapter('wx', 'startLogin', JSON.stringify({
        op: 'remove',
        accountId: account.id,
      }))
      onRoster(res)
      if (res.reason === 'has-works') {
        setNotice('该账号下仍有作品，请先删除或转移作品后再移除账号')
      } else {
        setNotice('账号已移除')
      }
    } finally {
      setBusy(false)
    }
  }

  async function runVerifyStyle(): Promise<void> {
    if (!account?.id || !api.verifyStyle || probingStyle) return
    setProbingStyle(true)
    setNotice(undefined)
    try {
      const res = await api.verifyStyle(account.id)
      if (res.certificate) setCert(res.certificate)
      setNotice(res.ok ? '已完成微信样式探测并更新证书' : `样式探测未完成（${res.reason ?? 'unknown'}）`)
    } finally {
      setProbingStyle(false)
    }
  }

  return (
    <div
      className="dsh-wx-backdrop"
      data-wx-settings-drawer="open"
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <aside className="dsh-wx-drawer" role="dialog" aria-label="公众号设置">
        <div className="dsh-wx-drawer-head">
          <span>⚙️ 公众号设置（{activeName}）</span>
          <button type="button" className="dsh-wx-btn" data-action="close-wx-settings" onClick={onClose}>✕</button>
        </div>

        <div className="dsh-wx-drawer-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'accounts'} onClick={() => setTab('accounts')}>账号与凭据</button>
          <button type="button" role="tab" aria-selected={tab === 'defaults'} onClick={() => setTab('defaults')}>草稿与排版默认</button>
          <button type="button" role="tab" aria-selected={tab === 'guard'} onClick={() => setTab('guard')}>写作与合规规则</button>
          <button type="button" role="tab" aria-selected={tab === 'sources'} onClick={() => setTab('sources')}>素材源状态</button>
        </div>

        <div className="dsh-wx-drawer-body">
          {notice ? (
            <div className="dsh-wx-check-row" data-wx-settings-notice="">
              <span>{notice}</span>
            </div>
          ) : null}

          {tab === 'accounts' ? (
            <form onSubmit={e => { void saveAccountCredentials(e) }}>
              <div className={`dsh-wx-check-row ${accountOutcome?.loggedIn ? '' : 'warn'}`}>
                <span>
                  {accountOutcome?.loggedIn
                    ? `✓ 当前账号已连通（${account?.appIdMask ?? ''}）`
                    : '未绑定或暂未连通：本地创作不受影响，推草稿箱前在此绑定即可'}
                </span>
              </div>

              {accounts && accounts.length > 0 && !adding ? (
                <div className="dsh-wx-field">
                  <label>已添加公众号（点击切换）</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {accounts.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        className={`dsh-wx-theme-btn`}
                        aria-pressed={item.id === account?.id}
                        onClick={() => onSelectAccount(item.id)}
                      >
                        {item.label} ({item.workCount})
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="dsh-wx-field">
                <label htmlFor="wx-set-label">账号显示名称</label>
                <input id="wx-set-label" type="text" value={label} placeholder="例如：矩阵效率志" onChange={e => setLabel(e.target.value)} />
              </div>
              <div className="dsh-wx-field">
                <label htmlFor="wx-set-appid">公众号 AppID {account?.appIdMask && !adding ? `（当前 ${account.appIdMask}）` : ''}</label>
                <input id="wx-set-appid" type="text" value={appId} placeholder="wx..." onChange={e => setAppId(e.target.value)} />
              </div>
              <div className="dsh-wx-field">
                <label htmlFor="wx-set-secret">公众号 AppSecret（仅存本机加密文件，留空保持不变）</label>
                <input id="wx-set-secret" type="password" value={appSecret} placeholder="••••••••••••••••" onChange={e => setAppSecret(e.target.value)} />
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button type="submit" className="dsh-wx-btn primary" disabled={busy}>
                  {adding || account === undefined ? '添加并测试连通' : '保存并测试连通'}
                </button>
                {!adding && account !== undefined ? (
                  <button
                    type="button"
                    className="dsh-wx-btn"
                    onClick={() => { setAdding(true); setLabel(''); setAppId(''); setAppSecret('') }}
                  >
                    ＋ 新增账号
                  </button>
                ) : null}
                {adding ? (
                  <button type="button" className="dsh-wx-btn" onClick={() => setAdding(false)}>取消新增</button>
                ) : null}
                {!adding && account !== undefined ? (
                  <button type="button" className="dsh-wx-btn danger" disabled={busy} onClick={() => { void removeCurrentAccount() }}>
                    移除账号
                  </button>
                ) : null}
              </div>
            </form>
          ) : null}

          {tab === 'defaults' ? (
            <div>
              <div className="dsh-wx-field">
                <label htmlFor="wx-def-author">默认作者（≤16 字）</label>
                <input id="wx-def-author" type="text" value={author} maxLength={16} onChange={e => setAuthor(e.target.value)} />
              </div>
              <div className="dsh-wx-field">
                <label htmlFor="wx-def-url">默认原文链接（可选，http/https）</label>
                <input id="wx-def-url" type="text" value={sourceUrl} placeholder="https://..." onChange={e => setSourceUrl(e.target.value)} />
              </div>
              <div className="dsh-wx-field">
                <label htmlFor="wx-def-art-tpl">文章默认手机排版模版</label>
                <select id="wx-def-art-tpl" value={defaultArticleTheme} onChange={e => setDefaultArticleTheme(e.target.value)}>
                  {ARTICLE_TEMPLATE_IDS.map(id => (
                    <option key={id} value={id}>{ARTICLE_TEMPLATES[id].name}（{ARTICLE_TEMPLATES[id].tagline}）</option>
                  ))}
                </select>
              </div>
              <div className="dsh-wx-field">
                <label htmlFor="wx-def-tietu-skin">贴图默认卡片皮肤（3:4 · 1080×1440）</label>
                <select id="wx-def-tietu-skin" value={defaultTietuSkin} onChange={e => setDefaultTietuSkin(e.target.value)}>
                  {TIETU_SKINS.map(skin => (
                    <option key={skin.id} value={skin.id}>{skin.name} — {skin.desc}</option>
                  ))}
                </select>
              </div>
              <div className="dsh-wx-toggle">
                <span>默认开启文章/贴图留言</span>
                <input type="checkbox" checked={openComment} onChange={e => setOpenComment(e.target.checked)} />
              </div>
              <div className="dsh-wx-toggle">
                <span>仅关注粉丝可留言</span>
                <input type="checkbox" disabled={!openComment} checked={openComment && fansOnlyComment} onChange={e => setFansOnlyComment(e.target.checked)} />
              </div>
              <div style={{ marginTop: 14 }}>
                <button type="button" className="dsh-wx-btn primary" disabled={busy || !account} onClick={() => { void saveSettings() }}>
                  保存默认设置
                </button>
              </div>
            </div>
          ) : null}

          {tab === 'guard' ? (
            <div>
              <div className="dsh-wx-toggle">
                <span>强制开启广告法极限词拦截（最/第一/顶级/100% 等）</span>
                <input type="checkbox" checked={strictCompliance} onChange={e => setStrictCompliance(e.target.checked)} />
              </div>
              <div className="dsh-wx-check-row" style={{ marginTop: 10 }}>
                <span>导语规范：开头 80–150 字说明解决什么问题</span>
                <span className="dsh-wx-tag ok">已内置</span>
              </div>
              <div className="dsh-wx-check-row">
                <span>手机段落规范：单段 40–110 字（超 150 字预警）</span>
                <span className="dsh-wx-tag ok">已内置</span>
              </div>
              <div className="dsh-wx-field" style={{ marginTop: 12 }}>
                <label htmlFor="wx-custom-forbidden">当前账号自定义禁用词（逗号或换行分隔）</label>
                <textarea
                  id="wx-custom-forbidden"
                  rows={3}
                  value={customForbidden}
                  placeholder="例如：内部代号, 敏感品牌名"
                  onChange={e => setCustomForbidden(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="dsh-wx-btn primary" disabled={busy || !account} onClick={() => { void saveSettings() }}>
                  保存合规规则
                </button>
                {api.verifyStyle && account ? (
                  <button type="button" className="dsh-wx-btn" disabled={probingStyle} onClick={() => { void runVerifyStyle() }}>
                    {probingStyle ? '正在探测样式…' : cert ? '重新探测微信样式兼容' : '执行微信样式探测'}
                  </button>
                ) : null}
              </div>
              {cert ? (
                <p style={{ fontSize: 12, color: '#586d68', marginTop: 10 }}>
                  最近样式探测：{cert.probedAt} · 外链支持：{cert.linksKept ? '支持' : '纯文本降级'}
                </p>
              ) : null}
            </div>
          ) : null}

          {tab === 'sources' ? (
            <SourcesPage t={t} api={api} cached={toolCache} />
          ) : null}
        </div>
      </aside>
    </div>
  )
}
