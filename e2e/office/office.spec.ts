import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Frame, type Page } from '@playwright/test'
import { snapshotUserProfile } from '../../scripts/e2e-office-host.mjs'
import { unpackDocx } from '../../src/host/docx/docx-ooxml.ts'
import { unpackPptx } from '../../src/host/pptx/pptx-ooxml.ts'

const fixtureDir = join(dirname(fileURLToPath(import.meta.url)), '../../tests/fixtures/office')
const statePath = join(dirname(fileURLToPath(import.meta.url)), '../../.e2e-office-state.json')

async function hostState() {
  return JSON.parse(await readFile(statePath, 'utf8')) as { url: string; home: string }
}

async function dismissHostGates(page: Page) {
  const studio = page.getByRole('button', { name: '矩阵工坊', exact: true })
  await studio.waitFor()
  const continueBtn = page.getByRole('button', { name: /^(Continue|继续)$/ })
  await continueBtn.first().waitFor({ timeout: 8_000 }).catch(() => undefined)
  if (await continueBtn.first().isVisible().catch(() => false)) {
    await continueBtn.first().click()
    await expect(continueBtn.first()).toBeHidden()
  }
  const start = page.getByText('开始使用', { exact: true })
  await start.first().waitFor({ timeout: 3_000 }).catch(() => undefined)
  if (await start.first().isVisible().catch(() => false)) {
    const closer = page.getByRole('button', { name: /关闭|Close/ })
    if (await closer.count()) await closer.first().click()
    else await page.keyboard.press('Escape')
    await expect(start.first()).toBeHidden()
  }
  await expect(studio).toBeEnabled()
}

async function openStudio(page: Page) {
  const { url } = await hostState()
  await page.goto(url)
  await dismissHostGates(page)
  await page.getByRole('button', { name: '矩阵工坊', exact: true }).click()
  await expect(page.locator('[data-studio="shell"]')).toBeVisible()
}

async function catalogLabels(page: Page) {
  return page.locator('[data-catalog="tree"] button[data-level="1"]').allTextContents()
}

async function readerFrame(page: Page): Promise<Frame> {
  await expect(page.locator('[data-reader="ready"]')).toBeVisible()
  const iframe = page.locator('iframe.ms-doc-reader-frame')
  await expect(iframe).toBeVisible()
  const handle = await iframe.elementHandle()
  const frame = await handle?.contentFrame()
  if (!frame) throw new Error('reader iframe missing')
  await frame.locator('.doc-content').waitFor()
  return frame
}

async function selectInReader(page: Page, text: string) {
  const edit = page.locator('[data-action="manual-edit"]')
  for (let attempt = 0; attempt < 8; attempt++) {
    const frame = await readerFrame(page)
    const target = frame.locator('.doc-content').getByText(text, { exact: false }).first()
    await expect(target).toBeVisible()
    await target.scrollIntoViewIfNeeded()
    await target.click()
    const selected = await frame.evaluate(quote => {
      const root = document.querySelector('.doc-content') ?? document.body
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let node: Node | null = walker.nextNode()
      while (node) {
        const parent = node.parentElement
        if (parent?.closest('style, script')) {
          node = walker.nextNode()
          continue
        }
        const value = node.textContent ?? ''
        const start = value.indexOf(quote)
        if (start >= 0) {
          const range = document.createRange()
          range.setStart(node, start)
          range.setEnd(node, start + quote.length)
          const selection = document.getSelection()
          selection?.removeAllRanges()
          selection?.addRange(range)
          document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
          return true
        }
        node = walker.nextNode()
      }
      return false
    }, text)
    expect(selected).toBe(true)
    try {
      await expect(edit).toBeVisible({ timeout: 1_500 })
      return
    } catch {
      await page.waitForTimeout(200)
    }
  }
  await expect(edit).toBeVisible()
}

async function manualEdit(page: Page, quote: string, next: string) {
  await selectInReader(page, quote)
  await page.locator('[data-action="manual-edit"]').click()
  const field = page.getByLabel('修改选中文字')
  await field.fill(next)
  await page.locator('.ms-doc-reader-edit-actions button[type="submit"]').click()
  await expect(page.locator('.ms-doc-status[data-dirty]')).toHaveAttribute('data-dirty', 'false')
}

