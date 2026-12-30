/**
 * The Sources page: what material tools this host can use.
 *
 * It belongs to the channel, not to one account, so switching the header
 * account leaves it unchanged. Install and authorize both go to the host's own
 * plugin page; this page only reports state and offers the way there.
 */
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { StudioApi } from './api.js'
import { anyCloudReady } from '../shared/tool-status.js'
import type { OfficeEngine, OfficeSettings, TencentRegion, WpsAuthView } from '../shared/office.js'
import { Glyph } from './glyphs.js'
import type { StudioKey } from './locales.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string

import type { SourceToolId, ToolState, ToolStatus, ToolStatusReport } from '../shared/tool-status.js'

type ToolId = SourceToolId

const TOOL_LABEL: Record<ToolId, StudioKey> = {
  office: 'toolOffice',
  feishu: 'toolFeishu',
  'tencent-docs': 'toolTencent',
  wps: 'toolWps',
}

const STATE_TONE: Record<ToolState, 'ok' | 'warn' | 'bad' | 'off'> = {
  ready: 'ok',
  'needs-auth': 'warn',
  'not-installed': 'bad',
  unavailable: 'off',
}

export interface SourcesPageProps {
  t: Translate
  api: StudioApi
  /** The cached report, when one was read before the page opened. */
  cached?: ToolStatusReport | undefined
  /** Called after jumping into the host's AI-guided setup chat (e.g. to close a drawer). */
  onAfterGuide?: () => void
}

/** Build a clear, actionable Agent prompt for installing or authorizing one material tool. */
export function buildToolGuidePrompt(tool: ToolStatus, zh = true): string {
  if (!zh) {
    switch (tool.id) {
      case 'feishu':
        return tool.state === 'needs-auth'
          ? 'Please guide me step by step to authorize `lark-cli` for Feishu Docs in deepseek-harness, then verify that Feishu Docs reading is ready.'
          : 'Please help me install and configure `lark-cli` (Feishu Docs tool) for Matrix Studio in deepseek-harness, guide me through sign-in, and verify it works.'
      case 'tencent-docs':
        return 'Please guide me step by step to install, enable, and authorize the Tencent Docs integration/MCP in deepseek-harness so Matrix Studio can read Tencent Docs directly, then verify the connection.'
      case 'wps':
        return tool.state === 'needs-auth'
          ? `Please guide me step by step to finish Kingsoft Docs authorization (\`kdocs-cli auth login\`, current reason: ${tool.reason ?? 'auth required'}) and verify \`kdocs-cli auth status\` reports authenticated.`
          : 'Please help me install and configure Kingsoft Docs support for Matrix Studio (`kdocs-cli` and sign-in via `kdocs-cli auth login`), then verify `kdocs-cli auth status` reports authenticated.'
      case 'office':
        return `Please help me fix local Office document parsing for Matrix Studio (current engine: ${tool.engine ?? 'host'}, state: ${tool.state}, reason: ${tool.reason ?? 'missing'}) and verify Word/Excel/PPT/PDF parsing works.`
    }
  }
  switch (tool.id) {
    case 'feishu':
      return tool.state === 'needs-auth'
        ? '请一步步引导我完成「飞书文档（lark-cli）」的账号授权登录，并在完成后检测确认矩阵工坊可以直接读取飞书文档。'
        : '请一步步引导我在当前 deepseek-harness 环境中安装并配置「飞书文档（lark-cli）」素材源工具，完成授权登录并验证状态可用。'
    case 'tencent-docs':
      return '请一步步引导我在当前 deepseek-harness 环境中安装、配置并授权「腾讯文档」素材源工具（如腾讯文档 MCP / 插件），完成后帮我验证矩阵工坊已可正常读取腾讯文档。'
    case 'wps':
      return tool.state === 'needs-auth'
        ? `请一步步引导我完成「金山文档（kdocs-cli）」的授权登录（执行 \`kdocs-cli auth login\` 或设置 Token），并用 \`kdocs-cli auth status\` 验证状态可用。`
        : '请一步步引导我在当前 deepseek-harness 环境中安装并配置「金山文档（kdocs-cli）」素材源工具，完成授权登录并用 `kdocs-cli auth status` 验证状态可用。'
    case 'office':
      return `请一步步引导我修复矩阵工坊的「本机 Office 文档解析」能力（当前解析方式：${tool.engine ?? 'host'}，状态：${tool.state}${tool.reason ? `，原因：${tool.reason}` : ''}），确保 Word/Excel/PPT/PDF 都能正常解析。`
  }
}

