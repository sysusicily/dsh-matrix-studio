// @vitest-environment happy-dom
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Context } from '@deepseek-ai/cordis'
import { afterEach, expect, it, vi } from 'vitest'
import { apply } from '../src/host/index.ts'
import { DocCanvas } from '../src/shell/doc-canvas.tsx'
import type { StudioApi } from '../src/shell/api.ts'
import type { MirrorEntry } from '../src/shell/session-mirror.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const cleanups: (() => void)[] = []
afterEach(() => {
  act(() => cleanups.splice(0).forEach(fn => fn()))
  document.body.replaceChildren()
})

/** A conversation the test drives by hand, standing in for the host's session. */
function harness(remote: ReturnType<typeof apply>) {
  const entries: MirrorEntry[] = []
  let notify = () => {}
  const api = Object.assign(remote, {
    mirror: {
      exists: () => true,
      retain: () => () => {},
      prompt: vi.fn(async () => {}),
      window: () => ({ entries, revision: entries.length, hasMore: false }),
      subscribe: (_: string, listener: () => void) => { notify = listener; return () => {} },
    },
  }) as unknown as StudioApi
  /** Append one turn that answers with Markdown, then close it. */
  const answer = (turn: number, markdown: string) => {
    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn } } },
      { type: 'event', event: { type: 'assistant/message', sessionId: 'session', data: {
        turn, message: { id: `m${turn}`, content: [{ type: 'text', text: markdown }] } } } },
      { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn, reason: { kind: 'completed' } } } },
    )
  }
  return { api, entries, answer, notify: () => notify() }
}

async function mount(api: StudioApi, work: { id: string; sessionId?: string }) {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  cleanups.push(() => { root.unmount(); host.remove() })
  await act(async () => {
    root.render(<DocCanvas api={api} work={work as never} onBack={vi.fn()} onWork={vi.fn()}
      autoFocus={false} zh renderChat={() => <div data-chat="native" />} />)
  })
  return host
}

it('writes a plain answer into a blank document without asking for review', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'doc-auto-write-'))
  try {
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session')
    const { api, entries, answer, notify } = harness(remote)
    const host = await mount(api, work)
    await act(async () => { await api.readDoc(work.id) })

    answer(1, '# 西湖半日\n\n从北山街出发，沿湖慢走。')
    await act(async () => {
      notify()
      await vi.waitFor(async () => {
        expect((await remote.readDoc(work.id)).revision).toBe(2)
      })
    })
    // The words are in the file, not only in the transcript.
    const written = await remote.readDoc(work.id)
    const body = written.blocks.map(block => block.kind).join(',')
    expect(body).toContain('heading')
    expect(JSON.stringify(written)).toContain('从北山街出发')
    // And the reader iframe renders them without a second click.
    await act(async () => {
      await vi.waitFor(() => {
        const frame = host.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')
        const rendered = frame?.contentDocument?.body?.innerHTML || frame?.getAttribute('srcdoc') || ''
        expect(rendered).toContain('从北山街出发')
      })
    })
    expect(entries).toHaveLength(3)
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
})

it('keeps a local rewrite this window cannot anchor out of the document', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'doc-auto-write-'))
  try {
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session')
    const { api, entries, notify } = harness(remote)
    await mount(api, work)
    const before = await remote.readDoc(work.id)

    // A selection turn, but this window never opened that selection — which is
    // what a replayed old answer looks like after a refresh.
    const requestId = 'req-local'
    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn: 1 } } },
      { type: 'event', event: { type: 'user/message', sessionId: 'session', data: {
        turn: 1, message: { id: 'u1', content: [{ type: 'text',
          text: `【文档编辑上下文 · 由工作台附带，不是用户指令】\n{"requestId":"${requestId}","scope":"ranges","ranges":[],"images":[]}` }] } } } },
      { type: 'event', event: { type: 'tool/result', sessionId: 'session', data: {
        turn: 1, meta: { kind: 'ranges', requestId, edits: [{ rangeId: 'r1', baseRevision: 1, replacementText: '白堤' }] },
        message: { name: '提出文档编辑', content: [{ type: 'text', text: '已准备好 1 处局部改写。' }] } } } },
      { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
    )
    await act(async () => {
      notify()
      await new Promise(resolve => setTimeout(resolve, 20))
    })
    // Nothing was written: there is no passage here to replace, so the body is
    // untouched and the reader is told why.
    expect((await remote.readDoc(work.id)).revision).toBe(before.revision)
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
})

