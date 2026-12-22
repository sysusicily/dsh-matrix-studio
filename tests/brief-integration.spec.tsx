// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { mediaEntries } from './capability-entries.ts'
import { studioStorage, writeStudioView } from '../src/shell/view-state.ts'
import type { AdapterOutcome } from '../src/shared/adapter.ts'
import { acceptPatch } from '../src/shared/patch.ts'
import {
  createBlock,
  newWork,
  withBrief,
  type BriefInput,
  type Evidence,
  type Work,
} from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const at = '2026-12-04T15:02:11.000Z'

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function emptyWork(): Work {
  const work = newWork('wx', 'wx1', '')
  work.sessionId = 'session-wx'
  return work
}

function workWithBody(): Work {
  const work = newWork('wx', 'wx1', '春季上新')
  work.sessionId = 'session-wx'
  work.blocks = [
    createBlock('title', 'title', '春季上新'),
    createBlock('p1', 'paragraph', '肩线低了八毫米。'),
  ]
  return work
}

function memoryApi(initial: Work[]): StudioApi & { works: Work[]; briefs: BriefInput[] } {
  const works = initial.map(work => structuredClone(work))
  const briefs: BriefInput[] = []
  const api = {
    works,
    briefs,
    async listWorks() {
      return { works: works.map(work => structuredClone(work)), errors: [] }
    },
    async createWork(channel) {
      const work = newWork(channel, `made-${works.length + 1}`, '')
      works.push(work)
      return structuredClone(work)
    },
    async ensureSession(workId) {
      const found = works.find(work => work.id === workId)
      if (found === undefined) throw new Error('missing work')
      return structuredClone(found)
    },
    async addEvidence(workId: string, evidence: Evidence) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const next = structuredClone(works[index])
      next.evidence = [...next.evidence, evidence]
      works[index] = next
      return structuredClone(next)
    },
    async saveBrief(workId, brief) {
      briefs.push(brief)
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      works[index] = withBrief(works[index], brief, at)
      return structuredClone(works[index])
    },
    async renameWork(workId, title) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      works[index] = { ...structuredClone(works[index]), title }
      return structuredClone(works[index])
    },
    async deleteWork() { /* unused */ },
    async acceptPatch(workId, patch) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const outcome = acceptPatch(works[index], patch)
      if (outcome.status === 'accepted') works[index] = outcome.work
      return outcome.status === 'accepted'
        ? { status: 'accepted' as const, work: structuredClone(outcome.work) }
        : outcome
    },
    async completeTurn() {
      return { prose: '', patches: [] }
    },
    async callAdapter(): Promise<AdapterOutcome> {
      return { status: 'ready', loggedIn: true, reason: 'ok' }
    },
  } satisfies Partial<StudioApi> & { works: Work[]; briefs: BriefInput[] }
  return api as unknown as StudioApi & { works: Work[]; briefs: BriefInput[] }
}

function mount(node: React.ReactNode): { host: HTMLDivElement; root: Root } {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  act(() => { root.render(node) })
  return { host, root }
}

async function flush(): Promise<void> {
  await act(async () => { await Promise.resolve() })
  await act(async () => { await Promise.resolve() })
}

async function openFirstWork(host: ParentNode, workId = 'wx1'): Promise<void> {
  const row = host.querySelector<HTMLButtonElement>(`[data-work-id="${workId}"]`)
  await act(async () => { row?.click(); await Promise.resolve() })
  await flush()
}

async function typeInto(element: HTMLInputElement | HTMLTextAreaElement | null, value: string): Promise<void> {
  await act(async () => {
    if (element === null) return
    const prototype = element instanceof HTMLTextAreaElement
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype
    const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set
    setter?.call(element, value)
    element.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function buttonNamed(host: ParentNode, name: string): HTMLButtonElement | undefined {
  return [...host.querySelectorAll('button')].find(button => button.textContent?.trim() === name)
}

describe('topic card inside the studio', () => {
  const roots: Root[] = []
  beforeEach(() => {
    studioStorage().clear()
    document.body.innerHTML = ''
    writeStudioView({
      space: { domain: 'media', channel: 'wx', page: 'create' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: {},
      canvasOpen: false,
    })
  })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
    studioStorage().clear()
  })

  it('opens the card on a WeChat work that has no body', async () => {
    const api = memoryApi([emptyWork()])
    const view = mount(<Studio t={translate} api={api} width={1200} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openFirstWork(view.host)
    expect(view.host.querySelector('[data-brief="open"]')).not.toBeNull()
  })

  it('saves a topic through the host api', async () => {
    const api = memoryApi([emptyWork()])
    const view = mount(<Studio t={translate} api={api} width={1200} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openFirstWork(view.host)
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="topic"]'), '春季上新')
    await act(async () => {
      buttonNamed(view.host, zh.briefSave)?.click()
      await Promise.resolve()
    })
    await flush()
    expect(api.briefs).toHaveLength(1)
    expect(api.briefs[0]?.topic).toBe('春季上新')
    expect(api.works[0]?.brief?.topic).toBe('春季上新')
  })

  it('collapses once the work has body text', async () => {
    const api = memoryApi([withBrief(workWithBody(), { topic: '春季上新' }, at)])
    const view = mount(<Studio t={translate} api={api} width={1200} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openFirstWork(view.host)
    expect(view.host.querySelector('[data-brief="collapsed"]')).not.toBeNull()
    expect(view.host.textContent).toContain('春季上新')
  })

  it('does not show the card for a Xiaohongshu work', async () => {
    const note = newWork('xhs', 'xhs1', '笔记')
    note.sessionId = 'session-xhs'
    note.blocks = [createBlock('title', 'title', '先量水槽')]
    const api = memoryApi([note])
    const view = mount(<Studio t={translate} api={api} width={1200} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    // Switch to Xiaohongshu before opening.
    const channel = view.host.querySelector<HTMLButtonElement>('[data-channel="xhs"]')
    await act(async () => { channel?.click(); await Promise.resolve() })
    await flush()
    await openFirstWork(view.host, 'xhs1')
    expect(view.host.querySelector('[data-brief]')).toBeNull()
  })
})
