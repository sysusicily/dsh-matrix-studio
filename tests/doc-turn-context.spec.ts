import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../src/host/index.ts'
import { DOC_CONTEXT_MARKER } from '../src/shared/doc.ts'

const directories: string[] = []

async function tempProfile(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-turn-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

/** One admitted message, as the loop hands it over. */
interface Message { content: { type: string; text: string }[] }

/**
 * Dispatch one model step the way the agent loop does: the user's own message
 * is already claimed, and every listener wraps the rest of the chain.
 */
async function step(
  ctx: Context,
  sessionId: string,
  stepNo = 1,
  admitted: Message[] = [{ content: [{ type: 'text', text: '写一篇关于西湖的文章' }] }],
): Promise<Message[]> {
  const decide = (async () => ({ messages: admitted })) as never
  const result = await ctx.waterfall(
    'agent/pre-step' as never,
    { agent: { session: { id: sessionId } }, messages: admitted, step: stepNo, signal: { aborted: false } } as never,
    decide,
  ) as { messages: Message[] }
  return result.messages
}

it('gives every turn of a document conversation that document', async () => {
  const profile = await tempProfile()
  const ctx = new Context()
  const remote = apply(ctx, { profileDir: profile })
  const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-doc')
  await remote.writeDocBodies(work.id, 'op-seed', 1, [
    { kind: 'heading', level: 1, leaf: { id: 'l1', runs: [{ text: '西湖半日', marks: [] }] } },
    { kind: 'paragraph', leaf: { id: 'l2', runs: [{ text: '从北山街出发。', marks: [] }] } },
  ], true)

  const messages = await step(ctx, 'session-doc')
  // The user's own words survive; the document rides behind them.
  expect(messages).toHaveLength(2)
  expect(messages[0]!.content[0]!.text).toBe('写一篇关于西湖的文章')
  const context = messages[1]!.content[0]!.text
  expect(context).toContain(DOC_CONTEXT_MARKER)
  expect(context).toContain('从北山街出发')
  expect(context).toContain('matrix_studio_edit_doc')
  expect(context).toContain('"baseDocRevision":2')
})

it('leaves a conversation that has no document alone', async () => {
  const profile = await tempProfile()
  const ctx = new Context()
  apply(ctx, { profileDir: profile })
  expect(await step(ctx, 'session-unrelated')).toHaveLength(1)
})

it('adds the document once per turn, not once per step', async () => {
  const profile = await tempProfile()
  const ctx = new Context()
  const remote = apply(ctx, { profileDir: profile })
  await remote.createDocWork('new', 'html', '西湖', 'session-doc')
  const first = await step(ctx, 'session-doc', 1)
  expect(first).toHaveLength(2)
  // A later step of the same turn already carries the context it was given.
  expect(await step(ctx, 'session-doc', 2, first)).toHaveLength(2)
})

it('freezes the turn it describes, so a later write is accepted', async () => {
  const profile = await tempProfile()
  const ctx = new Context()
  const remote = apply(ctx, { profileDir: profile })
  const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-doc')
  const messages = await step(ctx, 'session-doc')
  const context = messages[1]!.content[0]!.text
  const payload = context.split('\n').find(line => line.startsWith('{'))!
  const { requestId } = JSON.parse(payload) as { requestId: string }

  const result = await remote.adoptDoc(work.id, 'op-adopt', requestId, {
    kind: 'document', requestId, baseDocRevision: 1, html: '<h1>西湖</h1><p>沿湖慢走。</p>',
  })
  expect(result.status).toBe('accepted')
  expect(JSON.stringify(await remote.readDoc(work.id))).toContain('沿湖慢走')
})

it('survives a document that vanished, instead of failing the turn', async () => {
  const profile = await tempProfile()
  const ctx = new Context()
  const remote = apply(ctx, { profileDir: profile })
  const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-doc')
  await remote.deleteWork(work.id)
  expect(await step(ctx, 'session-doc')).toHaveLength(1)
})

it('keeps a turn untouched when the conversation has no session id', async () => {
  const profile = await tempProfile()
  const ctx = new Context()
  apply(ctx, { profileDir: profile })
  const result = await ctx.waterfall(
    'agent/pre-step' as never,
    { agent: { session: {} }, messages: [], step: 1, signal: { aborted: false } } as never,
    (async () => ({ messages: [{ content: [{ type: 'text', text: 'hi' }] }] })) as never,
  ) as { messages: unknown[] }
  expect(result.messages).toHaveLength(1)
})

it('injects a prepared selection turn once on pre-step and falls back to document mode on the next turn', async () => {
  const profile = await tempProfile()
  const ctx = new Context()
  const remote = apply(ctx, { profileDir: profile })
  const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-doc')
  const seeded = await remote.writeDocBodies(work.id, 'op-seed', 1, [
    { kind: 'paragraph', leaf: { id: 'l1', runs: [{ text: '苏堤春晓。', marks: [] }] } },
  ], true)
  if (seeded.status !== 'accepted') throw new Error('expected accepted')
  const block = seeded.document.blocks[0]!
  const leafId = block.kind === 'paragraph' ? block.leaf.id : ''
  const prep = await remote.prepareDocTurn({
    workId: work.id,
    sessionId: 'session-doc',
    requestId: 'req-sel-1',
    scope: {
      mode: 'ranges',
      selection: {
        id: 'sel-1',
        workId: work.id,
        epoch: seeded.document.epoch,
        revisionSnapshot: seeded.revision,
        createdAt: new Date().toISOString(),
        images: [],
        ranges: [{
          rangeId: 'rng-1',
          blockId: block.id,
          leafId,
          baseRevision: block.revision,
          start: 0,
          end: 2,
          quote: '苏堤',
        }],
      },
    },
  })
  expect(prep.hostInjected).toBe(true)

  const first = await step(ctx, 'session-doc', 1)
  expect(first).toHaveLength(2)
  expect(first[1]!.content[0]!.text).toContain('"scope":"ranges"')
  expect(first[1]!.content[0]!.text).toContain('rng-1')

  // The selection was consumed for that user message; the following turn reverts to document scope.
  const second = await step(ctx, 'session-doc', 1)
  expect(second).toHaveLength(2)
  expect(second[1]!.content[0]!.text).toContain('"scope":"document v2"')
  expect(second[1]!.content[0]!.text).not.toContain('rng-1')

  // And the earlier prepared requestId remains frozen so the model's tool call can apply.
  const applied = await remote.applyDocPatch(work.id, 'op-apply', 'req-sel-1', {
    kind: 'ranges',
    requestId: 'req-sel-1',
    edits: [{ rangeId: 'rng-1', baseRevision: block.revision, replacementText: '白堤' }],
  })
  expect(applied.status).toBe('accepted')
  expect(JSON.stringify(await remote.readDoc(work.id))).toContain('白堤春晓')
})