async function importFixture(page: Page, kind: 'html' | 'docx' | 'pptx', fileName: string) {
  await page.getByRole('button', { name: '打开文档' }).click()
  const dialog = page.getByRole('dialog', { name: '打开文档' })
  if (kind === 'docx') await dialog.getByText('本地 Word').click()
  if (kind === 'pptx') await dialog.getByText('本地 PPT').click()
  if (kind === 'html') await dialog.getByText('本地 HTML').click()
  await dialog.locator('input[type="file"]').setInputFiles(join(fixtureDir, fileName))
  await dialog.getByRole('button', { name: '打开', exact: true }).click()
  await expect(page.locator('.ms-doc-format')).toBeVisible()
  await expect(page.locator('[data-reader="ready"]')).toBeVisible()
}

async function exportDownload(page: Page) {
  const pending = page.waitForEvent('download')
  await page.locator('.ms-doc-export').click()
  return pending
}

async function quoteSelection(page: Page, text: string) {
  await selectInReader(page, text)
  await page.getByRole('button', { name: '添加到对话' }).click()
  await expect(page.getByText(/已附 \d+ 处引用/)).toBeVisible()
}

async function ensureModelSelected(page: Page) {
  const picker = page.getByRole('button', { name: /请选择模型|DeepSeek/ })
  await picker.first().waitFor({ timeout: 10_000 })
  if (await page.getByRole('button', { name: '请选择模型' }).isVisible().catch(() => false)) {
    await page.getByRole('button', { name: '请选择模型' }).click()
    const option = page.getByRole('option').first()
    if (await option.count()) await option.click()
    else await page.getByText(/DeepSeek/).first().click()
  }
  await expect(page.getByRole('button', { name: '请选择模型' })).toHaveCount(0)
}

async function waitForTurnEnd(page: Page) {
  const stop = page.getByRole('button', { name: /停止生成|Stop generating/ })
  const turnDone = page.getByText(/\d+\s*轮/)
  await Promise.race([
    stop.first().waitFor({ timeout: 45_000 }),
    turnDone.first().waitFor({ timeout: 45_000 }),
  ])
  await expect(stop).toHaveCount(0, { timeout: 180_000 })
  await expect(turnDone.first()).toBeVisible({ timeout: 180_000 })
}

async function sendAgentEdit(page: Page, prompt: string) {
  await ensureModelSelected(page)
  const box = page.getByRole('textbox', { name: /发消息或创建任务/ })
  await box.fill(prompt)
  const send = page.getByRole('button', { name: '发送消息' })
  await expect(send).toBeEnabled()
  await send.click()
  await waitForTurnEnd(page)
  const apply = page.getByRole('button', { name: '采用' })
  await apply.waitFor({ timeout: 8_000 }).catch(() => undefined)
  if (await apply.isVisible().catch(() => false)) {
    await apply.click()
    await expect(apply).toBeHidden()
  }
  await expect(page.locator('.ms-doc-status[data-dirty]')).toHaveAttribute('data-dirty', 'false', { timeout: 30_000 })
}

async function createDoc(page: Page, format: 'html' | 'docx' | 'pptx', title: string) {
  await page.getByRole('button', { name: '新建文档' }).click()
  const dialog = page.getByRole('dialog', { name: '新建文档' })
  await dialog.getByLabel('文档名称').fill(title)
  if (format === 'docx') await dialog.getByText('Word（.docx）').click()
  if (format === 'pptx') await dialog.getByText('PPT（.pptx）').click()
  const submit = format === 'docx' ? '创建 Word' : format === 'pptx' ? '创建 PPT' : '创建 HTML'
  await dialog.getByRole('button', { name: submit }).click()
  const badge = format === 'docx' ? 'DOCX' : format === 'pptx' ? 'PPTX' : 'HTML'
  await expect(page.locator('.ms-doc-format')).toHaveText(badge)
  await expect(page.locator('[data-reader="ready"]')).toBeVisible()
}

