/**
 * The version strip above the body.
 *
 * Adopting an answer and restoring an old version both append a number, so the
 * strip reads as an undo history. Reading an old version is read-only until the
 * user restores it, which keeps "looking at v2" and "current is v2" apart.
 */
import { useState, type ReactNode } from 'react'
import type { AdoptOutcome, VersionSummary } from '../shared/version.js'
import type { StudioKey } from './locales.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string

export interface VersionStripProps {
  t: Translate
  versions: readonly VersionSummary[]
  /** The version currently shown as the body, if known. */
  current: number | undefined
  loading: boolean
  error?: string | undefined
  /** Which version is being read, when it is not the current one. */
  reading?: number | undefined
  comparing?: number | undefined
  onRead: (n: number) => void
  onRestore: (n: number) => void
  onCompare: (n: number | undefined) => void
}

/** Newest first, capped visually; older entries stay reachable by scrolling. */
export function VersionStrip({
  t, versions, current, loading, error, reading, comparing, onRead, onRestore, onCompare,
}: VersionStripProps): ReactNode {
  if (loading && versions.length === 0) {
    return <p className="dsh-matrix-studio-hint" data-versions="loading">{t('loading')}</p>
  }
  if (error !== undefined) {
    return <p role="alert" className="dsh-matrix-studio-alert" data-versions="error"><span>{error}</span></p>
  }
  if (versions.length === 0) return null

  const isReadingOld = reading !== undefined && reading !== current

  return (
    <div className="dsh-matrix-studio-versions" data-versions="list">
      <div className="dsh-matrix-studio-version-track" role="tablist" aria-label={t('versions')}>
        {versions.map(item => {
          const active = item.n === current
          return (
            <button
              key={item.n}
              type="button"
              role="tab"
              className="dsh-matrix-studio-version"
              data-version={item.n}
              data-current={active ? 'true' : 'false'}
              aria-selected={active}
              onClick={() => { onRead(item.n) }}
            >
              {active ? t('versionCurrent', { n: item.n }) : t('versionPast', { n: item.n })}
            </button>
          )
        })}
      </div>
      {isReadingOld ? (
        <div className="dsh-matrix-studio-version-banner" data-versions="reading">
          <span>{t('versionReading', { n: reading })}</span>
          <span className="dsh-matrix-studio-version-actions">
            <button type="button" className="dsh-matrix-studio-primary" data-action="restore-version" onClick={() => { onRestore(reading) }}>
              {t('versionRestore')}
            </button>
            <button
              type="button"
              data-action="compare-version"
              onClick={() => { onCompare(comparing === reading ? undefined : reading) }}
            >
              {comparing === reading ? t('versionCompareOff') : t('versionCompare')}
            </button>
          </span>
        </div>
      ) : null}
    </div>
  )
}

/** One row of the body diff between the read version and the current one. */
export interface DiffRow {
  kind: 'same' | 'added' | 'removed'
  text: string
}

export function VersionDiff({ t, rows }: { t: Translate; rows: readonly DiffRow[] }): ReactNode {
  return (
    <ul className="dsh-matrix-studio-version-diff" data-versions="diff" aria-label={t('versionCompare')}>
      {rows.map((row, index) => (
        <li key={`${row.kind}-${index}`} data-diff={row.kind}>
          <span className="dsh-matrix-studio-diff-mark" aria-hidden="true">
            {row.kind === 'added' ? '+' : row.kind === 'removed' ? '−' : '·'}
          </span>
          <span>{row.text}</span>
        </li>
      ))}
    </ul>
  )
}

/** The adopt control under one assistant answer. */
export function AdoptButton({
  t, nextVersion, fromVersion, disabled, onAdopt,
}: {
  t: Translate
  nextVersion: number
  fromVersion: number | undefined
  disabled: boolean
  onAdopt: () => void
}): ReactNode {
  const [confirming, setConfirming] = useState(false)
  const from = fromVersion === undefined ? '—' : `v${fromVersion}`
  return (
    <div className="dsh-matrix-studio-adopt" data-adopt="ready">
      {confirming ? (
        <>
          <p className="dsh-matrix-studio-hint">{t('adoptHint', { from, to: `v${nextVersion}` })}</p>
          <span className="dsh-matrix-studio-actions">
            <button type="button" className="dsh-matrix-studio-primary" data-action="confirm-adopt" onClick={() => { setConfirming(false); onAdopt() }}>
              {t('adoptVersion', { n: nextVersion })}
            </button>
            <button type="button" data-action="cancel-adopt" onClick={() => { setConfirming(false) }}>
              {t('cancelEdit')}
            </button>
          </span>
        </>
      ) : (
        <button
          type="button"
          data-action="adopt"
          disabled={disabled}
          onClick={() => { setConfirming(true) }}
        >
          {t('adoptVersion', { n: nextVersion })}
        </button>
      )}
    </div>
  )
}

/** Result of an adopt or restore, before the page folds it into its work list. */
export type AppliedVersion = AdoptOutcome
