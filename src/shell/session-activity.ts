/**
 * Live activity of each document's conversation, for the document list.
 *
 * The host publishes a per-Session status table (`ctx.uiSession.sessionStatus`
 * from `ui-session-status`): whether a turn is running, whether it waits on the
 * user, and whether a finished turn is still unread. The table is described
 * structurally so this plugin does not depend on that package; a host without
 * it falls back to the bound Session's event window (turn/start without a
 * matching turn/end means a turn is running).
 */
import { useEffect, useMemo, useReducer, useRef } from 'react'
import type { MirrorPort } from './mirror-port.js'
import type { MirrorWindow } from './session-mirror.js'

export type DocActivity = 'running' | 'waiting' | 'failed' | 'unread' | 'idle'

/** The slice of one host `SessionStatus` this list reads. */
export interface SessionStatusLike {
  readonly running?: boolean
  readonly pendingInteraction?: unknown
  readonly completionUnread?: boolean
  readonly completionFailed?: boolean
}

/** The slice of the host status table this list reads. */
export interface SessionStatusSource {
  getSnapshot(): ReadonlyMap<string, SessionStatusLike> | undefined
  subscribe(listener: () => void): () => void
}

/**
 * A stable source whose backing table may arrive, change, or leave after the
 * list mounted (optional injections settle asynchronously).
 */
export interface SwitchableStatusSource extends SessionStatusSource {
  set(next: SessionStatusSource | undefined): void
}

export function createSwitchableStatusSource(): SwitchableStatusSource {
  let current: SessionStatusSource | undefined
  let release: (() => void) | undefined
  const listeners = new Set<() => void>()
  const notify = () => { for (const listener of [...listeners]) { try { listener() } catch { /* keep notifying */ } } }
  const attach = () => {
    release?.()
    release = undefined
    if (current === undefined || listeners.size === 0) return
    try { release = current.subscribe(notify) } catch { release = undefined }
  }
  return {
    getSnapshot() {
      try { return current?.getSnapshot() } catch { return undefined }
    },
    subscribe(listener) {
      listeners.add(listener)
      if (listeners.size === 1) attach()
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) { release?.(); release = undefined }
      }
    },
    set(next) {
      if (next === current) return
      current = next
      attach()
      notify()
    },
  }
}

/** Whether the newest turn in a bound Session's window is still open. */
export function mirrorRunning(window: MirrorWindow | undefined): boolean | undefined {
  const entries = window?.entries
  if (!entries || entries.length === 0) return undefined
  for (let i = entries.length - 1; i >= 0; i--) {
    const type = entries[i]?.event?.type
    if (type === 'turn/end') return false
    if (type === 'turn/start') return true
  }
  return undefined
}

export function activityFrom(status: SessionStatusLike | undefined, fallbackRunning?: boolean): DocActivity {
  if (status?.pendingInteraction != null) return 'waiting'
  if (status?.running === true) return 'running'
  if (status?.running === undefined && fallbackRunning === true) return 'running'
  if (status?.completionFailed === true) return 'failed'
  if (status?.completionUnread === true) return 'unread'
  return 'idle'
}

/**
 * Subscribe to the status table and to each listed Session's event window, and
 * answer the current activity per Session id.
 */
export function useDocActivities(
  sessionIds: readonly string[],
  source: SessionStatusSource | undefined,
  mirror: MirrorPort | undefined,
): (sessionId: string | undefined) => DocActivity {
  const [tick, bump] = useReducer((n: number) => n + 1, 0)
  const uniqueIds = useMemo(() => [...new Set(sessionIds)], [sessionIds.join('|')])
  const key = uniqueIds.join('|')
  const lastSigRef = useRef('')

  const computeSig = () => {
    if (uniqueIds.length === 0) return ''
    const snapshot = source?.getSnapshot()
    return uniqueIds.map(id => {
      let fallback: boolean | undefined
      try { fallback = mirrorRunning(mirror?.window(id)) } catch { fallback = undefined }
      return `${id}:${activityFrom(snapshot?.get(id), fallback)}`
    }).join('|')
  }

  useEffect(() => {
    if (uniqueIds.length === 0) {
      lastSigRef.current = ''
      return
    }
    lastSigRef.current = computeSig()
    const onUpdate = () => {
      const next = computeSig()
      if (next !== lastSigRef.current) {
        lastSigRef.current = next
        bump()
      }
    }
    const releases: Array<() => void> = []
    if (source) {
      try { releases.push(source.subscribe(onUpdate)) } catch { /* no live table */ }
    }
    if (mirror) {
      for (const id of uniqueIds) {
        try { releases.push(mirror.subscribe(id, onUpdate)) } catch { /* unbound */ }
      }
    }
    return () => { for (const release of releases) release() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, mirror, key])
  return useMemo(() => {
    const snapshot = source?.getSnapshot()
    return (sessionId: string | undefined) => {
      if (!sessionId) return 'idle'
      let fallback: boolean | undefined
      try { fallback = mirrorRunning(mirror?.window(sessionId)) } catch { fallback = undefined }
      return activityFrom(snapshot?.get(sessionId), fallback)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, mirror, key, tick])
}