test.describe('default workbench e2e', () => {
  test('opens Matrix Studio on the workbench-only catalog', async ({ page }) => {
    await openStudio(page)
    await expect(page.locator('.dsh-matrix-studio-path')).toHaveAttribute('data-path', '工作台 / 创作')
    const labels = (await catalogLabels(page)).map(label => label.trim()).filter(Boolean)
    expect(labels).toEqual(['工作台'])
    await expect(page.getByText('自媒体')).toHaveCount(0)
    await expect(page.getByText('多媒体运营')).toHaveCount(0)
    await expect(page.getByText('股票')).toHaveCount(0)
    await expect(page.getByText('电商')).toHaveCount(0)
  })

  test('creates HTML, Word, and PPT documents from the workbench', async ({ page }) => {
    await openStudio(page)
    await createDoc(page, 'html', '真机新建 HTML')
    await page.getByRole('button', { name: '返回作品表' }).click()
    await createDoc(page, 'docx', '真机新建 Word')
    await page.getByRole('button', { name: '返回作品表' }).click()
    await createDoc(page, 'pptx', '真机新建 PPT')
    await page.getByRole('button', { name: '返回作品表' }).click()
    await expect(page.getByText('真机新建 HTML')).toBeVisible()
    await expect(page.getByText('真机新建 Word')).toBeVisible()
    await expect(page.getByText('真机新建 PPT')).toBeVisible()
  })

  test('imports HTML, edits, undoes, and exports', async ({ page }) => {
    await openStudio(page)
    await importFixture(page, 'html', 'static.html')
    await expect(page.locator('.ms-doc-format')).toHaveText('HTML')
    await manualEdit(page, '旧内容', '真机已改')
    const frame = await readerFrame(page)
    await expect(frame.getByText('真机已改')).toBeVisible()
    await expect(frame.getByText('保留原文一')).toBeVisible()
    await page.locator('button[aria-label="撤销"]').click()
    await expect((await readerFrame(page)).getByText('旧内容')).toBeVisible()
    await manualEdit(page, '旧内容', '真机已改')
    const download = await exportDownload(page)
    expect(download.suggestedFilename()).toMatch(/\.html$/)
    const html = await readFile(await download.path() ?? '', 'utf8')
    expect(html).toContain('真机已改')
    expect(html).toContain('保留原文一')
  })

  test('imports Word, edits, exports, and keeps collaborative reading without officeKit preview', async ({ page }) => {
    await openStudio(page)
    await importFixture(page, 'docx', 'complex.docx')
    await expect(page.locator('.ms-doc-format')).toHaveText('DOCX')
    await page.getByRole('tab', { name: '分页预览' }).click()
    const fallback = page.getByText('当前环境未启用分页渲染引擎（officeKit）')
    const preview = page.locator('iframe[title="Word 分页预览"]')
    await expect(fallback.or(preview)).toBeVisible()
    await page.getByRole('tab', { name: '协作阅读' }).click()
    await expect(page.locator('[data-reader="ready"]')).toBeVisible()
    await manualEdit(page, '原文', '新文')
    const download = await exportDownload(page)
    expect(download.suggestedFilename()).toMatch(/\.docx$/)
    const bytes = new Uint8Array(await readFile(await download.path() ?? ''))
    const xml = new TextDecoder().decode(unpackDocx(bytes)['word/document.xml'])
    expect([...xml.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(match => match[1]).join('')).toContain('第一段新文')
    expect(xml).toContain('第三段保持不动')
  })

  test('imports PPT, edits one slide, exports, and keeps collaborative editing without preview engine', async ({ page }) => {
    await openStudio(page)
    await importFixture(page, 'pptx', 'multi-slide.pptx')
    await expect(page.locator('.ms-doc-format')).toHaveText('PPTX')
    await page.getByRole('tab', { name: '幻灯片预览' }).click()
    const fallback = page.getByText('当前环境未启用幻灯片渲染引擎（officeKit）')
    const preview = page.locator('.ms-pptx-preview img, iframe[title="PPT 分页预览"]')
    await expect(fallback.or(preview.first())).toBeVisible()
    await page.getByRole('tab', { name: '协作编辑' }).click()
    await expect(page.locator('[data-reader="ready"]')).toBeVisible()
    await manualEdit(page, '金样封面', '金样封面页')
    const download = await exportDownload(page)
    expect(download.suggestedFilename()).toMatch(/\.pptx$/)
    const bytes = new Uint8Array(await readFile(await download.path() ?? ''))
    const parts = unpackPptx(bytes)
    const slide1 = new TextDecoder().decode(parts['ppt/slides/slide1.xml'])
    expect([...slide1.matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map(match => match[1]).join('')).toContain('金样封面页')
    expect(new TextDecoder().decode(parts['ppt/slides/slide2.xml'])).toContain('核心要点')
  })

  test('asks the agent to edit HTML, waits for the turn, and checks the result', async ({ page }) => {
    test.setTimeout(240_000)
    await openStudio(page)
    await importFixture(page, 'html', 'static.html')
    await quoteSelection(page, '旧内容')
    await sendAgentEdit(page, '只把引用的「旧内容」改成「真机对话已改」。其他文字、表格和图片一律不要改。')
    const frame = await readerFrame(page)
    const body = frame.locator('.doc-content')
    await expect(body).toContainText('真机对话已改')
    await expect(body).not.toContainText('旧内容')
    await expect(body).toContainText('保留原文一')
    await expect(body).toContainText('保留原文三')
    await expect(body).toContainText('封面说明保持不动。')
  })

  test('asks the agent to edit Word, waits for the turn, and checks the result', async ({ page }) => {
    test.setTimeout(240_000)
    await openStudio(page)
    await importFixture(page, 'docx', 'complex.docx')
    await quoteSelection(page, '第一段原文')
    await sendAgentEdit(page, '只把引用的「第一段原文」改成「第一段对话已改」。第三段和图表公式不要改。')
    const frame = await readerFrame(page)
    const body = frame.locator('.doc-content')
    await expect(body).toContainText('第一段对话已改')
    await expect(body).toContainText('第三段保持不动')
    const download = await exportDownload(page)
    const bytes = new Uint8Array(await readFile(await download.path() ?? ''))
    const xml = new TextDecoder().decode(unpackDocx(bytes)['word/document.xml'])
    expect([...xml.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(match => match[1]).join('')).toContain('第一段对话已改')
    expect(xml).toContain('第三段保持不动')
  })

  test('asks the agent to edit PPT, waits for the turn, and checks the result', async ({ page }) => {
    test.setTimeout(240_000)
    await openStudio(page)
    await importFixture(page, 'pptx', 'multi-slide.pptx')
    await quoteSelection(page, '金样封面')
    await sendAgentEdit(page, '只把引用的「金样封面」改成「金样对话封面」。其他幻灯片文字不要改。')
    const frame = await readerFrame(page)
    const body = frame.locator('.doc-content')
    await expect(body).toContainText('金样对话封面')
    await expect(body).toContainText('核心要点')
    const download = await exportDownload(page)
    const bytes = new Uint8Array(await readFile(await download.path() ?? ''))
    const parts = unpackPptx(bytes)
    const slide1 = new TextDecoder().decode(parts['ppt/slides/slide1.xml'])
    expect([...slide1.matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map(match => match[1]).join('')).toContain('金样对话封面')
    expect(new TextDecoder().decode(parts['ppt/slides/slide2.xml'])).toContain('核心要点')
  })

  test('keeps works after reload and does not rewrite the daily user profile', async ({ page }) => {
    const before = await snapshotUserProfile()
    await openStudio(page)
    await importFixture(page, 'html', 'static.html')
    await expect(page.locator('.ms-doc-title')).toContainText('static')
    await page.reload()
    await openStudio(page)
    await expect(page.getByText('static')).toBeVisible()
    const after = await snapshotUserProfile()
    expect(after).toEqual(before)
    const { home } = await hostState()
    expect(home).toBeTruthy()
    expect(home).not.toBe(before.userHome)
  })
})
