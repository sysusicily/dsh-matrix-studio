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
import { DEFAULT_WX_SKILL_STATE, type WxBuiltinSkillState } from '../shared/wx-skill.js'
import type { StudioApi } from './api.js'
import type { StudioKey } from './locales.js'
import { SourcesPage } from './sources.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string
export type WxSettingsTab = 'accounts' | 'defaults' | 'guard' | 'sources'

export interface WxAccountConnectionStatus {
  bound: boolean
  connected: boolean
  state: 'connected' | 'whitelist' | 'credentials' | 'permission' | 'network' | 'platform' | 'bound' | 'unbound'
  tone: 'ok' | 'warn' | 'danger'
  summary: string
  hint?: string
  shortBadge: string
  ip?: string
}

/** Human-readable Chinese status distinguishing bound-but-blocked (e.g. IP whitelist) from unbound. */
export function describeWxAccountConnection(
  account: WxAccountSummary | undefined,
  outcome: AdapterOutcome | undefined,
): WxAccountConnectionStatus {
  const mask = (account?.appIdMask || outcome?.appIdMask || '').trim()
  const bound = mask.length > 0
  if (outcome?.loggedIn === true) {
    return {
      bound: true,
      connected: true,
      state: 'connected',
      tone: 'ok',
      summary: `✓ 已绑定并连通微信公众平台草稿箱${mask ? `（${mask}）` : ''}`,
      shortBadge: '✓ 已连通',
    }
  }
  if (!bound) {
    return {
      bound: false,
      connected: false,
      state: 'unbound',
      tone: 'warn',
      summary: '尚未绑定 AppID / AppSecret',
      hint: '本地创作不受影响，推送草稿箱前在此填写并保存即可。',
      shortBadge: '未绑定凭据',
    }
  }
  const reason = outcome?.reason
  const detail = outcome?.detail?.trim() || undefined
  if (reason === 'whitelist') {
    const ip = detail
    return {
      bound: true,
      connected: false,
      state: 'whitelist',
      tone: 'warn',
      summary: `已绑定凭据（${mask}），但当前 IP 未加入公众号白名单`,
      hint: `请登录微信公众平台 → 设置与开发 → 基本配置 → IP白名单，添加${ip ? `当前公网 IP（${ip}）` : '本机公网 IP'}后，再点击下方「保存并测试连通」。本地创作不受影响。`,
      shortBadge: ip ? `已绑定 · 需加 IP 白名单 (${ip})` : '已绑定 · 需加 IP 白名单',
      ...(ip ? { ip } : {}),
    }
  }
  if (reason === 'credentials') {
    return {
      bound: true,
      connected: false,
      state: 'credentials',
      tone: 'danger',
      summary: `已保存凭据（${mask}），但 AppID 或 AppSecret 校验失败`,
      hint: '请核对微信公众平台「基本配置」中的 AppID 与 AppSecret 是否正确或已被重置。',
      shortBadge: '已绑定 · 凭据校验失败',
    }
  }
  if (reason === 'permission') {
    return {
      bound: true,
      connected: false,
      state: 'permission',
      tone: 'warn',
      summary: `已绑定凭据（${mask}），但当前公众号缺少草稿箱接口权限`,
      hint: '请确认公众号类型支持草稿箱 API，或在微信公众平台后台检查接口权限。',
      shortBadge: '已绑定 · 缺少接口权限',
    }
  }
  if (reason === 'network') {
    return {
      bound: true,
      connected: false,
      state: 'network',
      tone: 'warn',
      summary: `已绑定凭据（${mask}），暂未连上微信接口服务器`,
      hint: '请检查网络或代理设置后点击「保存并测试连通」重试；本地创作不受影响。',
      shortBadge: '已绑定 · 网络未连通',
    }
  }
  if (reason === 'platform') {
    return {
      bound: true,
      connected: false,
      state: 'platform',
      tone: 'warn',
      summary: `已绑定凭据（${mask}），微信接口返回异常${detail ? `：${detail}` : ''}`,
      hint: '请稍后点击「保存并测试连通」重试；本地创作不受影响。',
      shortBadge: '已绑定 · 接口返回异常',
    }
  }
  return {
    bound: true,
    connected: false,
    state: 'bound',
    tone: 'warn',
    summary: `已绑定凭据（${mask}），暂未完成连通校验`,
    hint: '可点击下方「保存并测试连通」验证草稿箱连通性；本地创作不受影响。',
    shortBadge: '已绑定 · 待测试连通',
  }
}