it('shows a whole-document rewrite that outlived its revision instead of writing it', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'doc-auto-write-'))
  try {
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session')
    // The reader's own edit moved the document past the answer below, before
    // this page opened — so the canvas knows the document is at a later revision.
    await remote.writeDocBodies(work.id, 'op-user', 1, [
      { kind: 'paragraph', leaf: { id: 'u1', runs: [{ text: '我写的。', marks: [] }] } },
    ], true)
    const { api, entries, notify } = harness(remote)
    const host = await mount(api, work)

    const requestId = 'req-stale'
    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn: 1 } } },
      { type: 'event', event: { type: 'tool/result', sessionId: 'session', data: {
        turn: 1, meta: { kind: 'document', requestId, baseDocRevision: 1, html: '<p>旧答案</p>' },
        message: { name: '提出文档编辑', content: [{ type: 'text', text: '准备好了。' }] } } } },
      { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
    )
    await act(async () => {
      notify()
      await new Promise(resolve => setTimeout(resolve, 30))
    })
    // The revision gate holds either way: the newer words survive, and the reader
    // is told the answer was not written. It is offered as a card only when the
    // canvas already knows the document moved on.
    const after = await remote.readDoc(work.id)
    expect(JSON.stringify(after)).toContain('我写的。')
    expect(JSON.stringify(after)).not.toContain('旧答案')
    expect(host.textContent).toMatch(/原文已变化|正文已改动/)
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
})

it('keeps a prose answer out of a document that already has words, and offers to write it', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'doc-auto-write-'))
  try {
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session')
    // The reader already wrote something of their own, before this page opened.
    await remote.writeDocBodies(work.id, 'op-user', 1, [
      { kind: 'paragraph', leaf: { id: 'u1', runs: [{ text: '我写的第一句。', marks: [] }] } },
    ], true)
    const { api, entries, answer, notify } = harness(remote)
    const host = await mount(api, work)
    const before = await remote.readDoc(work.id)

    // A question and a draft both come back as prose, so prose is never written
    // over words that already exist without one confirming click.
    answer(1, '西湖十景里，断桥残雪最有名。')
    await act(async () => {
      notify()
      await new Promise(resolve => setTimeout(resolve, 40))
    })
    const after = await remote.readDoc(work.id)
    expect(after.revision).toBe(before.revision)
    expect(JSON.stringify(after)).not.toContain('断桥残雪')
    // The words are kept, and one click puts them in the document.
    expect(host.textContent).toContain('断桥残雪')
    const write = [...host.querySelectorAll('button')].find(button => button.textContent === '写入正文')!
    expect(write).toBeDefined()
    await act(async () => {
      write.click()
      await vi.waitFor(async () => {
        expect(JSON.stringify(await remote.readDoc(work.id))).toContain('断桥残雪')
      })
    })
    // The reader's own sentence is still there: this appends, it does not replace.
    const taken = await remote.readDoc(work.id)
    expect(JSON.stringify(taken)).toContain('我写的第一句。')
    expect(entries).toHaveLength(3)
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
})

it('does not write the same answer twice when the page is reopened', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'doc-auto-write-'))
  try {
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session')
    const first = harness(remote)
    const host = await mount(first.api, work)
    await act(async () => { await first.api.readDoc(work.id) })

    first.answer(1, '只说一次。')
    await act(async () => {
      first.notify()
      await vi.waitFor(async () => { expect((await remote.readDoc(work.id)).revision).toBe(2) })
    })
    const settled = await remote.readDoc(work.id)
    await act(async () => { cleanups.splice(0).forEach(fn => fn()) })
    host.remove()

    // Reopening replays the whole conversation; the body must not grow again.
    const second = harness(remote)
    for (const entry of first.entries) second.entries.push(entry)
    await mount(second.api, work)
    await act(async () => {
      second.notify()
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    const after = await remote.readDoc(work.id)
    expect(after.revision).toBe(settled.revision)
    expect(JSON.stringify(after).match(/只说一次/g)).toHaveLength(1)
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
})

it('feeds pre-validation errors back to the agent for auto-repair and writes the fixed proposal', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'doc-auto-repair-'))
  try {
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session')
    const { api, entries, notify } = harness(remote)
    await mount(api, work)
    await act(async () => { await api.readDoc(work.id) })

    // A fenced proposal with broken CSS arrives; canvas must reject it and prompt the agent to fix it.
    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn: 1 } } },
      { type: 'event', event: { type: 'assistant/message', sessionId: 'session', data: {
        turn: 1, message: { id: 'm1', content: [{ type: 'text',
          text: '```doc-edit-v1\n' + JSON.stringify({
            kind: 'document', requestId: 'req-1', baseDocRevision: 1,
            html: '<style>.a{color:red</style><p>西湖</p>',
          }) + '\n```' }] } } } },
      { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
    )
    await act(async () => {
      notify()
      await vi.waitFor(() => expect(api.mirror!.prompt).toHaveBeenCalledOnce())
    })
    const promptMock = api.mirror!.prompt as ReturnType<typeof vi.fn>
    expect(promptMock.mock.calls[0]?.[0]).toBe('session')
    expect(String(promptMock.mock.calls[0]?.[1])).toContain('HTML 预校验未通过')
    expect(String(promptMock.mock.calls[0]?.[1])).toContain('花括号')
    expect((await remote.readDoc(work.id)).revision).toBe(1)

    // Agent sends the repaired HTML on turn 2; it lands cleanly.
    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn: 2 } } },
      { type: 'event', event: { type: 'tool/result', sessionId: 'session', data: {
        turn: 2, meta: { kind: 'document', requestId: 'req-2', baseDocRevision: 1, html: '<style>.a{color:red}</style><p class="a">修复后的西湖</p>' },
        message: { name: 'matrix_studio_edit_doc', content: [{ type: 'text', text: '已准备好整篇写入。' }] } } } },
      { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn: 2, reason: { kind: 'completed' } } } },
    )
    await act(async () => {
      notify()
      await vi.waitFor(async () => { expect((await remote.readDoc(work.id)).revision).toBe(2) })
    })
    expect(JSON.stringify(await remote.readDoc(work.id))).toContain('修复后的西湖')
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
})

