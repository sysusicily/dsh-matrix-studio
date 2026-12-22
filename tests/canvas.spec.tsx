// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { mediaEntries } from './capability-entries.ts'
import { studioStorage, writeStudioView } from '../src/shell/view-state.ts'
import { acceptPatch, type Selection, type TurnResult } from '../src/shared/patch.ts'
import { createBlock, createPatch, newWork, type Evidence, type Patch, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function xhsWork(): Work {
  const work = newWork('xhs', 'xhs1', '先量水槽')
  work.sessionId = 'session-xhs'
  work.blocks = [
    createBlock('cover', 'cover', ''),
    createBlock('title', 'title', '先量水槽，再谈除菌'),
    createBlock('p1', 'paragraph', '洗碗机难用，常常是尺寸和碗型没对上。'),
    createBlock('p2', 'paragraph', '除菌可以后比。'),
    createBlock('tags', 'tags', '#洗碗机 #厨房'),
  ]
  return work
}

function wxWork(): Work {
  const work = newWork('wx', 'wx1', '挑洗碗机')
  work.sessionId = 'session-wx'
  work.blocks = [
    createBlock('cover', 'cover', ''),
    createBlock('title', 'title', '给家里挑洗碗机，先把水槽量完'),
    createBlock('digest', 'digest', '封面由你上传。'),
    createBlock('p1', 'paragraph', '很多家庭买回去才发现嵌入宽度不够。'),
  ]
  return work
}

function memoryApi(initial: Work[], reply: () => TurnResult): StudioApi & { works: Work[]; accepts: number; turns: number } {
  const works = initial.map(work => structuredClone(work))
  const api = {
    works,
    accepts: 0,
    turns: 0,
    async listWorks() {
      return { works: works.map(work => structuredClone(work)), errors: [] }
    },
    async createWork() {
      throw new Error('unused')
    },
    async ensureSession(workId: string) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      if (works[index].sessionId !== undefined) return structuredClone(works[index])
      const next = { ...structuredClone(works[index]), sessionId: `session-${workId}` }
      works[index] = next
      return structuredClone(next)
    },
    async addEvidence(workId: string, evidence: Evidence) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const next = { ...structuredClone(works[index]), evidence: [...works[index].evidence, evidence] }
      works[index] = next
      return structuredClone(next)
    },
    async renameWork(workId: string, title: string) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const next = { ...structuredClone(works[index]), title: title.trim() }
      works[index] = next
      return structuredClone(next)
    },
    async deleteWork() {
      throw new Error('unused')
    },
    async acceptPatch(workId: string, patch: Patch) {
      api.accepts += 1
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const outcome = acceptPatch(works[index], patch)
      if (outcome.status === 'accepted') works[index] = outcome.work
      return outcome.status === 'accepted'
        ? { status: 'accepted' as const, work: structuredClone(outcome.work) }
        : outcome
    },
    async completeTurn(_workId: string, _text: string, _selection: Selection | undefined) {
      api.turns += 1
      return reply()
    },
    async callAdapter() {
      return { status: 'unavailable' as const, reason: 'adapter-unavailable' }
    },
  }
  return api as unknown as StudioApi & { works: Work[]; accepts: number; turns: number }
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
}

function buttonNamed(host: ParentNode, name: string): HTMLButtonElement | undefined {
  return [...host.querySelectorAll('button')].find(button => button.textContent?.trim() === name)
}

async function click(button: HTMLButtonElement | undefined): Promise<void> {
  await act(async () => {
    button?.click()
    await Promise.resolve()
  })
}

/** Open a channel work. A restored canvas is already on that work, so the row is absent. */
async function openWork(host: ParentNode, channel: string, workId: string): Promise<void> {
  const row = () => host.querySelector(`[data-work-id="${workId}"]`) as HTMLButtonElement | null
  if (row() === null) await click(buttonNamed(host, channel))
  const found = row()
  if (found !== null) await click(found)
}

