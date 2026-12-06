/**
 * Data board. Figures come from the WeChat adapter.
 * The page does not publish, and it does not show payment.
 */
import { useEffect, useState, type ReactNode } from 'react'
import type { StudioApi } from './api.js'
import type { StudioKey } from './locales.js'
import type { BoardReport, MiniSlice, OfficialSlice } from '../shared/board.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string

function boardInput(accountId: string | undefined, refresh: boolean): string {
  const body: Record<string, unknown> = {}
  if (accountId !== undefined) body.accountId = accountId
  if (refresh) body.refresh = true
  return Object.keys(body).length === 0 ? '' : JSON.stringify(body)
}

export function BoardPage({
  t, api, accountId, accountLabel,
}: {
  t: Translate
  api: StudioApi
  accountId?: string
  accountLabel?: string
}): ReactNode {
  const [report, setReport] = useState<BoardReport | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancel = false
    setBusy(true)
    void api.callAdapter('wx', 'board', boardInput(accountId, false)).then(result => {
      if (cancel) return
      setBusy(false)
      if (result.board === undefined) {
        setFailed(true)
        return
      }
      setFailed(false)
      setReport(result.board)
    }, () => {
      if (!cancel) {
        setBusy(false)
        setFailed(true)
      }
    })
    return () => { cancel = true }
  }, [api, accountId])

  async function refresh(): Promise<void> {
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      const result = await api.callAdapter('wx', 'board', boardInput(accountId, true))
      if (result.board === undefined) {
        setFailed(true)
        return
      }
      setReport(result.board)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="dsh-matrix-studio-page" data-page="board">
      <div className="dsh-matrix-studio-page-tools">
        <div>
          <p className="dsh-matrix-studio-lead">{t('boardLead')}</p>
          {report !== undefined ? <p className="dsh-matrix-studio-hint" data-board-range="">{t('boardRange', { begin: report.begin, end: report.end })}</p> : null}
        </div>
        <button type="button" data-action="refresh-board" disabled={busy} onClick={() => { void refresh() }}>{t('boardRefresh')}</button>
      </div>
      {busy && report === undefined ? <p className="dsh-matrix-studio-hint">{t('boardLoading')}</p> : null}
      {failed ? <p role="alert" className="dsh-matrix-studio-alert"><span>{t('boardFailed')}</span></p> : null}
      {report !== undefined ? <OfficialBoard t={t} slice={report.official} accountLabel={accountLabel} /> : null}
      {report !== undefined ? <MiniBoard t={t} slice={report.mini} /> : null}
    </section>
  )
}

