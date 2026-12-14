import { expect, it, vi } from 'vitest'
import type { DocBlock, DocDocument, DocEdit } from '../src/shared/doc.ts'
import type { StudioApi } from '../src/shell/api.ts'
import { DocDraft } from '../src/shell/doc-draft.ts'

function block(text: string, revision = 1, id = 'a'): DocBlock {
  return { id, revision, author: 'human', updatedAt: '', kind: 'paragraph',
    leaf: { id: `leaf-${id}`, runs: [{ text, marks: [] }] } }
}
const start: DocDocument = { workId: 'doc', schemaVersion: 1, format: 'html', lang: 'zh', epoch: 1,
  revision: 1, updatedAt: '', blocks: [block('A'), block('B', 1, 'b')] }
function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(res => { resolve = res })
  return { promise, resolve }
}

function receipt(text: string, revision: number) {
  const blocks = [block(text, revision), block('remote', 2, 'b')]
  return { status: 'accepted' as const, document: { ...start, revision, blocks }, blocks, revision }
}

it('debounces typing and merges later input with unrelated changes from another window', async () => {
  vi.useFakeTimers()
  try {
    const first = deferred<ReturnType<typeof receipt>>()
    const save = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValueOnce(receipt('ABC', 4))
    const draft = new DocDraft(start, { saveDocBlocks: save } as unknown as StudioApi, vi.fn())
    draft.change([block('AB'), start.blocks[1]])
    vi.advanceTimersByTime(599)
    expect(save).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(save).toHaveBeenCalledOnce()
    draft.change([block('ABC'), start.blocks[1]])
    first.resolve(receipt('AB', 3))
    await draft.flush()
    const edit: DocEdit = save.mock.calls[1][1]
    expect(edit.changes).toMatchObject([{ blockId: 'a', baseRevision: 3 }])
    expect(draft.current.blocks).toEqual(receipt('ABC', 4).blocks)
    expect(draft.dirty).toBe(false)
    expect(draft.undo).toEqual([3])
  } finally { vi.useRealTimers() }
})

it('keeps the same receipt key after a lost response and never reports a failed edit as saved', async () => {
  const save = vi.fn().mockRejectedValueOnce(Error('timeout')).mockResolvedValueOnce(receipt('saved', 2))
  const draft = new DocDraft(start, { saveDocBlocks: save } as unknown as StudioApi, vi.fn())
  draft.change([block('saved'), start.blocks[1]])
  await expect(draft.flush()).rejects.toThrow('timeout')
  expect(draft.dirty).toBe(true)
  await draft.flush()
  expect(save.mock.calls[1]).toEqual(save.mock.calls[0])
  expect(draft.dirty).toBe(false)
})
