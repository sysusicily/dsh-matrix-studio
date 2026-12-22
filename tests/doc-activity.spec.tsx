// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DocList } from '../src/shell/doc-list.js'
import { zh, type StudioKey } from '../src/shell/locales.js'
import type { MirrorPort } from '../src/shell/mirror-port.js'
import type { MirrorEntry } from '../src/shell/session-mirror.js'
import type { SessionStatusLike, SessionStatusSource } from '../src/shell/session-activity.js'
import { newWork, type Work } from '../src/shared/work.js'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
let root: Root | undefined

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

function translate(key: StudioKey): string {
  return zh[key]
}

function doc(id: string, title: string, sessionId?: string): Work {
  const work = newWork('doc', id, title)
  if (sessionId !== undefined) work.sessionId = sessionId
  return work
}

const controls = {
  editingId: undefined,
  draftTitle: '',
  confirmId: undefined,
  onEdit: () => {},
  onDraftTitle: () => {},
  onSaveTitle: () => {},
  onCancelEdit: () => {},
  onAskDelete: () => {},
  onConfirmDelete: () => {},
  onCancelDelete: () => {},
}

function liveTable(entries: [string, SessionStatusLike][]): SessionStatusSource & {
  update(next: [string, SessionStatusLike][]): void
} {
  let snapshot = new Map(entries)
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    update(next) {
      snapshot = new Map(next)
      for (const listener of [...listeners]) listener()
    },
  }
}

function render(node: React.ReactNode): HTMLDivElement {
  const host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => { root!.render(node) })
  return host
}

function activityOf(host: ParentNode, workId: string): string | null {
  return host.querySelector(`[data-work-id="${workId}"]`)?.getAttribute('data-activity') ?? null
}

describe('document list activity', () => {
  it('shows each live task state and a running count, then clears once the turn ends', async () => {
    const works = [
      doc('w-running', '正在写的稿', 's-run'),
      doc('w-waiting', '等你确认的稿', 's-wait'),
      doc('w-failed', '失败任务', 's-fail'),
      doc('w-unread', '新完成的稿', 's-unread'),
      doc('w-idle', '空闲稿', 's-idle'),
      doc('w-unbound', '无会话', undefined),
    ]
    const source = liveTable([
      ['s-run', { running: true, pendingInteraction: undefined, completionUnread: false, completionFailed: false }],
      ['s-wait', { running: false, pendingInteraction: { kind: 'question' }, completionUnread: false, completionFailed: false }],
      ['s-fail', { running: false, pendingInteraction: undefined, completionUnread: true, completionFailed: true }],
      ['s-unread', { running: false, pendingInteraction: undefined, completionUnread: true, completionFailed: false }],
      ['s-idle', { running: false, pendingInteraction: undefined, completionUnread: false, completionFailed: false }],
    ])
    const host = render(
      <DocList
        t={translate}
        works={works}
        controls={controls}
        canvas={false}
        loading={false}
        failed={false}
        statusSource={source}
        onOpen={() => {}}
        onCopy={async () => {}}
        onReload={() => {}}
      />,
    )

    expect(activityOf(host, 'w-running')).toBe('running')
    expect(activityOf(host, 'w-waiting')).toBe('waiting')
    expect(activityOf(host, 'w-failed')).toBe('failed')
    expect(activityOf(host, 'w-unread')).toBe('unread')
    expect(activityOf(host, 'w-idle')).toBe('idle')
    expect(activityOf(host, 'w-unbound')).toBe('idle')

    const textOf = (id: string) => host.querySelector(`[data-work-id="${id}"] .ms-doc-status`)?.textContent?.trim()
    expect(textOf('w-running')).toBe(zh.docActivityRunning)
    expect(textOf('w-waiting')).toBe(zh.docActivityWaiting)
    expect(textOf('w-failed')).toBe('')
    expect(textOf('w-unread')).toBe('')
    expect(textOf('w-idle')).toBe('')
    expect(textOf('w-unbound')).toBe('')
    expect(host.querySelector('.ms-doc-running-count')?.textContent).toContain('1')
    expect(host.querySelector('[data-work-id="w-running"] .ms-doc-status')?.getAttribute('aria-live')).toBe('polite')

    await act(async () => {
      source.update([
        ['s-run', { running: false, pendingInteraction: undefined, completionUnread: false, completionFailed: false }],
      ])
    })
    expect(activityOf(host, 'w-running')).toBe('idle')
    expect(textOf('w-running')).toBe('')
    expect(host.querySelector('.ms-doc-running-count')).toBeNull()
  })

  it('falls back to the session event window when the host publishes no status table', async () => {
    const entries: MirrorEntry[] = [{ type: 'event', event: { type: 'turn/start' } }]
    const done: MirrorEntry[] = [
      { type: 'event', event: { type: 'turn/start' } },
      { type: 'event', event: { type: 'turn/end' } },
    ]
    let notify = () => {}
    const mirror: MirrorPort = {
      exists: () => true,
      window: sessionId => sessionId === 's-run'
        ? { entries, hasMore: false, revision: entries.length }
        : { entries: done, hasMore: false, revision: done.length },
      subscribe: (_sessionId, listener) => {
        notify = listener
        return () => {}
      },
      prompt: vi.fn(async () => {}),
      cancel: vi.fn(async () => {}),
      loadOlder: vi.fn(async () => {}),
    }
    const host = render(
      <DocList
        t={translate}
        works={[doc('w-run', '运行中', 's-run'), doc('w-done', '已完成', 's-done')]}
        controls={controls}
        canvas={false}
        loading={false}
        failed={false}
        mirror={mirror}
        onOpen={() => {}}
        onCopy={async () => {}}
        onReload={() => {}}
      />,
    )
    expect(activityOf(host, 'w-run')).toBe('running')
    expect(activityOf(host, 'w-done')).toBe('idle')
    expect(host.querySelector('[data-work-id="w-run"] .ms-doc-status')?.textContent?.trim()).toBe(zh.docActivityRunning)
    expect(host.querySelector('[data-work-id="w-done"] .ms-doc-status')?.textContent?.trim()).toBe('')
    expect(host.querySelector('.ms-doc-running-count')?.textContent).toContain('1')

    await act(async () => {
      entries.push({ type: 'event', event: { type: 'turn/end' } })
      notify()
    })
    expect(activityOf(host, 'w-run')).toBe('idle')
    expect(host.querySelector('[data-work-id="w-run"] .ms-doc-status')?.textContent?.trim()).toBe('')
    expect(host.querySelector('.ms-doc-running-count')).toBeNull()
  })
})