/** Build a combined Agent prompt when the user clicks "AI 一键引导配置" for all unready tools. */
export function buildAllToolsGuidePrompt(tools: readonly ToolStatus[], zh = true): string {
  const unready = tools.filter(item => item.state !== 'ready')
  if (unready.length === 1) return buildToolGuidePrompt(unready[0]!, zh)
  const names = unready.map(item => {
    if (!zh) return `${item.id} (${item.state})`
    const label = item.id === 'feishu' ? '飞书文档 (lark-cli)'
      : item.id === 'tencent-docs' ? '腾讯文档 (MCP/插件)'
        : item.id === 'wps' ? '金山文档 (kdocs-cli)'
          : 'Office 文档解析'
    const st = item.state === 'needs-auth' ? '待授权' : '未安装'
    return `- ${label}：${st}`
  })
  return zh
    ? `请一步步引导我完成矩阵工坊素材源的安装与授权配置，当前待处理项如下：\n${names.join('\n')}\n\n请先检查当前本机和 deepseek-harness 插件/MCP 状态，再按顺序带我逐项安装、授权并验证可用。`
    : `Please guide me step by step to install and authorize the missing Matrix Studio material sources:\n${names.join('\n')}\n\nInspect the current environment first, then walk me through each item and verify it is ready.`
}

/**
 * A jump to the host's plugin page, or — when the host offers no such entry —
 * one sentence saying it must be done by hand. A button that does nothing on
 * click is worse than no button.
 */
function HostJump({
  t, api, action, label, toolId,
}: {
  t: Translate
  api: StudioApi
  action: 'install-tool' | 'install-wps-cli' | 'use-wps-mcp' | 'authorize-tool'
  label: string
  toolId?: string
}): ReactNode {
  const open = api.openPlugins
  if (open === undefined) {
    return (
      <span className="dsh-matrix-studio-hint" data-unavailable={action}>
        {t('toolOpenPluginsManual')}
      </span>
    )
  }
  return (
    <button
      type="button"
      data-action={action}
      {...(toolId === undefined ? {} : { 'data-tool-id': toolId })}
      onClick={() => { open() }}
    >
      {label}
    </button>
  )
}

/** One row: state first, action only when something is wrong. */
function ToolRow({
  t, tool, action,
}: {
  t: Translate
  tool: ToolStatus
  action?: ReactNode
}): ReactNode {
  const tone = STATE_TONE[tool.state]
  return (
    <div className="dsh-matrix-studio-tool-row" data-tool={tool.id} data-state={tool.state}>
      <span className="dsh-matrix-studio-tool-name">
        <span className="dsh-matrix-studio-tool-dot" data-tone={tone} aria-hidden="true" />
        {t(TOOL_LABEL[tool.id])}
      </span>
      <span className="dsh-matrix-studio-tool-detail" data-tool-detail="">
        {toolDetail(t, tool)}
      </span>
      <span className="dsh-matrix-studio-tool-action">
        {tool.state === 'ready' ? <span className="dsh-matrix-studio-chip" data-tone="ok">{t('toolReady')}</span> : action}
      </span>
    </div>
  )
}

/** One sentence describing the current state, with no technical vocabulary. */
function toolDetail(t: Translate, tool: ToolStatus): string {
  if (tool.id === 'office') return officeDetail(t, tool)
  if (tool.state === 'ready') {
    if (tool.id === 'wps') return tool.via === 'wps-cli' ? t('toolWpsViaCli') : t('toolWpsViaMcp')
    return t('toolReadyHint')
  }
  if (tool.state === 'needs-auth') {
    if (tool.id === 'wps' && tool.reason === 'no-app') return t('officeWpsNoApp')
    if (tool.id === 'wps' && tool.reason === 'logged-out') return t('officeWpsLoggedOut')
    return t('toolNeedsAuthHint')
  }
  if (tool.state === 'unavailable') return t('toolOfficeMissing')
  return t('toolMissingHint')
}