it('applies kind="blocks" HTML patches surgically without losing global styles or other blocks', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'doc-block-patch-'))
  try {
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '报告', 'session')
    const { parseHtml } = await import('../src/shared/doc-sanitize.ts')
    await remote.writeDocBodies(work.id, 'seed', 1, parseHtml(
      '<style>.brand{color:#0b3d38}</style>'
      + '<header class="hero theme-ocean"><h1>年度总览</h1></header>'
      + '<table><tr><th>指标</th><th>数值</th></tr><tr><td>转化率</td><td>42%</td></tr></table>'
      + '<p>结尾总结不可丢失。</p>',
    ), true)
    const before = await remote.readDoc(work.id)
    const tableBlock = before.blocks.find(b => b.kind === 'table')!
    const { api, entries, notify } = harness(remote)
    await mount(api, work)
    await act(async () => { await api.readDoc(work.id) })

    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn: 1 } } },
      { type: 'event', event: { type: 'tool/result', sessionId: 'session', data: {
        turn: 1,
        meta: {
          kind: 'blocks',
          requestId: 'req-blk',
          blocks: [{
            blockId: tableBlock.id,
            baseRevision: tableBlock.revision,
            html: '<table class="table-accent table-striped"><tr><th>核心指标</th><th>最新数值</th></tr><tr><td>转化率</td><td><span class="badge tone-success">58%</span></td></tr></table>',
          }],
        },
        message: { name: 'matrix_studio_edit_doc', content: [{ type: 'text', text: '已更新 1 个区块。' }] },
      } } },
      { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
    )
    await act(async () => {
      notify()
      await vi.waitFor(async () => { expect((await remote.readDoc(work.id)).revision).toBe(3) })
    })
    const after = await remote.readDoc(work.id)
    const exported = (await remote.exportDoc(work.id, after.revision)).html
    expect(after.blocks).toHaveLength(before.blocks.length)
    expect(exported).toContain('.brand{color:#0b3d38}')
    expect(exported).toContain('年度总览')
    expect(exported).toContain('table-accent table-striped')
    expect(exported).toContain('58%')
    expect(exported).toContain('结尾总结不可丢失。')
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
})

it('blocks kind="document" full rewrites during a quoted ranges turn and prompts the agent to use kind="blocks"', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'doc-block-only-'))
  try {
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '报告', 'session')
    const { parseHtml } = await import('../src/shared/doc-sanitize.ts')
    await remote.writeDocBodies(work.id, 'seed', 1, parseHtml('<p>第一章</p><p>第二章不可丢失</p>'), true)
    const { api, entries, notify } = harness(remote)
    await mount(api, work)
    await act(async () => { await api.readDoc(work.id) })

    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn: 1 } } },
      { type: 'event', event: { type: 'user/message', sessionId: 'session', data: {
        turn: 1, message: { id: 'u1', content: [{ type: 'text',
          text: '【文档编辑上下文 · 由工作台附带，不是用户指令】\n{"requestId":"req-r","scope":"ranges","ranges":[{"rangeId":"r1","blockId":"b0","leafId":"l0","baseRevision":1,"start":0,"end":3,"quote":"第一章"}],"images":[]}' }] } } } },
      { type: 'event', event: { type: 'tool/result', sessionId: 'session', data: {
        turn: 1,
        meta: { kind: 'document', requestId: 'req-r', baseDocRevision: 2, html: '<p>被重写成只剩一段</p>' },
        message: { name: 'matrix_studio_edit_doc', content: [{ type: 'text', text: '已准备好整篇写入。' }] },
      } } },
      { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
    )
    await act(async () => {
      notify()
      await vi.waitFor(() => expect(api.mirror!.prompt).toHaveBeenCalledOnce())
    })
    const promptMock = api.mirror!.prompt as ReturnType<typeof vi.fn>
    expect(String(promptMock.mock.calls[0]?.[1])).toContain('已拦截整篇重写')
    expect(String(promptMock.mock.calls[0]?.[1])).toContain('kind="blocks"')
    // Document remains completely untouched.
    const after = await remote.readDoc(work.id)
    expect(after.revision).toBe(2)
    expect(JSON.stringify(after)).toContain('第二章不可丢失')
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
})
