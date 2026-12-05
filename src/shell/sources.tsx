/**
 * The Sources page: what material tools this host can use.
 *
 * It belongs to the channel, not to one account, so switching the header
 * account leaves it unchanged. Install and authorize both go to the host's own
 * plugin page; this page only reports state and offers the way there.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { StudioApi } from './api.js'
import { anyCloudReady } from '../shared/tool-status.js'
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
      <span className="matrix-studio-hint" data-unavailable={action}>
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
    <div className="matrix-studio-tool-row" data-tool={tool.id} data-state={tool.state}>
      <span className="matrix-studio-tool-name">
        <span className="matrix-studio-tool-dot" data-tone={tone} aria-hidden="true" />
        {t(TOOL_LABEL[tool.id])}
      </span>
      <span className="matrix-studio-tool-detail" data-tool-detail="">
        {toolDetail(t, tool)}
      </span>
      <span className="matrix-studio-tool-action">
        {tool.state === 'ready' ? <span className="matrix-studio-chip" data-tone="ok">{t('toolReady')}</span> : action}
      </span>
    </div>
  )
}

/** One sentence describing the current state, with no technical vocabulary. */
function toolDetail(t: Translate, tool: ToolStatus): string {
  if (tool.state === 'ready') {
    if (tool.id === 'wps') return tool.via === 'wps-cli' ? t('toolWpsViaCli') : t('toolWpsViaMcp')
    if (tool.id === 'office') return t('toolOfficeReady')
    return t('toolReadyHint')
  }
  if (tool.state === 'needs-auth') return t('toolNeedsAuthHint')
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

  const tools = report?.tools ?? []
  const byId = new Map(tools.map(tool => [tool.id, tool]))

  return (
    <section className="matrix-studio-page" data-page="sources">
      <header className="matrix-studio-page-tools">
        <div>
          <p className="matrix-studio-lead">{t('sourcesLead')}</p>
          <p className="matrix-studio-hint">{t('sourcesHint')}</p>
        </div>
        <button type="button" data-action="recheck-tools" disabled={checking} onClick={() => { void check() }}>
          {checking ? t('toolsChecking') : t('toolsRecheck')}
        </button>
      </header>
      <div className="matrix-studio-card" data-tools="cloud">
        <h3>{t('toolsCloudGroup')}</h3>
        {(['feishu', 'tencent-docs', 'wps'] as const).map(id => {
          const tool = byId.get(id)
          return tool === undefined ? null : (
            <ToolRow
              key={id}
              t={t}
              tool={tool}
              action={(
                <span className="matrix-studio-tool-buttons">
                  {tool.state === 'needs-auth' ? (
                    <HostJump t={t} api={api} action="authorize-tool" label={t('toolAuthorize')} toolId={id} />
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
      <div className="matrix-studio-card" data-tools="local">
        <h3>{t('toolsLocalGroup')}</h3>
        {(['office'] as const).map(id => {
          const tool = byId.get(id)
          return tool === undefined ? null : <ToolRow key={id} t={t} tool={tool} />
        })}
        <div className="matrix-studio-tool-row" data-tool="image" data-state="ready">
          <span className="matrix-studio-tool-name">
            <span className="matrix-studio-tool-dot" data-tone="ok" aria-hidden="true" />
            {t('toolImage')}
          </span>
          <span className="matrix-studio-tool-detail">{t('toolImageHint')}</span>
          <span className="matrix-studio-tool-action">
            <span className="matrix-studio-chip" data-tone="ok">{t('toolReady')}</span>
          </span>
        </div>
      </div>
      {error !== undefined ? <p role="alert" className="matrix-studio-alert"><span>{error}</span></p> : null}
      {report !== undefined ? (
        <p className="matrix-studio-hint" data-tools="checked-at">{t('toolsCheckedAt', { time: report.checkedAt })}</p>
      ) : null}
    </section>
  )
}

/** A compact marker other pages can show when no cloud tool exists. */
export const anyCloudToolReady = anyCloudReady

export { Glyph }
