// @vitest-environment happy-dom
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apply } from '../src/host/index.js'
import { createMarkdownToolDefinition, MARKDOWN_TOOL_NAME } from '../src/host/markdown-tool.js'
import { registerPatchTool } from '../src/host/session.js'
import { docFormats } from '../src/modules/office/channels/doc/adapters.js'
import { docContextText, docId, docToolName, leafText, type DocDocument, type TurnContext } from '../src/shared/doc.js'
import { bodiesToMarkdown, markdownToBodies } from '../src/shared/doc-markdown.js'
import { parseMarkdownProposalResult } from '../src/shared/markdown-proposal.js'
import { renderDocument } from '../src/shared/doc-sanitize.js'
import { DocCanvas } from '../src/shell/doc-canvas.js'
import { DocList, NewDocDialog, OpenDocDialog } from '../src/shell/doc-list.js'
import { zh, type StudioKey } from '../src/shell/locales.js'
import type { StudioApi } from '../src/shell/api.js'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const temps: string[] = []
let root: Root | undefined

afterEach(async () => {
  if (root) act(() => root?.unmount())
  root = undefined
  document.body.replaceChildren()
  while (temps.length) await rm(temps.pop()!, { recursive: true, force: true })
})

async function tempProfile() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-md-'))
  temps.push(dir)
  return dir
}

async function mount(node: ReactNode) {
  const host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(async () => { root!.render(node) })
  await act(async () => { await new Promise(r => setTimeout(r, 0)) })
  return host
}

describe('markdown parser and serializer', () => {
  it('parses headings H1-H6, GFM tables, lists, quotes, code fences, hr and round-trips to markdown', () => {
    const src = [
      '# 一级标题',
      '',
      '#### 四级标题',
      '',
      '正文包含**加粗**、*斜体*、~~删除线~~、`行内代码`与[链接](https://example.com)。',
      '',
      '| 指标 | 数值 |',
      '| --- | --- |',
      '| 留存率 | **68%** |',
      '| 转化率 | 12% |',
      '',
      '> 引用段落',
      '',
      '- 条目一',
      '- 条目二',
      '',
      '```',
      'const x = 1',
      '```',
      '',
      '---',
    ].join('\n')
    const bodies = markdownToBodies(src)
    expect(bodies.map(b => b.kind)).toEqual([
      'heading', 'heading', 'paragraph', 'table', 'quote', 'list', 'code', 'hr',
    ])
    expect(bodies[1]).toMatchObject({ kind: 'heading', level: 4 })
    expect(bodies[3]).toMatchObject({ kind: 'table', headers: true })
    if (bodies[3]?.kind === 'table') {
      expect(bodies[3].rows).toHaveLength(3)
      expect(leafText(bodies[3].rows[0]![0]!)).toBe('指标')
      expect(leafText(bodies[3].rows[1]![1]!)).toBe('68%')
    }
    const serialized = bodiesToMarkdown(bodies)
    expect(serialized).toContain('# 一级标题')
    expect(serialized).toContain('#### 四级标题')
    expect(serialized).toContain('**加粗**')
    expect(serialized).toContain('| 指标 | 数值 |')
    expect(serialized).toContain('| 留存率 | **68%** |')
    expect(serialized).toContain('> 引用段落')
    expect(serialized).toContain('- 条目一')
    expect(serialized).toContain('```\nconst x = 1\n```')
    expect(serialized).toContain('---')
  })

  it('validates markdown proposals cleanly', () => {
    const okDoc = parseMarkdownProposalResult({ mode: 'document', markdown: '# Hi\n\nBody' })
    expect(okDoc.ok).toBe(true)
    const okSingle = parseMarkdownProposalResult({ mode: 'replace', target: 1, text: '新文本' })
    expect(okSingle.ok).toBe(true)
    if (okSingle.ok && okSingle.proposal.mode === 'replace') {
      expect(okSingle.proposal.edits).toEqual([{ target: 1, text: '新文本' }])
    }
    const bad = parseMarkdownProposalResult({ mode: 'replace', edits: [] })
    expect(bad.ok).toBe(false)
  })
})