async function typeText(area: HTMLTextAreaElement | null, value: string): Promise<void> {
  await act(async () => {
    if (area === null) return
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
    setter?.call(area, value)
    area.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('creation canvas', () => {
  const roots: Root[] = []
  beforeEach(() => {
    studioStorage().clear()
    writeStudioView({
      space: { domain: 'media', channel: 'wx', page: 'create' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: {},
      canvasOpen: false,
    })
  })
  afterEach(() => {
    for (const root of roots) act(() => { root.unmount() })
    roots.length = 0
    document.body.innerHTML = ''
    studioStorage().clear()
  })

  it('renders each channel from its blocks and does not write the work', async () => {
    const api = memoryApi([xhsWork(), wxWork()], () => ({ prose: '', patches: [], unavailable: 'no-work-turn' }))
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openWork(view.host, '小红书', 'xhs1')
    const xhs = view.host.querySelector('[data-layout="xhs"]')
    expect(xhs?.querySelector('[data-kind="cover"]')).toBeTruthy()
    expect(xhs?.querySelector('[data-block-id="title"]')?.textContent).toBe('先量水槽，再谈除菌')
    expect(xhs?.querySelector('[data-block-id="p1"]')?.textContent).toContain('尺寸和碗型')
    expect(xhs?.querySelector('[data-block-id="tags"]')?.textContent).toBe('#洗碗机 #厨房')
    expect(xhs?.querySelector('[data-kind="digest"]')).toBeNull()
    expect(api.accepts).toBe(0)
    expect(api.turns).toBe(0)
    await act(async () => { view.root.unmount() })
    roots.pop()
    const again = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(again.root)
    await flush()
    await openWork(again.host, '小红书', 'xhs1')
    expect(again.host.querySelector('[data-block-id="p1"]')?.textContent).toContain('尺寸和碗型')
    expect(again.host.querySelector('[data-block-id="p1"]')?.getAttribute('data-revision')).toBe('1')
    expect(again.host.querySelector('[data-bound-session]')?.getAttribute('data-bound-session')).toBe('session-xhs')
    expect(again.host.querySelector('[data-bound-session]')?.textContent).toContain('session-xhs')
    await openWork(again.host, '公众号', 'wx1')
    const wx = again.host.querySelector('[data-layout="wx"]')
    expect(wx?.querySelector('[data-kind="cover"]')).toBeTruthy()
    expect(wx?.querySelector('[data-block-id="title"]')?.textContent).toContain('水槽量完')
    expect(wx?.querySelector('[data-block-id="digest"]')?.textContent).toBe('封面由你上传。')
    expect(wx?.querySelector('[data-block-id="p1"]')?.textContent).toContain('嵌入宽度')
    expect(wx?.querySelector('[data-kind="tags"]')).toBeNull()
    expect(api.works[0].blocks[2].revision).toBe(1)
    expect(api.accepts).toBe(0)
  })

  it('attaches the selected block to the next turn and drops it after clear', async () => {
    const seen: Array<Selection | undefined> = []
    const api = memoryApi([xhsWork()], () => ({ prose: '先看水槽。', patches: [] }))
    api.completeTurn = async (_workId, _text, selection) => {
      seen.push(selection)
      return { prose: '先看水槽。', patches: [] }
    }
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openWork(view.host, '小红书', 'xhs1')
    await click(view.host.querySelector('[data-block-id="p1"]') as HTMLButtonElement)
    const quote = view.host.querySelector('[data-selection="p1"]')
    expect(quote?.getAttribute('data-quote')).toContain('尺寸和碗型')
    expect(quote?.getAttribute('data-revision')).toBe('1')
    await typeText(view.host.querySelector('textarea'), '这段再口语一点')
    await click(buttonNamed(view.host, '调整这段'))
    await flush()
    expect(seen[0]).toEqual({
      blockId: 'p1',
      quote: '洗碗机难用，常常是尺寸和碗型没对上。',
      revision: 1,
    })
    expect(view.host.querySelector('[data-role="user"]')?.getAttribute('data-line-block')).toBe('p1')
    await click(buttonNamed(view.host, '清除'))
    expect(view.host.querySelector('[data-selection="none"]')).toBeTruthy()
    await click(buttonNamed(view.host, '调整这段'))
    await flush()
    expect(seen[1]).toBeUndefined()
    expect(view.host.querySelectorAll('[data-role="user"]')[1]?.getAttribute('data-line-block')).toBe('')
    expect(view.host.querySelector('[data-role="assistant"]')?.textContent).toBe('先看水槽。')
    expect(view.host.querySelector('[data-block-id="p1"]')?.getAttribute('data-revision')).toBe('1')
    expect(api.works[0].blocks.find(block => block.id === 'p1')?.text).toContain('尺寸和碗型')
    expect(view.host.querySelector('textarea')?.value).toBe('这段再口语一点')
  })

  it('shows one patch beside the selected block, accepts it, and leaves a rejection unchanged', async () => {
    const api = memoryApi([xhsWork()], () => ({ prose: '', patches: [] }))
    api.completeTurn = async () => ({
      prose: '',
      patches: [createPatch('p1', 1, '别一上来比功能。先看水槽塞不塞得下。')],
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openWork(view.host, '小红书', 'xhs1')
    await click(view.host.querySelector('[data-block-id="p1"]') as HTMLButtonElement)
    await typeText(view.host.querySelector('textarea'), '这段再口语一点')
    await click(buttonNamed(view.host, '调整这段'))
    await flush()
    const suggestion = view.host.querySelector('[data-suggest="p1"]')
    expect(suggestion?.getAttribute('data-state')).toBe('pending')
    expect(suggestion?.textContent).toContain('别一上来比功能')
    expect(view.host.querySelector('[data-suggest="title"]')).toBeNull()
    expect(view.host.querySelector('[data-block-id="p1"]')?.textContent).toContain('尺寸和碗型')
    await click(view.host.querySelector('[data-action="accept"][data-block-id="p1"]') as HTMLButtonElement)
    await flush()
    expect(view.host.querySelector('[data-block-id="p1"]')?.textContent).toContain('塞不塞得下')
    expect(view.host.querySelector('[data-block-id="p1"]')?.getAttribute('data-revision')).toBe('2')
    expect(view.host.querySelector('[data-suggest="p1"]')).toBeNull()
    expect(api.works[0].blocks.find(block => block.id === 'p1')).toMatchObject({ revision: 2, text: '别一上来比功能。先看水槽塞不塞得下。' })
    await act(async () => { view.root.unmount() })
    roots.pop()

    const rejected = memoryApi([xhsWork()], () => ({ prose: '', patches: [createPatch('p1', 1, '不该写入')] }))
    rejected.completeTurn = async () => ({ prose: '', patches: [createPatch('p1', 1, '不该写入')] })
    const second = mount(<Studio t={translate} api={rejected} width={900} entries={mediaEntries} />)
    roots.push(second.root)
    await flush()
    await openWork(second.host, '小红书', 'xhs1')
    await click(second.host.querySelector('[data-block-id="p1"]') as HTMLButtonElement)
    await typeText(second.host.querySelector('textarea'), '换一版')
    await click(buttonNamed(second.host, '调整这段'))
    await flush()
    await click(second.host.querySelector('[data-action="reject"][data-block-id="p1"]') as HTMLButtonElement)
    expect(second.host.querySelector('[data-suggest="p1"]')).toBeNull()
    expect(second.host.querySelector('[data-block-id="p1"]')?.textContent).toContain('尺寸和碗型')
    expect(second.host.querySelector('[data-block-id="p1"]')?.getAttribute('data-revision')).toBe('1')
    expect(rejected.accepts).toBe(0)
    expect(rejected.works[0].blocks.find(block => block.id === 'p1')?.revision).toBe(1)

    const many = memoryApi([xhsWork()], () => ({ prose: '', patches: [] }))
    many.completeTurn = async () => ({
      prose: '',
      patches: [createPatch('p2', 1, '不该出现'), createPatch('p1', 1, '只显示这一条')],
    })
    const third = mount(<Studio t={translate} api={many} width={900} entries={mediaEntries} />)
    roots.push(third.root)
    await flush()
    await openWork(third.host, '小红书', 'xhs1')
    await click(third.host.querySelector('[data-block-id="p1"]') as HTMLButtonElement)
    await typeText(third.host.querySelector('textarea'), '只改这段')
    await click(buttonNamed(third.host, '调整这段'))
    await flush()
    expect(third.host.querySelector('[data-suggest="p1"]')?.textContent).toContain('只显示这一条')
    expect(third.host.querySelector('[data-suggest="p2"]')).toBeNull()

    const staleApi = memoryApi([xhsWork()], () => ({ prose: '', patches: [createPatch('p1', 2, '对着旧修订号')] }))
    const fourth = mount(<Studio t={translate} api={staleApi} width={900} entries={mediaEntries} />)
    roots.push(fourth.root)
    await flush()
    await openWork(fourth.host, '小红书', 'xhs1')
    await click(fourth.host.querySelector('[data-block-id="p1"]') as HTMLButtonElement)
    await typeText(fourth.host.querySelector('textarea'), '过期的改法')
    await click(buttonNamed(fourth.host, '调整这段'))
    await flush()
    expect(fourth.host.querySelector('[data-suggest="p1"]')?.getAttribute('data-state')).toBe('stale')
    await click(fourth.host.querySelector('[data-action="accept"][data-block-id="p1"]') as HTMLButtonElement)
    await flush()
    expect(fourth.host.textContent).toContain('已经过期')
    expect(fourth.host.querySelector('[data-block-id="p1"]')?.textContent).toContain('尺寸和碗型')
    expect(fourth.host.querySelector('[data-block-id="p1"]')?.getAttribute('data-revision')).toBe('1')
    expect(staleApi.works[0].blocks.find(block => block.id === 'p1')?.text).toContain('尺寸和碗型')
  })

  it('keeps both patches when nothing is selected and accepts only the one that is clicked', async () => {
    const api = memoryApi([xhsWork()], () => ({ prose: '', patches: [] }))
    api.completeTurn = async () => ({
      prose: '',
      patches: [
        createPatch('p1', 1, '先看水槽塞不塞得下。'),
        createPatch('p2', 1, '除菌放到后面。'),
      ],
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openWork(view.host, '小红书', 'xhs1')
    await typeText(view.host.querySelector('textarea'), '整篇再收一点')
    await click(buttonNamed(view.host, '调整这段'))
    await flush()
    expect(view.host.querySelector('[data-selection="none"]')).toBeTruthy()
    expect(view.host.querySelector('[data-suggest="p1"]')?.textContent).toContain('塞不塞得下')
    expect(view.host.querySelector('[data-suggest="p2"]')?.textContent).toContain('除菌放到后面')
    await click(view.host.querySelector('[data-action="accept"][data-block-id="p1"]') as HTMLButtonElement)
    await flush()
    expect(view.host.querySelector('[data-block-id="p1"]')?.textContent).toContain('塞不塞得下')
    expect(view.host.querySelector('[data-block-id="p1"]')?.getAttribute('data-revision')).toBe('2')
    expect(view.host.querySelector('[data-suggest="p1"]')).toBeNull()
    expect(view.host.querySelector('[data-suggest="p2"]')?.textContent).toContain('除菌放到后面')
    expect(view.host.querySelector('[data-block-id="p2"]')?.getAttribute('data-revision')).toBe('1')
    expect(api.works[0].blocks.find(block => block.id === 'p1')?.revision).toBe(2)
    expect(api.works[0].blocks.find(block => block.id === 'p2')).toMatchObject({ revision: 1, text: '除菌可以后比。' })
    expect(api.accepts).toBe(1)
  })
})
