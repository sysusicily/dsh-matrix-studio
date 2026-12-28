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
import { newWork, withAccount, withArticleContent, withFidelity, withWxType, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

describe('WeChat channel preflight push & draft/update UI', () => {
  const roots: Root[] = []
  beforeEach(() => { studioStorage().clear() })
  afterEach(() => {
    while (roots.length > 0) act(() => { roots.pop()?.unmount() })
    document.body.innerHTML = ''
  })

  it('pushes via draft/update when work already has a receipt and handles draft-missing fallback', async () => {
    let work: Work = withArticleContent(
      withAccount(withWxType(newWork('wx', 'wx-push-1', '测试推送文章'), 'article'), 'acct-1'),
      {
        title: '测试推送文章',
        articleHtml: '<p>这篇文章详细拆解自动化创作流程中的核心细节，帮助你快速搭建稳定、清晰、易维护的公众号排版与发布工作台，降低重复操作成本。</p>',
        coverCrop: { filename: 'cover.png', mime: 'image/png', assetPath: 'cover-1.png', dataUrl: 'data:image/png;base64,AA==' },
      },
    )
    work = withFidelity(work, 'existing-draft-1', 'match')
    work = { ...work, dirtySinceSync: true }

    const deliverPayloads: Array<Record<string, unknown>> = []
    const api = {
      async listWorks() { return { works: [structuredClone(work)], errors: [] } },
      async ensureSession() { return structuredClone(work) },
      async callAdapter(_ch, method, input = '') {
        if (method === 'loginStatus') {
          return {
            status: 'ready',
            loggedIn: true,
            accountId: 'acct-1',
            accounts: [{ id: 'acct-1', label: '矩阵效率志', appIdMask: 'wx8a****3f12', workCount: 1 }],
            draftAuthor: '矩阵效率志',
            openComment: true,
          } satisfies AdapterOutcome
        }
        if (method === 'deliver') {
          const parsed = JSON.parse(input) as Record<string, unknown>
          deliverPayloads.push(parsed)
          if (parsed.forceNew !== true) {
            return { status: 'denied', reason: 'draft-missing', work } satisfies AdapterOutcome
          }
          work = withFidelity(work, 'recreated-draft-2', 'match')
          return { status: 'ready', loggedIn: true, reason: 'ok', work } satisfies AdapterOutcome
        }
        return { status: 'ready', loggedIn: true }
      },
      async listVersions() { return [] },
      async listMaterials() { return [] },
      async cachedToolStatus() { return undefined },
      async toolStatus() { return { checkedAt: '', tools: [] } },
      async resolveLink() { return { unsupported: true } },
    } as unknown as StudioApi

    writeStudioView({
      space: { domain: 'media', channel: 'wx', page: 'wx-article' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: { wx: 'wx-article' },
      canvasOpen: true,
      selectedId: work.id,
      wxAccountId: 'acct-1',
    })

    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)

    act(() => { root.render(<Studio t={translate} api={api} width={1200} entries={mediaEntries} />) })
    await act(async () => { await Promise.resolve() })
    await act(async () => { await Promise.resolve() })

    const openPush = host.querySelector('[data-action="open-wx-push"]') as HTMLButtonElement
    expect(openPush.textContent).toContain('更新草稿箱')
    await act(async () => { openPush.click() })
    expect(host.querySelector('[data-wx-push-modal="open"]')).toBeTruthy()

    const confirmBtn = host.querySelector('[data-action="confirm-wx-push"]') as HTMLButtonElement
    await act(async () => { confirmBtn.click() })
    await act(async () => { await Promise.resolve() })

    expect(deliverPayloads[0]?.updateExisting).toBe(true)
    expect(host.querySelector('[data-wx-push-result="draft-missing"]')).toBeTruthy()

    // Click fallback button to recreate via draft/add (forceNew: true)
    const recreateBtn = [...host.querySelectorAll('button')].find(b => b.textContent?.includes('重新创建草稿')) as HTMLButtonElement
    await act(async () => { recreateBtn.click() })
    await act(async () => { await Promise.resolve() })

    expect(deliverPayloads[1]?.forceNew).toBe(true)
    expect(host.querySelector('[data-wx-push-result="ok"]')).toBeTruthy()
  })
})