describe('markdown host lifecycle and tool editing', () => {
  it('creates, imports, copies, exports, and edits a markdown document via tool', async () => {
    const profile = await tempProfile()
    const remote = apply(new Context(), { profileDir: profile })

    // 1. Create blank markdown work
    const created = await remote.createDocWork('op-create-md', 'markdown', '周报草稿', 'sess-md-1')
    expect(created.work.docFormat).toBe('markdown')
    expect(created.document.format).toBe('markdown')

    // 2. Context text points to matrix_studio_edit_markdown
    const turn: TurnContext = {
      workId: created.work.id,
      sessionId: 'sess-md-1',
      requestId: 'req-md-1',
      scope: { mode: 'document', baseDocRevision: 1, epoch: created.document.epoch },
    }
    await remote.prepareDocTurn(turn)
    const ctxText = docContextText(turn, created.document, docToolName('markdown'))
    expect(ctxText).toContain(MARKDOWN_TOOL_NAME)
    expect(ctxText).toContain('"format":"markdown"')

    // 3. Tool registration includes markdown tool
    const registered: string[] = []
    const registry = { register(def: { name: string }) { registered.push(def.name) } }
    const ctxWithReg = { get: (k: string) => k === 'tools' ? registry : undefined } as unknown as Context
    registerPatchTool(ctxWithReg)
    expect(registered).toContain(MARKDOWN_TOOL_NAME)

    // 4. Whole-document write via tool
    const docs = (remote as unknown as { store: { docs: Parameters<typeof createMarkdownToolDefinition>[0] } }).store.docs!
    const tool = createMarkdownToolDefinition(docs)
    const writeRes = await tool.execute({
      mode: 'document',
      baseDocRevision: 1,
      markdown: '# 周报\n\n本周完成了核心功能上线。\n\n| 模块 | 状态 |\n| --- | --- |\n| 编辑器 | 进行中 |',
    }, { sessionId: 'sess-md-1' }) as { applied: boolean; revision: number }
    expect(writeRes.applied).toBe(true)
    expect(writeRes.revision).toBe(2)

    const afterWrite = await remote.readDoc(created.work.id, 0) as DocDocument
    expect(afterWrite.blocks.map(b => b.kind)).toEqual(['heading', 'paragraph', 'table'])

    // 5. Local targeted replace on paragraph text + table column
    const paraBlock = afterWrite.blocks[1]!
    const paraLeaf = paraBlock.kind === 'paragraph' ? paraBlock.leaf : undefined
    const tableBlock = afterWrite.blocks[2]!
    const rangeTurn: TurnContext = {
      workId: created.work.id,
      sessionId: 'sess-md-1',
      requestId: 'req-md-2',
      scope: {
        mode: 'ranges',
        selection: {
          id: docId(),
          workId: created.work.id,
          epoch: afterWrite.epoch,
          revisionSnapshot: afterWrite.revision,
          createdAt: new Date().toISOString(),
          images: [],
          ranges: [
            {
              rangeId: 'r1',
              blockId: paraBlock.id,
              leafId: paraLeaf!.id,
              baseRevision: paraBlock.revision,
              start: 5,
              end: 9,
              quote: '核心功能',
            },
            {
              rangeId: 'r2',
              blockId: tableBlock.id,
              leafId: tableBlock.id,
              baseRevision: tableBlock.revision,
              start: 0,
              end: 2,
              quote: '状态',
              table: { scope: 'col', colIndex: 1, rowCount: 2, colCount: 2 },
            },
          ],
        },
      },
    }
    await remote.prepareDocTurn(rangeTurn)
    const replaceRes = await tool.execute({
      mode: 'replace',
      edits: [
        { target: 1, text: 'Markdown 支持' },
        { target: 2, cells: ['状态', '已完成'] },
      ],
    }, { sessionId: 'sess-md-1' }) as { applied: boolean; revision: number }
    expect(replaceRes.applied).toBe(true)
    expect(replaceRes.revision).toBe(3)

    // 6. Export as .md
    const exported = await remote.exportDoc(created.work.id, 3)
    expect(exported.filename).toBe('周报草稿.md')
    expect(exported.mime).toBe('text/markdown;charset=utf-8')
    expect(exported.html).toContain('# 周报')
    expect(exported.html).toContain('本周完成了Markdown 支持上线。')
    expect(exported.html).toContain('| 编辑器 | 已完成 |')

    // 7. Render HTML reading preview carries MD badge
    const rendered = renderDocument(afterWrite, '周报草稿', () => '')
    expect(rendered).toContain('data-doc-format="markdown"')
    expect(rendered).toContain('<span class="doc-badge">MD</span>')

    // 8. Import .md file
    const imported = await remote.importMarkdownWork('op-imp-md', '设计笔记', '# 设计\n\n- 要点 A\n- 要点 B', 'sess-md-2')
    expect(imported.work.docFormat).toBe('markdown')
    expect(imported.document.format).toBe('markdown')
    expect(imported.document.blocks).toHaveLength(2)

    // 9. Copy preserves markdown format
    const copied = await remote.copyWork(imported.work.id, 'sess-md-3')
    expect(copied.docFormat).toBe('markdown')
  })
})

