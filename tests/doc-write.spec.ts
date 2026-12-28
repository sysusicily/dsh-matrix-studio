// @vitest-environment happy-dom
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { Context, Service } from '@deepseek-ai/cordis'
import { apply } from '../src/host/index.ts'
import { DOC_TOOL_DEFINITION } from '../src/host/doc-tool.ts'
import { markdownToBodies } from '../src/shared/doc-markdown.ts'
import { DOC_TOOL_NAME, leaves, leafText, type DocDocument } from '../src/shared/doc.ts'

const directories: string[] = []

async function tempProfile(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-write-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

/** A registry that validates like the host's: a bare handler is refused. */
class StrictTools extends Service {
  readonly registered = new Map<string, unknown>()

  constructor(ctx: Context) {
    super(ctx, 'tools')
  }

  register(tool: unknown): void {
    const candidate = tool as { name?: unknown; description?: unknown; parameters?: unknown; output?: unknown }
    if (typeof candidate?.name !== 'string' || typeof candidate.description !== 'string'
      || typeof candidate.parameters !== 'object' || candidate.parameters === null
      || typeof candidate.output !== 'object' || candidate.output === null
      || typeof (candidate.output as { render?: unknown }).render !== 'function') {
      throw new TypeError(`tool "${String(candidate?.name)}" must declare output { schema, render, presentationMeta? }`)
    }
    this.registered.set(candidate.name, tool)
  }
}

const text = (doc: DocDocument): string => doc.blocks.map(block => leaves(block).map(leafText).join('')).join('\n')

describe('the document tool reaches the host registry', () => {
  it('registers both write-back tools on a registry that validates its definitions', async () => {
    const profile = await tempProfile()
    const ctx = new Context()
    const tools = new StrictTools(ctx)
    const remote = apply(ctx, { profileDir: profile })
    expect(remote.patchToolRegistered).toBe(true)
    expect([...tools.registered.keys()]).toEqual([
      'matrix_studio_edit_block',
      DOC_TOOL_NAME,
      'matrix_studio_edit_markdown',
      'matrix_studio_edit_docx',
      'matrix_studio_edit_pptx',
      'wx_patch_article_html',
      'wx_update_tietu_card',
      'wx_set_tietu_deck',
      'wx_convert_article_to_tietu',
      'wx_convert_tietu_to_article',
    ])
  })

  it('keeps the workspace usable when a registry refuses the definition', async () => {
    const profile = await tempProfile()
    const ctx = new Context()
    new (class extends Service {
      constructor(inner: Context) { super(inner, 'tools') }
      register(): never { throw new TypeError('refused') }
    })(ctx)
    const remote = apply(ctx, { profileDir: profile })
    expect(remote.patchToolRegistered).toBe(false)
    const { work } = await remote.createDocWork('new', 'html', '标题', '')
    expect(await remote.readDoc(work.id)).toMatchObject({ workId: work.id })
  })

  it('answers a valid proposal and refuses an incomplete one with words the model can use', async () => {
    const proposal = { kind: 'document', requestId: 'req-1', baseDocRevision: 2, html: '<p>正文</p>' }
    expect(await DOC_TOOL_DEFINITION.execute(proposal, {})).toEqual(proposal)
    await expect(DOC_TOOL_DEFINITION.execute({ kind: 'document', requestId: 'req-1' }, {}))
      .rejects.toThrow(/baseDocRevision/)
    // The transcript line says what happened without pasting the whole body.
    const rendered = DOC_TOOL_DEFINITION.output.render({}, proposal)
    expect(rendered).toHaveLength(1)
    expect(rendered[0]!.text).toContain('整篇写入')
    expect(rendered[0]!.text).not.toContain('<p>')
  })
})

describe('an assistant answer becomes document blocks', () => {
  it('keeps headings, lists, quotes and marks', () => {
    const bodies = markdownToBodies([
      '# 西湖半日',
      '',
      '从**北山街**出发，沿湖*慢走*。',
      '',
      '## 路线',
      '',
      '- 断桥',
      '- 白堤',
      '',
      '> 不赶景点。',
      '',
      '1. 上午',
      '2. 傍晚',
      '',
      '---',
    ].join('\n'))
    expect(bodies.map(body => body.kind)).toEqual([
      'heading', 'paragraph', 'heading', 'list', 'quote', 'list', 'hr',
    ])
    expect(bodies[0]).toMatchObject({ kind: 'heading', level: 1 })
    expect(bodies[1]!.kind === 'paragraph' && bodies[1]!.leaf.runs.map(run => ('text' in run ? run.text : '\n')))
      .toEqual(['从', '北山街', '出发，沿湖', '慢走', '。'])
    expect(bodies[1]!.kind === 'paragraph' && bodies[1]!.leaf.runs[1]).toMatchObject({ marks: [{ type: 'strong' }] })
    expect(bodies[1]!.kind === 'paragraph' && bodies[1]!.leaf.runs[3]).toMatchObject({ marks: [{ type: 'em' }] })
    expect(bodies[3]).toMatchObject({ kind: 'list', ordered: false })
    expect(bodies[5]).toMatchObject({ kind: 'list', ordered: true })
  })

  it('drops the fence around a code sample and keeps its words', () => {
    const bodies = markdownToBodies(['```ts', 'const a = 1', '```'].join('\n'))
    expect(bodies).toHaveLength(1)
    expect(bodies[0]).toMatchObject({ kind: 'code' })
    expect(bodies[0]!.kind === 'code' && leafText(bodies[0]!.leaf)).toBe('const a = 1')
  })

  it('turns a link into a link run and leaves an unsafe one as text', () => {
    const [safe] = markdownToBodies('见 [西湖](https://example.com/a)。')
    expect(safe!.kind === 'paragraph' && safe!.leaf.runs.some(run => 'marks' in run
      && run.marks.some(mark => mark.type === 'link' && mark.href === 'https://example.com/a'))).toBe(true)
    const [unsafe] = markdownToBodies('见 [西湖](javascript:alert(1))。')
    expect(unsafe!.kind === 'paragraph' && unsafe!.leaf.runs.every(run => 'text' in run && run.marks.length === 0)).toBe(true)
  })
})

describe('the conversation writes into the document', () => {
  it('replaces a blank document and appends to one that already has words', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-1')

    const first = await remote.writeDocBodies(work.id, 'op-1', 1,
      markdownToBodies('# 西湖\n\n半日漫游。'), true)
    expect(first.status).toBe('accepted')
    const written = await remote.readDoc(work.id)
    expect(text(written)).toContain('半日漫游。')

    const second = await remote.writeDocBodies(work.id, 'op-2', written.revision,
      markdownToBodies('## 路线\n\n断桥到白堤。'), false)
    expect(second.status).toBe('accepted')
    const both = await remote.readDoc(work.id)
    expect(text(both)).toContain('半日漫游。')
    expect(text(both)).toContain('断桥到白堤。')
    expect(both.revision).toBe(3)
  })

  it('refuses to write over a document that moved on', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-1')
    await remote.writeDocBodies(work.id, 'op-1', 1, markdownToBodies('第一版'), true)
    // The answer was written against revision 1, which is no longer the head.
    expect((await remote.writeDocBodies(work.id, 'op-2', 1, markdownToBodies('旧答案'), true)).status).toBe('stale')
    expect(text(await remote.readDoc(work.id))).toContain('第一版')
  })

  it('replays one write instead of appending it twice', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-1')
    const bodies = markdownToBodies('只说一次')
    const once = await remote.writeDocBodies(work.id, 'op-same', 1, bodies, true)
    // The conversation window always holds the whole history, so the same answer
    // is offered again on the next visit. That must read as nothing left to do,
    // and must point at the current head rather than the revision it landed on.
    const again = await remote.writeDocBodies(work.id, 'op-same', 1, bodies, true)
    expect(once.status).toBe('accepted')
    expect(again.status).toBe('unchanged')
    if (again.status !== 'unchanged') throw new Error('expected unchanged')
    expect(again.revision).toBe((await remote.readDoc(work.id)).revision)
    expect(text(await remote.readDoc(work.id)).match(/只说一次/g)).toHaveLength(1)
  })

  it('finds the document that owns a conversation, so a turn can carry it', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-7')
    const found = await remote.store.docs.findDocWorkBySession('session-7')
    expect(found?.id).toBe(work.id)
    expect(await remote.store.docs.findDocWorkBySession('session-other')).toBeUndefined()
  })

  it('leaves a version for every write, so the answer is undoable', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-1')
    await remote.writeDocBodies(work.id, 'op-1', 1, markdownToBodies('第一稿'), true)
    await remote.writeDocBodies(work.id, 'op-2', 2, markdownToBodies('第二稿'), true)
    const versions = await remote.listDocVersions(work.id, Number.MAX_SAFE_INTEGER)
    expect(versions.map(item => item.revision)).toEqual([3, 2, 1])
    expect(versions[0]!.source).toBe('answer')
    const restored = await remote.restoreDocVersion(work.id, 2, 3, 'op-3')
    expect(restored.status).toBe('accepted')
    expect(text(await remote.readDoc(work.id))).toContain('第一稿')
  })

  it('does not take a body it cannot sanitize', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-1')
    const bad = await remote.writeDocBodies(work.id, 'op-x', 1, [{ kind: 'paragraph' } as never], true)
    expect(bad.status).toBe('invalid')
    expect((await remote.readDoc(work.id)).revision).toBe(1)
  })

  it('leaves the document alone when the answer is blank', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-1')
    const result = await remote.writeDocBodies(work.id, 'op-empty', 1, markdownToBodies('   \n\n  '), true)
    expect(result.status).toBe('invalid')
  })

  it('refuses an answer that invents an image reference', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })
    const { work } = await remote.createDocWork('new', 'html', '西湖', 'session-1')
    // Only the host creates assets, so an answer carrying an image block would
    // render as a gap. The same rule `adoptDoc` enforces applies here.
    const result = await remote.writeDocBodies(work.id, 'op-img', 1, [{
      kind: 'image', assetId: 'a'.repeat(64), alt: '西湖',
      caption: { id: 'c1', runs: [{ text: '', marks: [] }] },
    }], true)
    expect(result.status).toBe('invalid')
    expect((await remote.readDoc(work.id)).revision).toBe(1)
  })
})

describe('a plain answer is written, not reviewed', () => {
  it('renders the turn context with the current words and the tool name', async () => {
    const { docContextText } = await import('../src/shared/doc.ts')
    const doc: DocDocument = {
      schemaVersion: 1, workId: 'w', format: 'html', lang: 'zh', revision: 3, epoch: 1, updatedAt: '',
      blocks: [{
        id: 'b1', kind: 'paragraph', revision: 2, author: 'human', updatedAt: '',
        leaf: { id: 'l1', runs: [{ text: '原来的话', marks: [] }] },
      }],
    }
    const turn = {
      workId: 'w', sessionId: 's', requestId: 'req',
      scope: { mode: 'document' as const, baseDocRevision: 3, epoch: 1 },
    }
    const context = docContextText(turn, doc)
    expect(context).toContain('文档编辑上下文')
    expect(context).toContain(DOC_TOOL_NAME)
    expect(context).toContain('原来的话')
    expect(context).toContain('"baseDocRevision":3')
  })
})
