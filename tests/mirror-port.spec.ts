import { describe, expect, it, vi } from 'vitest'
import { createMirrorPort, newRequestId, type SessionsLike } from '../src/shell/mirror-port.ts'
import type { MirrorWindow } from '../src/shell/session-mirror.ts'

const emptyWindow: MirrorWindow = { entries: [], hasMore: false, revision: 0 }

function sessions(overrides: Partial<{
  prompt: (content: unknown, mode: string, signal?: AbortSignal, requestId?: string) => Promise<{ ok: boolean }>
  cancel: () => Promise<{ ok: boolean }>
  loadOlder: () => Promise<void>
  bound: boolean
}> = {}): SessionsLike & { listeners: Set<() => void> } {
  const listeners = new Set<() => void>()
  return {
    listeners,
    binding(sessionId: string) {
      if (overrides.bound === false) return undefined
      return {
        sessionId,
        session: {
          prompt: overrides.prompt ?? (async () => ({ ok: true })),
          cancel: overrides.cancel ?? (async () => ({ ok: true })),
          loadOlder: overrides.loadOlder ?? (async () => undefined),
        },
        eventSource: {
          getSnapshot: () => emptyWindow,
          subscribe(listener: () => void) {
            listeners.add(listener)
            return () => { listeners.delete(listener) }
          },
        },
      }
    },
  }
}

describe('createMirrorPort', () => {
  it('is absent when the host has no session service', () => {
    expect(createMirrorPort(undefined)).toBeUndefined()
  })

  it('reports whether a session is bound', () => {
    expect(createMirrorPort(sessions())?.exists('s1')).toBe(true)
    expect(createMirrorPort(sessions({ bound: false }))?.exists('s1')).toBe(false)
  })

  it('returns the current event window', () => {
    expect(createMirrorPort(sessions())?.window('s1')).toEqual(emptyWindow)
  })

  it('returns undefined instead of throwing when the binding is missing', () => {
    const port = createMirrorPort(sessions({ bound: false }))
    expect(port?.window('s1')).toBeUndefined()
  })

  it('subscribes and stops on dispose', () => {
    const service = sessions()
    const port = createMirrorPort(service)
    const listener = vi.fn()
    const release = port?.subscribe('s1', listener)
    expect(service.listeners.size).toBe(1)
    release?.()
    expect(service.listeners.size).toBe(0)
  })

  it('returns a no-op disposer when there is nothing to subscribe to', () => {
    const release = createMirrorPort(sessions({ bound: false }))?.subscribe('s1', () => undefined)
    expect(typeof release).toBe('function')
    expect(() => release?.()).not.toThrow()
  })

  it('sends one text turn with the given request id', async () => {
    const prompt = vi.fn(async (_content: unknown, _mode: string, _signal?: AbortSignal, _requestId?: string) => ({ ok: true }))
    const port = createMirrorPort(sessions({ prompt }))
    await port?.prompt('s1', '再短一点', 'req-1')
    expect(prompt).toHaveBeenCalledOnce()
    expect(prompt.mock.calls[0]?.[0]).toEqual([{ type: 'text', text: '再短一点' }])
    expect(prompt.mock.calls[0]?.[1]).toBe('queue')
    expect(prompt.mock.calls[0]?.[3]).toBe('req-1')
  })

  it('rejects when the host refuses the turn', async () => {
    const port = createMirrorPort(sessions({ prompt: async () => ({ ok: false }) }))
    await expect(port?.prompt('s1', '文本', 'req-1')).rejects.toThrow('not accepted')
  })

  it('stops without throwing when the session is gone', async () => {
    await expect(createMirrorPort(sessions({ bound: false }))?.cancel('s1')).resolves.toBeUndefined()
  })

  it('loads an older page', async () => {
    const loadOlder = vi.fn(async () => undefined)
    await createMirrorPort(sessions({ loadOlder }))?.loadOlder('s1')
    expect(loadOlder).toHaveBeenCalledOnce()
  })

  it('attaches automatically when the session binding appears later via retainInfo', () => {
    let bound = false
    const eventListeners = new Set<() => void>()
    const retainListeners = new Set<() => void>()
    const service: SessionsLike = {
      binding(sessionId: string) {
        if (!bound) return undefined
        return {
          sessionId,
          session: { prompt: async () => ({ ok: true }) },
          eventSource: {
            getSnapshot: () => emptyWindow,
            subscribe(listener: () => void) {
              eventListeners.add(listener)
              return () => { eventListeners.delete(listener) }
            },
          },
        }
      },
      retainInfo() {
        return {
          subscribe(listener: () => void) {
            retainListeners.add(listener)
            return () => { retainListeners.delete(listener) }
          },
        }
      },
    }
    const port = createMirrorPort(service)
    const listener = vi.fn()
    const release = port?.subscribe('s1', listener)
    expect(eventListeners.size).toBe(0)
    expect(retainListeners.size).toBe(1)

    // Session is retained after subscribe (e.g. DocChatSeat mounts after readDoc).
    bound = true
    for (const fn of retainListeners) fn()
    expect(eventListeners.size).toBe(1)
    expect(listener).toHaveBeenCalledTimes(1)

    // Subsequent session events reach the listener.
    for (const fn of eventListeners) fn()
    expect(listener).toHaveBeenCalledTimes(2)

    release?.()
    expect(eventListeners.size).toBe(0)
    expect(retainListeners.size).toBe(0)
  })

  it('tolerates a binding method that throws', () => {
    const broken: SessionsLike = {
      binding() { throw new Error('boom') },
    }
    expect(createMirrorPort(broken)?.exists('s1')).toBe(false)
  })

  it('tolerates an event source whose subscribe throws', () => {
    const broken: SessionsLike = {
      binding: () => ({
        sessionId: 's1',
        session: { prompt: async () => ({ ok: true }) },
        eventSource: {
          getSnapshot: () => emptyWindow,
          subscribe() { throw new Error('boom') },
        },
      }),
    }
    expect(() => createMirrorPort(broken)?.subscribe('s1', () => undefined)).not.toThrow()
  })
})

describe('newRequestId', () => {
  it('produces a distinct id per call so retries of one attempt reuse theirs', () => {
    expect(newRequestId()).not.toBe(newRequestId())
  })
})
