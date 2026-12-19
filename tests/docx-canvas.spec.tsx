// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { installSidebarFileFallback, parseResourceFilePath } from '../src/shell/sidebar-file-fallback.js'
import { DocCanvas } from '../src/shell/doc-canvas.js'
import { latestWrite } from '../src/shell/chat-proposals.js'
import { DocList, NewDocDialog } from '../src/shell/doc-list.js'
import { docFormats } from '../src/modules/office/channels/doc/adapters.js'
import { newWork, withDocFormat } from '../src/shared/work.js'
import { zh, type StudioKey } from '../src/shell/locales.js'
import type { StudioApi } from '../src/shell/api.js'
import type { DocDocument } from '../src/shared/doc.js'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
let root: Root | undefined

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

describe('Word (.docx) UI: dialog, list badge, canvas switcher, and officeKit fallback', () => {
  it('allows creating a Word document from NewDocDialog and shows DOCX badge in DocList', async () => {
    const createDocWork = vi.fn(async (_opId, format, title, sessionId) => ({
      work: withDocFormat({ ...newWork('doc', 'w-docx', title), sessionId }, format),
      document: { updatedAt: '2026-12-19T00:00:00Z' },
    }))
    const api = {
      listDocFormats: vi.fn(async () => docFormats),
      createSession: vi.fn(async () => 's-1'),
      createDocWork,
    } as unknown as StudioApi
    const onCreated = vi.fn()

    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<NewDocDialog t={(k: StudioKey) => zh[k]} api={api} works={[]} onCancel={() => {}} onCreated={onCreated} />)
    })

    const docxRadio = document.querySelector<HTMLInputElement>('label[data-format="docx"] input[type=radio]')!
    expect(docxRadio.disabled).toBe(false)
    await act(async () => { docxRadio.click() })
    const submitBtn = document.querySelector<HTMLButtonElement>('button[type=submit]')!
    expect(submitBtn.textContent?.trim()).toBe(zh.docCreateWord)
    await act(async () => { submitBtn.click() })
    expect(createDocWork).toHaveBeenCalledWith(expect.any(String), 'docx', zh.docUntitled, 's-1')

    // DocList renders DOCX badge
    const docxWork = withDocFormat(newWork('doc', 'doc-w1', '年度方案'), 'docx')
    await act(async () => {
      root!.render(
        <DocList
          t={(k: StudioKey) => zh[k]}
          works={[docxWork]}
          controls={{
            editingId: undefined, draftTitle: '', confirmId: undefined,
            onEdit: () => {}, onDraftTitle: () => {}, onSaveTitle: () => {}, onCancelEdit: () => {},
            onAskDelete: () => {}, onConfirmDelete: () => {}, onCancelDelete: () => {},
          }}
          canvas={false}
          loading={false}
          failed={false}
          status={() => '创作中'}
          onOpen={() => {}}
          onCopy={async () => {}}
          onReload={() => {}}
        />,
      )
    })
    expect(document.querySelector('[data-format="docx"]')?.textContent).toBe('DOCX')
  })

  it('renders DOCX badge, Read/Pages switcher, hides Source/OpenInBrowser, and degrades cleanly without officeKit', async () => {
    const work = withDocFormat(newWork('doc', 'doc-w2', '复盘报告'), 'docx')
    const doc: DocDocument = {
      schemaVersion: 1,
      workId: work.id,
      format: 'docx',
      lang: 'zh-CN',
      revision: 1,
      epoch: 1,
      updatedAt: '2026-12-19T00:00:00Z',
      blocks: [
        { id: '11112222', revision: 1, author: 'import', updatedAt: '2026-12-19T00:00:00Z', kind: 'paragraph', leaf: { id: '11112222-L', runs: [{ text: '正文内容', marks: [] }] } },
        { id: '11112223', revision: 1, author: 'import', updatedAt: '2026-12-19T00:00:00Z', kind: 'opaque', ooxmlKind: 'chart', summary: '原生图表' },
      ],
    }
    const renderDocxPdf = vi.fn(async () => ({ available: false }))
    const api = {
      readDoc: vi.fn(async () => doc),
      listDocVersions: vi.fn(async () => []),
      renderDocxPdf,
      exportDoc: vi.fn(async () => ({ filename: '复盘报告.docx', html: '', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', base64: '' })),
    } as unknown as StudioApi

    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<DocCanvas api={api} work={work} zh={true} onBack={() => {}} autoFocus={false} onWork={() => {}} />)
    })

    expect(document.querySelector('.ms-doc-format')?.textContent).toBe('DOCX')
    const tabs = [...document.querySelectorAll('[role=tab]')].map(el => el.textContent?.trim())
    expect(tabs).toEqual(['协作阅读', '分页预览'])
    expect(document.querySelector('.ms-doc-open')).toBeNull()

    // Switch to Paginated Preview -> graceful degradation message when officeKit is absent
    const pagedTab = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')].find(el => el.textContent?.trim() === '分页预览')!
    await act(async () => { pagedTab.click() })
    expect(renderDocxPdf).toHaveBeenCalledWith(work.id, 1)
    expect(document.body.textContent).toContain('未启用分页渲染引擎')
  })

  it('recognizes matrix_studio_edit_docx applied results directly without prompting manual write confirmation', () => {
    const entries = [
      { type: 'event' as const, event: { type: 'turn/start', sessionId: 's1', seq: 1 } },
      { type: 'event' as const, event: { type: 'tool/call', sessionId: 's1', seq: 2, data: { callId: 'c1', toolName: 'matrix_studio_edit_docx' } } },
      { type: 'event' as const, event: { type: 'tool/result', sessionId: 's1', seq: 3, data: { callId: 'c1', meta: { mode: 'style', applied: true, revision: 4, workId: 'doc-w2' } } } },
      { type: 'event' as const, event: { type: 'assistant/message', sessionId: 's1', seq: 4, data: { message: { id: 'm1', content: '已将整行背景标记为黄色。' } } } },
      { type: 'event' as const, event: { type: 'turn/end', sessionId: 's1', seq: 5, data: { reason: { kind: 'completed' } } } },
    ]
    const write = latestWrite(entries, 's1')
    expect(write).toEqual({ kind: 'applied', key: 'seq:3', revision: 4, workId: 'doc-w2' })
  })

  it('intercepts sidebarRight no-surface error while Matrix Studio is active and opens file via desktopFiles', () => {
    expect(parseResourceFilePath('dsh-resource://file/session/sess-1//Users/soso/2026%E5%B9%B4%E5%BA%A6%E6%80%BB%E7%BB%93.docx'))
      .toBe('/Users/soso/2026年度总结.docx')
    const ctx = new Context()
    const openDesktop = vi.fn(async () => ({ ok: true }))
    const sidebarRight = {
      openResource: vi.fn(() => { throw new Error('sidebarRight: no session surface is mounted') }),
    }
    ctx.reflect.provide('sidebarRight', sidebarRight)
    ctx.reflect.provide('layout', { panelInfo: { getSnapshot: () => ({ activePanelId: 'dsh-matrix-studio' }) } })
    ctx.reflect.provide('remote', { desktopFiles: { open: openDesktop } })
    installSidebarFileFallback(ctx, 'dsh-matrix-studio')
    expect(() => sidebarRight.openResource('dsh-resource://file/session/s1//tmp/report.docx')).not.toThrow()
    expect(openDesktop).toHaveBeenCalledWith({ path: '/tmp/report.docx' })
  })
})