function officeDetail(t: Translate, tool: ToolStatus): string {
  if (tool.state === 'ready' && tool.engine === 'wps-cli') return t('officeWpsReady')
  if (tool.state === 'ready' && tool.engine === 'tencent-lke') return t('officeTencentReady')
  if (tool.state === 'ready') return t('toolOfficeReady')
  if (tool.reason === 'no-cli') return t('officeWpsMissing')
  if (tool.reason === 'no-app') return t('officeWpsNoApp')
  if (tool.reason === 'logged-out') return t('officeWpsLoggedOut')
  if (tool.reason === 'no-secret') return t('officeTencentNoSecret')
  if (tool.state === 'unavailable') return t('toolOfficeMissing')
  return t('toolMissingHint')
}

/**
 * The page. It draws the cached report immediately, then rechecks once; a slow
 * host therefore never leaves the page blank.
 */
export function SourcesPage({ t, api, cached, onAfterGuide }: SourcesPageProps): ReactNode {
  const [report, setReport] = useState<ToolStatusReport | undefined>(cached)
  const [checking, setChecking] = useState(cached === undefined)
  const [error, setError] = useState<string | undefined>(undefined)
  const [guidingId, setGuidingId] = useState<string | undefined>(undefined)
  const [guideError, setGuideError] = useState<string | undefined>(undefined)
  const [settings, setSettings] = useState<OfficeSettings | undefined>(undefined)
  const [auth, setAuth] = useState<WpsAuthView | undefined>(undefined)
  const [secretId, setSecretId] = useState('')
  const [secretKey, setSecretKey] = useState('')
  const [region, setRegion] = useState<TencentRegion>('ap-guangzhou')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const checkRef = useRef(api.toolStatus)
  checkRef.current = api.toolStatus

  const check = useCallback(async (): Promise<void> => {
    setChecking(true)
    setError(undefined)
    try {
      setReport(await checkRef.current())
    } catch {
      setError(t('toolsCheckFailed'))
    } finally {
      setChecking(false)
    }
  }, [t])

  useEffect(() => {
    void check()
  }, [check])

  useEffect(() => {
    const load = api.officeSettings
    if (load === undefined) return
    void load().then(next => {
      setSettings(next)
      if (next.region !== undefined) setRegion(next.region)
    }).catch(() => undefined)
  }, [api])

  useEffect(() => {
    const load = api.wpsAuthState
    if (load === undefined) return
    void load().then(next => {
      if (next.phase !== 'idle') setAuth(next)
    }).catch(() => undefined)
  }, [api])

  useEffect(() => {
    if (auth?.phase !== 'waiting' || api.wpsAuthState === undefined) return
    const timer = setInterval(() => {
      void api.wpsAuthState?.().then(next => {
        setAuth(next)
        if (next.phase === 'success') void check()
      }).catch(() => undefined)
    }, 1_500)
    return () => { clearInterval(timer) }
  }, [auth?.phase, api, check])

  const tools = report?.tools ?? []
  const byId = new Map(tools.map(tool => [tool.id, tool]))
  const engine = settings?.engine ?? 'host'
  const isZh = t('toolReady') === '可用'
  const hasAiGuide = api.openGuideChat !== undefined

  async function launchAiGuide(key: string, prompt: string): Promise<void> {
    if (!api.openGuideChat || guidingId !== undefined) return
    setGuidingId(key)
    setGuideError(undefined)
    try {
      const ok = await api.openGuideChat(prompt)
      if (ok) {
        onAfterGuide?.()
      } else {
        setGuideError(t('toolAiGuideFailed'))
      }
    } catch {
      setGuideError(t('toolAiGuideFailed'))
    } finally {
      setGuidingId(undefined)
    }
  }

  function aiGuideButton(tool: ToolStatus): ReactNode {
    if (api.openGuideChat === undefined || tool.state === 'ready') return null
    const busy = guidingId === tool.id
    const label = busy
      ? t('toolAiGuiding')
      : tool.state === 'needs-auth'
        ? `✨ ${t('toolAiGuideAuth')}`
        : `✨ ${t('toolAiGuideInstall')}`
    return (
      <button
        type="button"
        className="dsh-wx-ai-guide-btn"
        data-action="ai-guide-install"
        data-tool-id={tool.id}
        disabled={guidingId !== undefined}
        onClick={() => { void launchAiGuide(tool.id, buildToolGuidePrompt(tool, isZh)) }}
      >
        {label}
      </button>
    )
  }

  async function chooseEngine(next: OfficeEngine): Promise<void> {
    const saved = await api.setOfficeEngine?.(next)
    if (saved !== undefined) setSettings(saved)
    await check()
  }

  async function startAuth(action: 'bind' | 'login'): Promise<void> {
    const started = await api.beginWpsAuth?.(action)
    if (started !== undefined) setAuth(started)
  }

  async function saveSecret(event: FormEvent): Promise<void> {
    event.preventDefault()
    if (api.saveTencentParser === undefined) return
    setSaving(true)
    setSaveError(false)
    try {
      const saved = await api.saveTencentParser({ secretId, secretKey, region })
      setSettings(saved)
      setSecretId('')
      setSecretKey('')
      await check()
    } catch {
      setSaveError(true)
    } finally {
      setSaving(false)
    }
  }

  function wpsButton(reason: string | undefined): ReactNode {
    if (api.beginWpsAuth === undefined) return null
    const action = reason === 'no-app' ? 'bind' : 'login'
    return (
      <button type="button" data-action={action === 'bind' ? 'bind-wps' : 'login-wps'} onClick={() => { void startAuth(action) }}>
        {action === 'bind' ? t('officeBind') : t('officeLogin')}
      </button>
    )
  }

  return (
    <section className="dsh-matrix-studio-page" data-page="sources">
      <header className="dsh-matrix-studio-page-tools">
        <div>
          <p className="dsh-matrix-studio-lead">{t('sourcesLead')}</p>
          <p className="dsh-matrix-studio-hint">{t('sourcesHint')}</p>
        </div>
        <div className="dsh-matrix-studio-page-tools-actions">
          <button type="button" data-action="recheck-tools" disabled={checking} onClick={() => { void check() }}>
            {checking ? t('toolsChecking') : t('toolsRecheck')}
          </button>
        </div>
      </header>
      {guideError !== undefined ? (
        <p role="alert" className="dsh-matrix-studio-alert">
          <span>{guideError}</span>
        </p>
      ) : null}
      <div className="dsh-matrix-studio-card" data-tools="cloud">
        <h3>{t('toolsCloudGroup')}</h3>
        {(['feishu', 'tencent-docs', 'wps'] as const).map(id => {
          const tool = byId.get(id)
          const showManualHint = api.openPlugins === undefined && !hasAiGuide
          return tool === undefined ? null : (
            <ToolRow
              key={id}
              t={t}
              tool={tool}
              action={hasAiGuide ? (
                <span className="dsh-matrix-studio-tool-buttons">
                  {aiGuideButton(tool)}
                </span>
              ) : (
                <span className="dsh-matrix-studio-tool-buttons">
                  {tool.state === 'needs-auth' ? (
                    id === 'wps' && (tool.reason === 'no-app' || tool.reason === 'logged-out') && api.beginWpsAuth !== undefined
                      ? wpsButton(tool.reason)
                      : (api.openPlugins !== undefined || showManualHint)
                        ? <HostJump t={t} api={api} action="authorize-tool" label={t('toolAuthorize')} toolId={id} />
                        : null
                  ) : null}
                  {id === 'wps' && tool.state === 'not-installed' ? (
                    api.openPlugins === undefined ? (
                      showManualHint ? <HostJump t={t} api={api} action="install-wps-cli" label={t('toolInstallCli')} /> : null
                    ) : (
                      <>
                        <HostJump t={t} api={api} action="install-wps-cli" label={t('toolInstallCli')} />
                        <HostJump t={t} api={api} action="use-wps-mcp" label={t('toolUseMcp')} />
                      </>
                    )
                  ) : null}
                  {id !== 'wps' && tool.state === 'not-installed' && (api.openPlugins !== undefined || showManualHint) ? (
                    <HostJump t={t} api={api} action="install-tool" label={t('toolInstall')} toolId={id} />
                  ) : null}
                </span>
              )}
            />
          )
        })}
      </div>
      <div className="dsh-matrix-studio-card" data-tools="local">
        <h3>{t('toolsLocalGroup')}</h3>
        {api.setOfficeEngine !== undefined ? (
          <label className="dsh-matrix-studio-field">
            <span>{t('officeEngineLabel')}</span>
            <select
              aria-label={t('officeEngineLabel')}
              data-field="office-engine"
              value={engine}
              onChange={event => { void chooseEngine(event.target.value as OfficeEngine) }}
            >
              <option value="host">{t('officeEngineHost')}</option>
              <option value="wps-cli">{t('officeEngineWps')}</option>
              <option value="tencent-lke">{t('officeEngineTencent')}</option>
            </select>
          </label>
        ) : null}
        {(['office'] as const).map(id => {
          const tool = byId.get(id)
          if (tool === undefined) return null
          const login = !hasAiGuide && tool.state === 'needs-auth' && (tool.reason === 'no-app' || tool.reason === 'logged-out')
            ? wpsButton(tool.reason)
            : null
          const guide = aiGuideButton(tool)
          const action = login !== null || guide !== null ? (
            <span className="dsh-matrix-studio-tool-buttons">
              {guide}
              {login}
            </span>
          ) : undefined
          return <ToolRow key={id} t={t} tool={tool} {...(action === undefined ? {} : { action })} />
        })}
        {auth !== undefined && auth.phase !== 'idle' ? (
          <div data-wps-auth={auth.phase}>
            {auth.userCode !== undefined ? <p data-wps-code="">{t('officeAuthCode', { code: auth.userCode })}</p> : null}
            {auth.verifyUrl !== undefined ? (
              <a href={auth.verifyUrl} target="_blank" rel="noreferrer">{t('officeOpenAuth')}</a>
            ) : null}
            {auth.phase === 'waiting' ? <p className="dsh-matrix-studio-hint">{t('officeAuthWaiting')}</p> : null}
            {auth.phase === 'success' ? <p className="dsh-matrix-studio-hint">{t('officeAuthDone')}</p> : null}
            {auth.phase === 'failed' ? (
              <p role="alert" className="dsh-matrix-studio-alert">
                <span>{auth.reason === 'expired' ? t('officeAuthExpired') : t('officeAuthFailed')}</span>
              </p>
            ) : null}
          </div>
        ) : null}
        {engine === 'tencent-lke' && api.saveTencentParser !== undefined ? (
          <form className="dsh-matrix-studio-fields" data-office-tencent="" onSubmit={event => { void saveSecret(event) }}>
            <p className="dsh-matrix-studio-hint">{t('officeTencentLead')}</p>
            {settings?.tencentConfigured === true ? <p className="dsh-matrix-studio-hint">{t('officeTencentSaved')}</p> : null}
            <label className="dsh-matrix-studio-field">
              <span>{t('officeTencentId')}</span>
              <input
                aria-label={t('officeTencentId')}
                data-field="tencent-id"
                value={secretId}
                autoComplete="off"
                onChange={event => { setSecretId(event.target.value) }}
              />
            </label>
            <label className="dsh-matrix-studio-field">
              <span>{t('officeTencentKey')}</span>
              <input
                aria-label={t('officeTencentKey')}
                data-field="tencent-key"
                type="password"
                value={secretKey}
                autoComplete="off"
                onChange={event => { setSecretKey(event.target.value) }}
              />
            </label>
            <label className="dsh-matrix-studio-field">
              <span>{t('officeTencentRegion')}</span>
              <select
                aria-label={t('officeTencentRegion')}
                data-field="tencent-region"
                value={region}
                onChange={event => { setRegion(event.target.value as TencentRegion) }}
              >
                <option value="ap-guangzhou">{t('officeRegionGuangzhou')}</option>
                <option value="ap-beijing">{t('officeRegionBeijing')}</option>
              </select>
            </label>
            <button type="submit" data-action="save-tencent" disabled={saving}>{t('officeTencentSave')}</button>
            {saveError ? <p role="alert" className="dsh-matrix-studio-alert"><span>{t('officeTencentSaveFailed')}</span></p> : null}
          </form>
        ) : null}
        <div className="dsh-matrix-studio-tool-row" data-tool="image" data-state="ready">
          <span className="dsh-matrix-studio-tool-name">
            <span className="dsh-matrix-studio-tool-dot" data-tone="ok" aria-hidden="true" />
            {t('toolImage')}
          </span>
          <span className="dsh-matrix-studio-tool-detail">{t('toolImageHint')}</span>
          <span className="dsh-matrix-studio-tool-action">
            <span className="dsh-matrix-studio-chip" data-tone="ok">{t('toolReady')}</span>
          </span>
        </div>
      </div>
      {error !== undefined ? <p role="alert" className="dsh-matrix-studio-alert"><span>{error}</span></p> : null}
      {report !== undefined ? (
        <p className="dsh-matrix-studio-hint" data-tools="checked-at">{t('toolsCheckedAt', { time: report.checkedAt })}</p>
      ) : null}
    </section>
  )
}

/** A compact marker other pages can show when no cloud tool exists. */
export const anyCloudToolReady = anyCloudReady

export { Glyph }
