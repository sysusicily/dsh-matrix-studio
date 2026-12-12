// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { DocChatBody, DocChatSeat } from '../src/shell/doc-chat.tsx'
import { chatFor } from '../src/shell/doc-chat-bridge.ts'
import { selectionContext, selectionTurn } from '../src/shell/doc-context.ts'
import type { DocDocument } from '../src/shared/doc.ts'
import { latestWrite } from '../src/shell/chat-proposals.ts'
import type { MirrorEntry } from '../src/shell/session-mirror.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const cleanups: (() => void)[] = []
afterEach(() => { act(() => cleanups.splice(0).forEach(fn => fn())); document.body.replaceChildren() })

function mount(node: React.ReactNode) {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  cleanups.push(() => { root.unmount(); host.remove() })
  act(() => root.render(node))
  return host
}

const doc: DocDocument = {
  workId: 'work', lang: 'zh', schemaVersion: 1, epoch: 1, revision: 4, updatedAt: '', format: 'html',
  blocks: [{ id: 'b', kind: 'paragraph', author: 'human', revision: 3, updatedAt: '',
    leaf: { id: 'l', runs: [{ text: '西湖日落', marks: [] }] } }],
}

it('keeps one native session reference for the column and releases it on unmount', () => {
  const release = vi.fn()
  const retain = vi.fn(() => ({ release }))
  const host = mount(<DocChatSeat workId="work" sessionId="session" zh retain={retain}
    renderSlot={() => <p>native body</p>}
    SessionProvider={({ children }) => <>{children}</>} />)
  expect(retain).toHaveBeenCalledWith('session')
  expect(host.textContent).toContain('native body')
  act(() => cleanups.splice(0).forEach(fn => fn()))
  expect(release).toHaveBeenCalledOnce()
})

it('says so, without a reference, when the host has no conversation surface', () => {
  const host = mount(<DocChatSeat workId="work" sessionId="session" zh />)
  expect(host.textContent).toContain('当前宿主没有会话界面')
})

it('writes the selection into the native composer instead of sending anything', () => {
  let draft = '把这段改得更克制'
  const setDraft = vi.fn((text: string) => { draft = text })
  const addAttachments = vi.fn(() => true)
  const stage = vi.fn(() => ['draft-1'])
  const useInput = (selector: (state: { draft: string }) => string) => selector({ draft })
  mount(<DocChatBody workId="bridge" zh sessionId="session" useInput={useInput} stage={stage}
    inputActions={{ setDraft, addAttachments }} renderFactorySlot={() => <div data-native="" />} />)
  const bridge = chatFor('bridge')
  expect(bridge.append('【文档编辑上下文】引用 1')).toBe(true)
  expect(setDraft).toHaveBeenCalledWith('把这段改得更克制\n\n【文档编辑上下文】引用 1')
  const file = new File(['a'], 'a.png', { type: 'image/png' })
  expect(bridge.attach([file])).toBe(true)
  expect(stage).toHaveBeenCalledWith('session', [file])
  expect(addAttachments).toHaveBeenCalledWith(['draft-1'])
})

it('appends a context that replaced a sent one instead of dropping it', () => {
  let draft = ''
  const actions = { setDraft: vi.fn((text: string) => { draft = text }), addAttachments: vi.fn(() => true) }
  const useInput = (selector: (state: { draft: string }) => string) => selector({ draft })
  mount(<DocChatBody workId="sent" zh sessionId="session" useInput={useInput}
    inputActions={actions} renderFactorySlot={() => null} />)
  chatFor('sent').replace('【旧上下文】', '【新上下文】')
  expect(actions.setDraft).toHaveBeenCalledWith('【新上下文】')
})

it('describes the selection as conversation context, with the tool the model must call', () => {
  const turn = selectionTurn(doc, 'work', 'session', [{
    rangeId: 'r1', blockId: 'b', leafId: 'l', baseRevision: 3, start: 0, end: 2, quote: '西湖',
  }], [])
  expect(turn.scope.mode).toBe('ranges')
  const text = selectionContext(turn)
  expect(text).toContain('文档编辑上下文')
  expect(text).toContain('matrix_studio_edit_doc')
  expect(text).toContain('r1')
  expect(text).toContain(turn.requestId)
})

