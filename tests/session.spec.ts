import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../src/host/index.ts'
import { readWork, saveWork } from '../src/host/store.ts'
import { PATCH_TOOL_NAME } from '../src/shared/patch.ts'
import { createBlock, createPatch, newWork } from '../src/shared/work.ts'
import { MemorySessions, PatchTools } from './harness.ts'

const directories: string[] = []

async function tempProfile(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-session-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

describe('one session per work', () => {
  it('keeps a work the host cannot bind a session to, instead of refusing to save it', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })
    // The store shortcut is gone from current hosts: creation must still land,
    // and the Client binds the conversation later.
    const created = await remote.createWork('xhs', '', '')
    expect(created.sessionId).toBeUndefined()
    const listed = await remote.listWorks()
    expect(listed.works.map(work => work.id)).toEqual([created.id])
    await expect(remote.ensureSession(created.id, '')).rejects.toThrow(/no-session/)
  })

  it('stores a session id the Client minted', async () => {
    const profile = await tempProfile()
    const ctx = new Context()
    const remote = apply(ctx, { profileDir: profile })
    const created = await remote.createWork('xhs', '', 'session-client-1')
    expect(created.sessionId).toBe('session-client-1')
    expect(ctx.get('sessions', false)).toBeUndefined()
  })

  it('stores only the session id and shows that same id after a new host starts', async () => {
    const profile = await tempProfile()
    const firstCtx = new Context()
    const sessions = new MemorySessions(firstCtx)
    const first = apply(firstCtx, { profileDir: profile })
    const created = await first.createWork('xhs', '', '')
    expect(created.sessionId).toBe('session-1')
    expect(sessions.created).toEqual([{ id: 'session-1' }])
    const worksDir = join(profile, 'dsh-matrix-studio', 'works')
    await saveWork(worksDir, {
      ...created,
      blocks: [createBlock('p1', 'paragraph', '先量水槽')],
      transcript: [{ role: 'user', text: '不该进作品文件' }],
    })
    const raw = JSON.parse(await readFile(join(worksDir, `${created.id}.json`), 'utf8')) as Record<string, unknown>
    expect(raw.sessionId).toBe('session-1')
    expect(raw.transcript).toBeUndefined()
    const secondCtx = new Context()
    const second = apply(secondCtx, { profileDir: profile })
    const listed = await second.listWorks()
    expect(listed.works).toHaveLength(1)
    expect(listed.works[0].sessionId).toBe('session-1')
    expect(listed.works[0].blocks).toEqual([{ id: 'p1', kind: 'paragraph', revision: 1, text: '先量水槽' }])
    expect(sessions.get('session-1')?.id).toBe('session-1')
    expect(secondCtx.get('sessions', false)).toBeUndefined()
    const again = await second.ensureSession(created.id, '')
    expect(again.sessionId).toBe('session-1')
    expect(sessions.created).toHaveLength(1)
  })

  it('binds a session the first time an older work is opened', async () => {
    const profile = await tempProfile()
    const worksDir = join(profile, 'dsh-matrix-studio', 'works')
    const older = newWork('wx', 'older', '旧稿')
    older.blocks = [createBlock('p1', 'paragraph', '原文')]
    await saveWork(worksDir, older)
    expect((await readWork(worksDir, older.id)).sessionId).toBeUndefined()
    const ctx = new Context()
    const sessions = new MemorySessions(ctx)
    const remote = apply(ctx, { profileDir: profile })
    const bound = await remote.ensureSession(older.id, '')
    expect(bound.sessionId).toBe('session-1')
    expect(bound.blocks).toEqual(older.blocks)
    const twice = await remote.ensureSession(older.id, '')
    expect(twice.sessionId).toBe('session-1')
    expect(sessions.created).toHaveLength(1)
    const raw = JSON.parse(await readFile(join(worksDir, `${older.id}.json`), 'utf8')) as Record<string, unknown>
    expect(raw.transcript).toBeUndefined()
  })
})

describe('patch tool and payload', () => {
  it('registers 提出块编辑 when a registry exists and otherwise parses the same object', async () => {
    const profile = await tempProfile()
    const withTools = new Context()
    const tools = new PatchTools(withTools)
    const registered = apply(withTools, { profileDir: profile })
    expect(registered.patchToolRegistered).toBe(true)
    const payload = {
      name: PATCH_TOOL_NAME,
      input: createPatch('p1', 1, '先看水槽塞不塞得下。'),
    }
    const fromTool = await tools.handlers.get(PATCH_TOOL_NAME)?.execute(payload, {})
    const fromParse = await registered.interpretTurn(JSON.stringify(payload))
    expect(fromTool).toEqual(fromParse)
    expect(fromParse).toEqual({
      prose: '',
      patches: [{ blockId: 'p1', baseRevision: 1, replacement: '先看水槽塞不塞得下。' }],
    })
    expect(await registered.completeTurn('ignored', '再口语一点', null)).toEqual({
      prose: '',
      patches: [],
      unavailable: 'no-work-turn',
    })

    const bare = apply(new Context(), { profileDir: profile })
    expect(bare.patchToolRegistered).toBe(false)
    expect(await bare.interpretTurn(JSON.stringify({
      prose: '先看水槽。',
      patches: [createPatch('p1', 1, '先看水槽塞不塞得下。'), { blockId: 'nope' }],
    }))).toEqual({
      prose: '先看水槽。',
      patches: [{ blockId: 'p1', baseRevision: 1, replacement: '先看水槽塞不塞得下。' }],
    })
  })
})
