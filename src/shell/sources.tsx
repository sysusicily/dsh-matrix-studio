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
export function SourcesPage({ t, api, cached }: SourcesPageProps): ReactNode {
  const [report, setReport] = useState<ToolStatusReport | undefined>(cached)
  const [checking, setChecking] = useState(cached === undefined)
  const [error, setError] = useState<string | undefined>(undefined)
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
        <button type="button" data-action="recheck-tools" disabled={checking} onClick={() => { void check() }}>
          {checking ? t('toolsChecking') : t('toolsRecheck')}
        </button>
      </header>
      <div className="dsh-matrix-studio-card" data-tools="cloud">
        <h3>{t('toolsCloudGroup')}</h3>
        {(['feishu', 'tencent-docs', 'wps'] as const).map(id => {
          const tool = byId.get(id)
          return tool === undefined ? null : (
            <ToolRow
              key={id}
              t={t}
              tool={tool}
              action={(
                <span className="dsh-matrix-studio-tool-buttons">
                  {tool.state === 'needs-auth' ? (
                    id === 'wps' && (tool.reason === 'no-app' || tool.reason === 'logged-out') && api.beginWpsAuth !== undefined
                      ? wpsButton(tool.reason)
                      : <HostJump t={t} api={api} action="authorize-tool" label={t('toolAuthorize')} toolId={id} />
                  ) : null}
                  {id === 'wps' && tool.state === 'not-installed' ? (
                    <>
                      <HostJump t={t} api={api} action="install-wps-cli" label={t('toolInstallCli')} />
                      <HostJump t={t} api={api} action="use-wps-mcp" label={t('toolUseMcp')} />
                    </>
                  ) : null}
                  {id !== 'wps' && tool.state === 'not-installed' ? (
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
          const login = tool.state === 'needs-auth' && (tool.reason === 'no-app' || tool.reason === 'logged-out')
            ? wpsButton(tool.reason)
            : null
          return <ToolRow key={id} t={t} tool={tool} {...(login === null ? {} : { action: login })} />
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