export interface WxSettingsDrawerProps {
  t: Translate
  api: StudioApi
  open: boolean
  initialTab?: WxSettingsTab
  account: WxAccountSummary | undefined
  accounts: readonly WxAccountSummary[] | undefined
  accountOutcome: AdapterOutcome | undefined
  toolCache: ToolStatusReport | undefined
  skillState?: WxBuiltinSkillState
  onToggleSkill?: (enabled: boolean) => void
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
  skillState = DEFAULT_WX_SKILL_STATE,
  onToggleSkill,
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
  const [copiedIp, setCopiedIp] = useState(false)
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
      if (res.loggedIn) {
        setNotice('✓ 凭据已保存并连通微信公众平台草稿箱')
      } else {
        setNotice('✓ 凭据已保存（暂未连通微信草稿箱，请按下方提示处理）')
      }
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

          {tab === 'accounts' ? (() => {
            const conn = describeWxAccountConnection(account, accountOutcome)
            return (
            <form onSubmit={e => { void saveAccountCredentials(e) }}>
              <div
                className={`dsh-wx-check-row ${conn.tone === 'ok' ? '' : conn.tone}`}
                data-wx-account-state={conn.state}
                style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}
              >
                <strong style={{ fontWeight: 620 }}>{conn.summary}</strong>
                {conn.state === 'whitelist' ? (
                  <div className="dsh-wx-ip-box" data-wx-whitelist-ip-box="">
                    <span className="dsh-wx-ip-label">需加入白名单的 IP：</span>
                    {conn.ip ? (
                      <>
                        <code className="dsh-wx-ip-code" data-wx-whitelist-ip="">{conn.ip}</code>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
                          <button
                            type="button"
                            className="dsh-wx-btn"
                            style={{ padding: '2px 9px', fontSize: 11.5, flex: 'none' }}
                            data-action="copy-whitelist-ip"
                            onClick={() => {
                              void navigator.clipboard?.writeText(conn.ip!).then(() => {
                                setCopiedIp(true)
                                setTimeout(() => setCopiedIp(false), 2000)
                              }).catch(() => undefined)
                            }}
                          >
                            {copiedIp ? '已复制 ✓' : '复制 IP'}
                          </button>
                          <a
                            className="dsh-wx-btn primary"
                            style={{ padding: '2px 9px', fontSize: 11.5, flex: 'none', textDecoration: 'none' }}
                            href="https://mp.weixin.qq.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            data-action="open-wx-mp-admin"
                          >
                            打开公众号后台 ↗
                          </a>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="dsh-wx-ip-missing">暂未获取到，请重启 dsh 服务后点击「保存并测试连通」</span>
                        <a
                          className="dsh-wx-btn primary"
                          style={{ padding: '2px 9px', fontSize: 11.5, flex: 'none', marginLeft: 'auto', textDecoration: 'none' }}
                          href="https://mp.weixin.qq.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          data-action="open-wx-mp-admin"
                        >
                          打开公众号后台 ↗
                        </a>
                      </>
                    )}
                  </div>
                ) : null}
                {conn.hint ? (
                  <span style={{ fontSize: 12, lineHeight: 1.55, opacity: 0.9 }}>{conn.hint}</span>
                ) : null}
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
            )
          })() : null}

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
              <div className="dsh-wx-check-row" style={{ marginBottom: 12, background: '#f2faf5', borderColor: '#c3e2d0', flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <strong style={{ fontSize: 13, color: '#11654f' }}>
                    🧩 内置技能：{skillState.name}（v{skillState.version}）
                  </strong>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, cursor: 'pointer', color: '#1b302d' }}>
                    <input
                      type="checkbox"
                      data-action="drawer-toggle-wx-skill"
                      checked={skillState.enabled}
                      onChange={e => onToggleSkill?.(e.target.checked)}
                    />
                    <span>{skillState.enabled ? '已启用' : '已关闭'}</span>
                  </label>
                </div>
                <p style={{ margin: 0, fontSize: 11.5, color: '#4c655e', lineHeight: 1.55 }}>
                  {skillState.description} 创作完成后默认直接同步到右侧视图。
                </p>
              </div>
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
            <SourcesPage t={t} api={api} cached={toolCache} onAfterGuide={onClose} />
          ) : null}
        </div>
      </aside>
    </div>
  )
}