function OfficialBoard({ t, slice, accountLabel }: { t: Translate; slice: OfficialSlice; accountLabel?: string }): ReactNode {
  const net = slice.newUser - slice.cancelUser
  return (
    <div className="dsh-matrix-studio-section" data-board="official" data-board-status={slice.status}>
      <h3 data-account-label={accountLabel}>{accountLabel ?? t('boardOfficial')}</h3>
      {slice.status !== 'ok' ? <p className="dsh-matrix-studio-hint">{sliceReason(t, slice.reason, slice.detail, 'boardOfficialEmpty')}</p> : null}
      <div className="dsh-matrix-studio-stats">
        {slice.status === 'ok' ? <Metric label={t('boardNewUser')} value={String(slice.newUser)} metric="new-user" /> : null}
        {slice.status === 'ok' ? <Metric label={t('boardCancelUser')} value={String(slice.cancelUser)} metric="cancel-user" /> : null}
        {slice.status === 'ok' ? <Metric label={t('boardNetUser')} value={String(net)} metric="net-user" /> : null}
        {slice.status === 'ok' ? <Metric label={t('boardCumulate')} value={String(slice.cumulateUser)} metric="cumulate-user" /> : null}
        <Metric label={t('boardDrafts')} value={String(slice.draftCount)} metric="draft-count" />
      </div>
      {slice.draftIds.length > 0 ? <p className="dsh-matrix-studio-hint" data-draft-ids="">{slice.draftIds.join(' ')}</p> : null}
      {slice.status === 'ok' && slice.articles.length > 0 ? (
        <table className="dsh-matrix-studio-table" data-board-articles="">
          <thead>
            <tr>
              <th>{t('boardOfficial')}</th>
              <th>{t('boardReadCount')}</th>
              <th>{t('boardReadUser')}</th>
              <th>{t('boardOri')}</th>
              <th>{t('boardShare')}</th>
              <th>{t('boardFav')}</th>
            </tr>
          </thead>
          <tbody>
            {slice.articles.map(article => (
              <tr key={article.title} data-article-title={article.title}>
                <td>{article.title}</td>
                <td>{article.readCount}</td>
                <td>{article.readUser}</td>
                <td>{article.oriReadCount}</td>
                <td>{article.shareCount}</td>
                <td>{article.favCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {slice.status === 'ok' && slice.articles.length === 0 ? <p className="dsh-matrix-studio-hint">{t('boardNoArticles')}</p> : null}
    </div>
  )
}

function MiniBoard({ t, slice }: { t: Translate; slice: MiniSlice }): ReactNode {
  return (
    <div className="dsh-matrix-studio-section" data-board="mini" data-board-status={slice.status}>
      <h3>{t('boardMini')}</h3>
      {slice.status !== 'ok' ? <p className="dsh-matrix-studio-hint">{sliceReason(t, slice.reason, slice.detail, 'boardMiniEmpty')}</p> : null}
      {slice.status === 'ok' ? (
        <>
          <div className="dsh-matrix-studio-stats">
            <Metric label={t('boardSessions')} value={String(slice.sessionCount)} metric="sessions" />
            <Metric label={t('boardVisitPv')} value={String(slice.visitPv)} metric="visit-pv" />
            <Metric label={t('boardVisitUv')} value={String(slice.visitUv)} metric="visit-uv" />
            <Metric label={t('boardVisitNew')} value={String(slice.visitUvNew)} metric="visit-new" />
            <Metric label={t('boardStayUv')} value={slice.stayTimeUv.toFixed(1)} metric="stay-uv" />
            <Metric label={t('boardStaySession')} value={slice.stayTimeSession.toFixed(1)} metric="stay-session" />
            <Metric label={t('boardDepth')} value={slice.visitDepth.toFixed(1)} metric="depth" />
            {slice.retainNew !== undefined ? <Metric label={t('boardRetainNew')} value={`${slice.retainNew}%`} metric="retain-new" /> : null}
            {slice.retainActive !== undefined ? <Metric label={t('boardRetainActive')} value={`${slice.retainActive}%`} metric="retain-active" /> : null}
          </div>
          <h3>{t('boardPages')}</h3>
          {slice.pages.length > 0 ? (
            <table className="dsh-matrix-studio-table" data-board-pages="">
              <thead>
                <tr>
                  <th>{t('boardPagePath')}</th>
                  <th>{t('boardPagePv')}</th>
                  <th>{t('boardPageUv')}</th>
                </tr>
              </thead>
              <tbody>
                {slice.pages.map(page => (
                  <tr key={page.path} data-page-path={page.path}>
                    <td>{page.path}</td>
                    <td>{page.pv}</td>
                    <td>{page.uv}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="dsh-matrix-studio-hint">{t('boardNoPages')}</p>}
        </>
      ) : null}
    </div>
  )
}

function Metric({ label, value, metric }: { label: string; value: string; metric: string }): ReactNode {
  return (
    <article className="dsh-matrix-studio-stat" data-metric={metric}>
      <header><span>{label}</span></header>
      <p>{value}</p>
    </article>
  )
}

function sliceReason(t: Translate, reason: string | undefined, detail: string | undefined, emptyKey: 'boardOfficialEmpty' | 'boardMiniEmpty'): string {
  switch (reason) {
    case 'unconfigured': return t(emptyKey)
    case 'credentials': return t('probeCredentials')
    case 'permission': return t('boardPermission')
    case 'whitelist': return t('probeWhitelist')
    case 'network': return t('probeNetwork')
    case 'platform': return t('probePlatform', { detail: detail ?? '' })
    default: return t('boardFailed')
  }
}
