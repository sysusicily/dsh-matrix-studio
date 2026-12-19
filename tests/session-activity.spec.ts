import { describe, expect, it, vi } from 'vitest'
import {
  activityFrom,
  createSwitchableStatusSource,
  mirrorRunning,
  type SessionStatusLike,
  type SessionStatusSource,
} from '../src/shell/session-activity.ts'
import type { MirrorWindow } from '../src/shell/session-mirror.ts'

function status(overrides: Partial<SessionStatusLike> = {}): SessionStatusLike {
  return {
    running: false,
    pendingInteraction: undefined,
    completionUnread: false,
    completionFailed: false,
    ...overrides,
  }
}

function table(initial: [string, SessionStatusLike][] = []): SessionStatusSource & {
  set(next: [string, SessionStatusLike][]): void
  emit(): void
  listeners: Set<() => void>
} {
  let snapshot = new Map(initial)
  const listeners = new Set<() => void>()
  return {
    listeners,
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(next) {
      snapshot = new Map(next)
      for (const listener of [...listeners]) listener()
    },
    emit() {
      for (const listener of [...listeners]) listener()
    },
  }
}

describe('mirrorRunning', () => {
  it('reports whether the newest turn in the window is still open', () => {
    const entry = (type: string) => ({ type: 'event' as const, event: { type } })
    expect(mirrorRunning(undefined)).toBeUndefined()
    expect(mirrorRunning({ entries: [], hasMore: false, revision: 0 })).toBeUndefined()
    expect(mirrorRunning({ entries: [entry('turn/start')], hasMore: false, revision: 1 })).toBe(true)
    expect(mirrorRunning({ entries: [entry('turn/start'), entry('turn/end')], hasMore: false, revision: 2 })).toBe(false)
    expect(mirrorRunning({
      entries: [entry('turn/start'), entry('turn/end'), entry('turn/start')],
      hasMore: false,
      revision: 3,
    })).toBe(true)
  })
})

describe('activityFrom', () => {
  it('ranks a pending interaction above live activity and reminders', () => {
    expect(activityFrom(status({ pendingInteraction: { kind: 'question' }, running: true, completionUnread: true }))).toBe('waiting')
  })

  it('treats a live turn as running, using the mirror only when the host has no running answer', () => {
    expect(activityFrom(status({ running: true }))).toBe('running')
    expect(activityFrom(status({ running: undefined }), true)).toBe('running')
    expect(activityFrom(status({ running: false }), true)).toBe('idle')
  })

  it('shows failed and unread completions when the session is not running', () => {
    expect(activityFrom(status({ completionUnread: true, completionFailed: true }))).toBe('failed')
    expect(activityFrom(status({ completionUnread: true }))).toBe('unread')
    expect(activityFrom(status())).toBe('idle')
    expect(activityFrom(undefined)).toBe('idle')
  })
})

describe('createSwitchableStatusSource', () => {
  it('attaches when the optional table arrives and detaches when it leaves', () => {
    const source = createSwitchableStatusSource()
    const listener = vi.fn()
    expect(source.getSnapshot()).toBeUndefined()
    expect(source.subscribe(listener)).toBeTypeOf('function')
    const live = table([['s1', status({ running: true })]])
    source.set(live)
    expect(live.listeners.size).toBe(1)
    expect(listener).toHaveBeenCalledOnce()
    expect(source.getSnapshot()?.get('s1')?.running).toBe(true)
    live.emit()
    expect(listener).toHaveBeenCalledTimes(2)
    const replacement = table([['s2', status()]])
    source.set(replacement)
    expect(live.listeners.size).toBe(0)
    expect(replacement.listeners.size).toBe(1)
    source.set(undefined)
    expect(replacement.listeners.size).toBe(0)
    expect(source.getSnapshot()).toBeUndefined()
  })

  it('keeps notifying listeners when one throws and tolerates a broken table', () => {
    const source = createSwitchableStatusSource()
    const broken: SessionStatusSource = {
      getSnapshot() { throw new Error('boom') },
      subscribe() { throw new Error('boom') },
    }
    source.set(broken)
    expect(source.getSnapshot()).toBeUndefined()
    const first = vi.fn(() => { throw new Error('listener failed') })
    const second = vi.fn()
    source.subscribe(first)
    source.subscribe(second)
    source.set(undefined)
    expect(first).toHaveBeenCalled()
    expect(second).toHaveBeenCalled()
  })

  it('only subscribes to the backing table while someone listens', () => {
    const live = table([['s1', status()]])
    const source = createSwitchableStatusSource()
    source.set(live)
    expect(live.listeners.size).toBe(0)
    const release = source.subscribe(() => undefined)
    expect(live.listeners.size).toBe(1)
    release()
    expect(live.listeners.size).toBe(0)
  })
})