describe('markdown shell UI', () => {
  const t = (key: StudioKey) => zh[key]

  it('lets the user pick Markdown in NewDocDialog and submits format="markdown"', async () => {
    const createDocWork = vi.fn(async (_opId: string, format: string, title: string) => ({
      work: { version: 1 as const, id: 'w1', channel: 'doc' as const, status: 'draft' as const, title, docFormat: format as 'markdown', blocks: [], evidence: [] },
      document: { schemaVersion: 1 as const, workId: 'w1', format: format as 'markdown', lang: 'zh-CN', revision: 1, epoch: 1, blocks: [], updatedAt: new Date().toISOString() },
    }))
    const api = {
      listDocFormats: vi.fn(async () => docFormats),
      createDocWork,
      createSession: vi.fn(async () => 's1'),
    } as unknown as StudioApi
    const onCreated = vi.fn()
    await mount(<NewDocDialog t={t} api={api} works={[]} onCancel={() => {}} onCreated={onCreated} />)

    const mdRadio = document.querySelector<HTMLInputElement>('label[data-format="markdown"] input[type="radio"]')!
    expect(mdRadio).toBeTruthy()
    await act(async () => { mdRadio.click() })
    const submitBtn = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === '创建 Markdown')!
    expect(submitBtn).toBeTruthy()
    await act(async () => { submitBtn.click() })
    await act(async () => { await new Promise(r => setTimeout(r, 0)) })
    expect(createDocWork).toHaveBeenCalledWith(expect.any(String), 'markdown', '未命名文档', 's1')
    expect(onCreated).toHaveBeenCalled()
  })

  it('shows MD badge in DocList and renders Markdown source in DocCanvas', async () => {
    const work = {
      version: 1 as const, id: 'md-1', channel: 'doc' as const, status: 'draft' as const,
      title: '测试笔记', docFormat: 'markdown' as const, blocks: [], evidence: [], updatedAt: new Date().toISOString(),
    }
    const doc: DocDocument = {
      schemaVersion: 1, workId: 'md-1', format: 'markdown', lang: 'zh-CN', revision: 1, epoch: 1,
      updatedAt: work.updatedAt,
      blocks: markdownToBodies('# 标题\n\n第一段**重点**内容。').map(b => ({
        ...b, id: docId(), revision: 1, author: 'human', updatedAt: work.updatedAt,
      })),
    }

    await mount(
      <DocList
        t={t}
        works={[work]}
        controls={{
          editingId: undefined, draftTitle: '', confirmId: undefined,
          onEdit: () => {}, onDraftTitle: () => {}, onSaveTitle: () => {}, onCancelEdit: () => {},
          onAskDelete: () => {}, onConfirmDelete: () => {}, onCancelDelete: () => {},
        }}
        canvas={false}
        loading={false}
        failed={false}
        onOpen={() => {}}
        onCopy={async () => {}}
        onReload={() => {}}
      />,
    )
    expect(document.querySelector('span[data-format="markdown"]')?.textContent).toBe('MD')
    act(() => root?.unmount())
    root = undefined
    document.body.replaceChildren()

    const api = {
      readDoc: vi.fn(async () => doc),
      listDocVersions: vi.fn(async () => []),
      exportDoc: vi.fn(async () => ({ filename: '测试笔记.md', html: '# 标题', mime: 'text/markdown;charset=utf-8' })),
    } as unknown as StudioApi

    await mount(<DocCanvas api={api} work={work} zh={true} onBack={() => {}} autoFocus={false} onWork={() => {}} />)
    expect(document.querySelector('.ms-doc-format')?.textContent).toBe('MD')
    const sourceTab = [...document.querySelectorAll('button[role="tab"]')].find(b => b.textContent?.trim() === '源码') as HTMLButtonElement
    await act(async () => { sourceTab.click() })
    const sourcePre = document.querySelector<HTMLPreElement>('.ms-doc-source')!
    expect(sourcePre).toBeTruthy()
    expect(sourcePre.textContent).toContain('# 标题')
    expect(sourcePre.textContent).toContain('第一段**重点**内容。')
  })

  it('imports a local .md file in OpenDocDialog', async () => {
    const importMarkdownWork = vi.fn(async (_opId: string, title: string, md: string) => ({
      work: { version: 1 as const, id: 'md-imp', channel: 'doc' as const, status: 'draft' as const, title, docFormat: 'markdown' as const, blocks: [], evidence: [] },
      document: { schemaVersion: 1 as const, workId: 'md-imp', format: 'markdown' as const, lang: 'zh-CN', revision: 1, epoch: 1, blocks: [], updatedAt: new Date().toISOString() },
    }))
    const api = {
      importMarkdownWork,
      createSession: vi.fn(async () => 's2'),
    } as unknown as StudioApi
    const onOpened = vi.fn()
    await mount(<OpenDocDialog t={t} api={api} works={[]} onCancel={() => {}} onOpened={onOpened} />)

    const mdRadio = document.querySelector<HTMLInputElement>('label[data-format="markdown"] input[type="radio"]')!
    await act(async () => { mdRadio.click() })
    const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]')!
    const file = new File(['# 笔记\n\n内容'], 'notes.md', { type: 'text/markdown' })
    Object.defineProperty(fileInput, 'files', { value: [file], configurable: true })
    await act(async () => { fileInput.dispatchEvent(new Event('change', { bubbles: true })) })
    const openBtn = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === '打开')!
    await act(async () => { openBtn.click() })
    await act(async () => { await new Promise(r => setTimeout(r, 0)) })
    expect(importMarkdownWork).toHaveBeenCalledWith(expect.any(String), 'notes', '# 笔记\n\n内容', 's2')
    expect(onOpened).toHaveBeenCalled()
  })
})