it('reads a tool result out of the closed turn that produced it', () => {
  const proposal = { kind: 'document', requestId: 'req', baseDocRevision: 4, html: '<p>新</p>' }
  const entries: MirrorEntry[] = [
    { type: 'event', event: { type: 'turn/start', seq: 1, sessionId: 'session', data: { turn: 1 } } },
    { type: 'event', event: { type: 'tool/result', seq: 2, sessionId: 'session',
      data: { turn: 1, toolName: 'matrix_studio_edit_doc', result: proposal } } },
    { type: 'event', event: { type: 'turn/end', seq: 3, sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
  ]
  expect(latestWrite(entries, 'session')).toMatchObject({ kind: 'proposal', proposal })
  // Another conversation's turn is not ours to read.
  expect(latestWrite(entries, 'other')).toBeUndefined()
  // A failed call is not a proposal.
  const failed: MirrorEntry[] = [...entries.slice(0, 2), { type: 'event', event: { type: 'turn/end', seq: 3, sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } }]
  failed[1] = { type: 'event', event: { type: 'tool/result', seq: 2, sessionId: 'session',
    data: { turn: 1, isError: true, toolName: 'matrix_studio_edit_doc', result: proposal } } }
  expect(latestWrite(failed, 'session')).toBeUndefined()
})

it('reads the proposal a host carries in the tool result meta', () => {
  const proposal = { kind: 'ranges', requestId: 'req', edits: [
    { rangeId: 'r1', baseRevision: 2, replacementText: '白堤' },
  ] }
  const entries: MirrorEntry[] = [
    { type: 'event', event: { type: 'turn/start', seq: 1, sessionId: 'session', data: { turn: 2 } } },
    { type: 'event',
      event: { type: 'tool/result', seq: 3, sessionId: 'session', data: {
        turn: 2, meta: proposal,
        message: { content: [{ type: 'text', text: '已准备好 1 处局部改写。' }], name: 'matrix_studio_edit_doc' },
      } } },
    { type: 'event', event: { type: 'turn/end', seq: 4, sessionId: 'session', data: { turn: 2, reason: { kind: 'completed' } } } },
  ]
  expect(latestWrite(entries, 'session')).toMatchObject({ kind: 'proposal', proposal })
})

it('reads a real host tool/result carrying data.meta without toolName, and wins over summary prose', () => {
  const proposal = { kind: 'document', requestId: 'req-real', baseDocRevision: 1, html: '<h1>标题</h1><p>完整正文</p>' }
  const entries: MirrorEntry[] = [
    { type: 'event', event: { type: 'turn/start', seq: 1, sessionId: 'session', data: { turn: 1 } } },
    { type: 'event', event: { type: 'tool/result', seq: 2, sessionId: 'session', data: {
      turn: 1,
      step: 1,
      meta: proposal,
      message: {
        role: 'tool',
        toolCallId: 'call_1',
        source: { kind: 'tool', callId: 'call_1' },
        content: [{ type: 'text', text: '已按当前正文（v1）准备好整篇写入。' }],
      },
    } } },
    { type: 'event', event: { type: 'assistant/message', seq: 3, sessionId: 'session', data: {
      turn: 1,
      message: { id: 'm1', content: [{ type: 'text', text: '我已按要求写完文章。' }] },
    } } },
    { type: 'event', event: { type: 'turn/end', seq: 4, sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
  ]
  expect(latestWrite(entries, 'session')).toMatchObject({ kind: 'proposal', proposal })

  // A failed tool/result with error must never be applied.
  const errored: MirrorEntry[] = [...entries]
  errored[1] = { type: 'event', event: { type: 'tool/result', seq: 2, sessionId: 'session', data: {
    turn: 1,
    step: 1,
    meta: proposal,
    error: { name: 'DocProposalError', code: 'DOC_PROPOSAL_INVALID' },
    message: { role: 'tool', toolCallId: 'call_1', isError: true, source: { kind: 'tool', callId: 'call_1' }, content: [] },
  } } }
  expect(latestWrite(errored, 'session')).toEqual({ kind: 'answer', key: 'answer:m1', text: '我已按要求写完文章。' })
})

it('reads a host tool/call with JSON-stringified arguments when tool/result is absent, unless the call failed', () => {
  const proposal = { kind: 'document', requestId: 'req-call', baseDocRevision: 1, html: '<p>正文</p>' }
  const entries: MirrorEntry[] = [
    { type: 'event', event: { type: 'turn/start', seq: 1, sessionId: 'session', data: { turn: 1 } } },
    { type: 'event', event: { type: 'tool/call', seq: 2, sessionId: 'session', data: {
      turn: 1, step: 1, callId: 'call_2', name: 'matrix_studio_edit_doc', arguments: JSON.stringify(proposal),
    } } },
    { type: 'event', event: { type: 'turn/end', seq: 3, sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
  ]
  expect(latestWrite(entries, 'session')).toMatchObject({ kind: 'proposal', proposal })

  const failed: MirrorEntry[] = [
    entries[0]!,
    entries[1]!,
    { type: 'event', event: { type: 'tool/result', seq: 3, sessionId: 'session', data: {
      turn: 1, step: 1, error: { name: 'Error', code: 'FAILED' },
      message: { role: 'tool', toolCallId: 'call_2', isError: true, source: { kind: 'tool', callId: 'call_2' }, content: [] },
    } } },
    entries[2]!,
  ]
  expect(latestWrite(failed, 'session')).toBeUndefined()
})

it('takes the answer of a closed turn when the model wrote prose instead of calling the tool', () => {
  const entries: MirrorEntry[] = [
    { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn: 1 } } },
    { type: 'event', event: { type: 'assistant/message', sessionId: 'session', data: {
      message: { id: 'm1', content: [{ type: 'text', text: '# 西湖\n\n半日漫游。' }] } } } },
    { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
  ]
  expect(latestWrite(entries, 'session')).toEqual({ kind: 'answer', key: 'answer:m1', text: '# 西湖\n\n半日漫游。' })
})

it('ignores a turn that has not closed, and one that was stopped', () => {
  const streaming: MirrorEntry[] = [
    { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn: 1 } } },
    { type: 'event', event: { type: 'assistant/message', sessionId: 'session', data: {
      message: { id: 'm1', content: [{ type: 'text', text: '写到一半' }] } } } },
  ]
  expect(latestWrite(streaming, 'session')).toBeUndefined()
  const stopped: MirrorEntry[] = [...streaming,
    { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn: 1, reason: { kind: 'cancelled' } } } },
  ]
  expect(latestWrite(stopped, 'session')).toBeUndefined()
})

it('reads the fallback fence when a host has no tool registry', () => {
  const proposal = { kind: 'document', requestId: 'req', baseDocRevision: 2, html: '<p>文</p>' }
  const entries: MirrorEntry[] = [
    { type: 'event', event: { type: 'turn/start', sessionId: 'session', data: { turn: 1 } } },
    { type: 'event', event: { type: 'assistant/message', sessionId: 'session', data: {
      message: { id: 'm1', content: [{ type: 'text', text: `写好了。\n\`\`\`doc-edit-v1\n${JSON.stringify(proposal)}\n\`\`\`` }] } } } },
    { type: 'event', event: { type: 'turn/end', sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
  ]
  expect(latestWrite(entries, 'session')).toMatchObject({ kind: 'proposal', proposal })
})

it('reads a real host tool/result carrying data.meta without toolName, and wins over summary prose', () => {
  const proposal = { kind: 'document', requestId: 'req-real', baseDocRevision: 1, html: '<h1>标题</h1><p>完整正文</p>' }
  const entries: MirrorEntry[] = [
    { type: 'event', event: { type: 'turn/start', seq: 1, sessionId: 'session', data: { turn: 1 } } },
    { type: 'event', event: { type: 'tool/result', seq: 2, sessionId: 'session', data: {
      turn: 1,
      step: 1,
      meta: proposal,
      message: {
        role: 'tool',
        toolCallId: 'call_1',
        source: { kind: 'tool', callId: 'call_1' },
        content: [{ type: 'text', text: '已按当前正文（v1）准备好整篇写入。' }],
      },
    } } },
    { type: 'event', event: { type: 'assistant/message', seq: 3, sessionId: 'session', data: {
      turn: 1,
      message: { id: 'm1', content: [{ type: 'text', text: '我已按要求写完文章。' }] },
    } } },
    { type: 'event', event: { type: 'turn/end', seq: 4, sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
  ]
  expect(latestWrite(entries, 'session')).toMatchObject({ kind: 'proposal', proposal })

  // A failed tool/result with error must never be applied.
  const errored: MirrorEntry[] = [...entries]
  errored[1] = { type: 'event', event: { type: 'tool/result', seq: 2, sessionId: 'session', data: {
    turn: 1,
    step: 1,
    meta: proposal,
    error: { name: 'DocProposalError', code: 'DOC_PROPOSAL_INVALID' },
    message: { role: 'tool', toolCallId: 'call_1', isError: true, source: { kind: 'tool', callId: 'call_1' }, content: [] },
  } } }
  expect(latestWrite(errored, 'session')).toEqual({ kind: 'answer', key: 'answer:m1', text: '我已按要求写完文章。' })
})

it('reads a host tool/call with JSON-stringified arguments when tool/result is absent, unless the call failed', () => {
  const proposal = { kind: 'document', requestId: 'req-call', baseDocRevision: 1, html: '<p>正文</p>' }
  const entries: MirrorEntry[] = [
    { type: 'event', event: { type: 'turn/start', seq: 1, sessionId: 'session', data: { turn: 1 } } },
    { type: 'event', event: { type: 'tool/call', seq: 2, sessionId: 'session', data: {
      turn: 1, step: 1, callId: 'call_2', name: 'matrix_studio_edit_doc', arguments: JSON.stringify(proposal),
    } } },
    { type: 'event', event: { type: 'turn/end', seq: 3, sessionId: 'session', data: { turn: 1, reason: { kind: 'completed' } } } },
  ]
  expect(latestWrite(entries, 'session')).toMatchObject({ kind: 'proposal', proposal })

  const failed: MirrorEntry[] = [
    entries[0]!,
    entries[1]!,
    { type: 'event', event: { type: 'tool/result', seq: 3, sessionId: 'session', data: {
      turn: 1, step: 1, error: { name: 'Error', code: 'FAILED' },
      message: { role: 'tool', toolCallId: 'call_2', isError: true, source: { kind: 'tool', callId: 'call_2' }, content: [] },
    } } },
    entries[2]!,
  ]
  expect(latestWrite(failed, 'session')).toBeUndefined()
})
