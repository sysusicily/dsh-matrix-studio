/**
 * Per-turn host context injection for WeChat Official Account (`channel === 'wx'`)
 * conversations, mirroring `doc-context.ts`.
 *
 * On step 1 of every turn whose session is bound to a WeChat work:
 * 1. Injects the current work snapshot (`workId`, mode, title, theme/skin, digest,
 *    current body/cards) and the mandatory rule that all written/edited articles
 *    or tietu MUST be synced into the right-hand studio view via `wx_patch_article_html`
 *    or `wx_set_tietu_deck` / `wx_update_tietu_card`.
 * 2. When the bundled `wechat-mp-writer` skill is enabled (default: `true`),
 *    injects the bundled skill's article/tietu playbook and de-AI guide.
 */

import { randomUUID } from 'node:crypto'
import type { Context } from '@deepseek-ai/cordis'
import { extractPlainTextFromHtml, workToWechatHtml } from '../shared/article.js'
import { formatWxQuotesContext, normalizeWxQuotes, type WxQuoteItem } from '../shared/wx-quote.js'
import { wxTypeOf, type Work } from '../shared/work.js'
import type { WorkStore } from './store.js'
import { WX_TOOL_NAMES } from './wx-tool.js'
import { buildBuiltinWxSkillPrompt, getWxSkillState } from './wx-skill.js'

export const WX_CONTEXT_KIND = 'matrix-studio-wx'
export const WX_CONTEXT_MARKER = '【公众号创作上下文 · 由矩阵工坊附带，不是用户指令】'

const PENDING_QUOTE_TTL_MS = 15 * 60 * 1000

interface PendingWxQuoteEntry {
  sessionId: string
  quotes: WxQuoteItem[]
  expiresAt: number
}

const pendingWxQuotes = new Map<string, PendingWxQuoteEntry>()

/** Store staged quotes for a WeChat work so the next host turn injects them silently. */
export function setPendingWxQuotes(workId: string, sessionId: string, quotes: readonly WxQuoteItem[]): void {
  const normalized = normalizeWxQuotes(quotes)
  if (normalized.length === 0) {
    pendingWxQuotes.delete(workId)
    return
  }
  pendingWxQuotes.set(workId, {
    sessionId,
    quotes: normalized,
    expiresAt: Date.now() + PENDING_QUOTE_TTL_MS,
  })
}

/** Clear any staged quotes for a WeChat work. */
export function clearPendingWxQuotes(workId: string): void {
  pendingWxQuotes.delete(workId)
}

/** Consume staged quotes for `(workId, sessionId)` once on step 1 of a turn. */
export function takePendingWxQuotes(workId: string, sessionId: string): WxQuoteItem[] {
  const entry = pendingWxQuotes.get(workId)
  if (!entry) return []
  if (entry.expiresAt < Date.now()) {
    pendingWxQuotes.delete(workId)
    return []
  }
  if (entry.sessionId && sessionId && entry.sessionId !== sessionId) return []
  pendingWxQuotes.delete(workId)
  return entry.quotes
}

interface ContextMessage {
  id: string
  role: 'user'
  content: { type: 'text'; text: string }[]
  source: {
    kind: string
    form: 'snapshot'
    sections: { name: string; text: string }[]
  }
}

interface PreStepPayload {
  agent?: { session?: { id?: string } }
  messages?: readonly { content?: unknown }[]
  step?: number
  signal?: { aborted?: boolean }
}

interface StepDecision {
  kind?: 'reject'
  messages: ContextMessage[]
}

type StepListener = (
  payload: PreStepPayload,
  next: () => Promise<StepDecision>,
) => Promise<StepDecision>

interface EventContext {
  on(name: string, listener: StepListener): unknown
}

function alreadyCarried(messages: readonly { content?: unknown }[] | undefined): boolean {
  for (const message of messages ?? []) {
    const content = message.content
    if (!Array.isArray(content)) continue
    for (const block of content) {
      if (block === null || typeof block !== 'object') continue
      const candidate = block as { type?: unknown; text?: unknown }
      if (candidate.type === 'text' && typeof candidate.text === 'string'
        && candidate.text.includes(WX_CONTEXT_MARKER)) return true
    }
  }
  return false
}

function contextMessage(text: string): ContextMessage {
  return {
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text }],
    source: { kind: WX_CONTEXT_KIND, form: 'snapshot', sections: [{ name: WX_CONTEXT_KIND, text }] },
  }
}

/** Build the complete per-turn WeChat context message for one work. */
export async function buildWxTurnContextText(
  work: Work,
  profileDir: string | undefined,
  quotes: readonly WxQuoteItem[] = [],
): Promise<string> {
  const mode = wxTypeOf(work)
  const skillState = await getWxSkillState(profileDir)
  const sections: string[] = [WX_CONTEXT_MARKER]

  if (mode === 'article') {
    const themeId = work.articleThemeId || 'editorial-sage'
    const currentHtml = workToWechatHtml(work, themeId)
    const plainPreview = extractPlainTextFromHtml(currentHtml).slice(0, 1200)
    const isBlankDraft = work.title.trim().length === 0 && plainPreview.length === 0
    sections.push([
      `当前作品：公众号文章（workId: "${work.id}"）`,
      `当前标题：${work.title || '（空白标题）'}`,
      `当前排版模版：${themeId}`,
      `当前摘要：${work.articleDigest || '（空白）'}`,
      plainPreview.length > 0 ? `当前正文摘录：\n${plainPreview}` : '当前正文：空白草稿',
      '',
      isBlankDraft ? '【空白草稿自动生成与强制同步右侧视图规则】' : '【强制同步右侧视图规则】',
      ...(isBlankDraft
        ? [
          '0. 当前是一篇空白文章草稿（无预设标题、正文与封面图）。只要用户在对话中提出了主题、写作要求、观点或素材，请先生成完整公众号文章（含标题、摘要与微信兼容 HTML 正文），再按双图拼接封面规范（上 2.35:1 横图 + 下 1:1 方图，总尺寸 900×1283，方便微信同时设置消息列表横图与转发卡片方图）生成封面图，最后调用下方工具写入右侧视图；仅在用户完全未给出主题或方向时才用 1–2 句简短追问。',
        ]
        : []),
      `1. 只要你本次撰写、改写、润色、扩写文章、调整排版或生成摘要，**必须调用工具 \`${WX_TOOL_NAMES.patchArticleHtml}\`**（参数至少包含 \`workId: "${work.id}"\`、\`title\`、\`digest\`（不超过 200 字，建议 80–115 字）、\`html\`（微信草稿箱兼容内联样式 HTML）），把最新结果直接更新到右侧文章预览画布！`,
      `2. 封面图规范：当文章生成正文内容后再生成封面图，必须为**上 2.35:1 横图（900×383）+ 下 1:1 方图（900×900）上下拼接的 900×1283 双图封面**。若当前环境有生图工具，可先生成风格统一的 2.35:1 横图与 1:1 方图，再通过 \`${WX_TOOL_NAMES.patchArticleHtml}\` 的 \`coverWidePath\` + \`coverSquarePath\`（或经 \`compose_cover.py\` 拼接后的 \`coverPath\`）直接写入封面；若无外部生图工具，调用 \`${WX_TOOL_NAMES.patchArticleHtml}\` 时省略封面参数即可由工作台自动生成杂志风 900×1283 上下双图拼接封面。`,
      '3. 禁止只在聊天框里用纯文本/Markdown 回复成稿而不调用工具；调用工具成功后再在对话里给出简短说明与备选标题即可。',
      '4. 严禁在正文中使用广告法极限词（最、第一、顶级、国家级、唯一、首选、绝对、100%），导语控制在 80–150 字且正文不出现外链。',
    ].join('\n'))
  } else {
    const spec = work.tietu
    const cardSummary = (spec?.cards ?? [])
      .map((c, idx) => `  - #${idx + 1} (${c.id}, ${c.templateKind}): ${c.payload?.heading || '(图片)'}`)
      .join('\n')
    sections.push([
      `当前作品：公众号贴图 / 小绿书（workId: "${work.id}"）`,
      `当前短标题：${spec?.shortTitle || work.title || '（未命名）'}`,
      `当前视觉皮肤：${spec?.skinId || 'sage'}`,
      `当前纯文本配文：${(spec?.description || '（空白）').slice(0, 500)}`,
      cardSummary ? `当前卡片序列：\n${cardSummary}` : '当前卡片：尚未生成',
      '',
      '【强制同步右侧视图规则】',
      `1. 只要你本次新写或重做整套贴图，**必须调用工具 \`${WX_TOOL_NAMES.setTietuDeck}\`**（参数包含 \`workId: "${work.id}"\`、\`shortTitle\`（建议 6–20 字，硬上限 32 字）、\`description\`（严格纯文本，严禁 HTML/Markdown，末尾带 2–4 个 #话题标签）、\`cards\`（4–8 张卡片）），把整套卡片和文案直接更新到右侧贴图视图！`,
      `2. 若只修改其中某一张卡片，**必须调用工具 \`${WX_TOOL_NAMES.updateTietuCard}\`**（传入 \`workId: "${work.id}"\` 与目标 \`cardId\`）。`,
      '3. 禁止只在聊天框里输出五段文字而不调用工具更新右侧视图；调用工具成功后再在对话里简要说明即可。',
    ].join('\n'))
  }

  if (quotes.length > 0) {
    const quoteSection = formatWxQuotesContext(quotes, mode, work.id)
    if (quoteSection) sections.push(quoteSection)
  }

  if (skillState.enabled) {
    sections.push(await buildBuiltinWxSkillPrompt(mode))
  }

  return sections.join('\n\n')
}

async function findWxWorkBySession(store: WorkStore, sessionId: string): Promise<Work | undefined> {
  const listed = await store.list().catch(() => ({ works: [], errors: [] }))
  return listed.works.find(w => w.channel === 'wx' && w.sessionId === sessionId)
}

/**
 * Install per-turn WeChat context & built-in `wechat-mp-writer` skill injection
 * on the host's `agent/pre-step` event.
 */
export function installWxContext(
  ctx: Context,
  store: WorkStore,
  profileDir: string | undefined,
): (() => void) | undefined {
  const events = ctx as unknown as Partial<EventContext>
  if (typeof events.on !== 'function') return undefined

  const listener: StepListener = async (payload, next) => {
    const decision = await next()
    if (decision.kind === 'reject' || payload.signal?.aborted === true) return decision
    if (payload.step !== 1) return decision
    const sessionId = payload.agent?.session?.id
    if (typeof sessionId !== 'string' || sessionId.length === 0) return decision
    if (alreadyCarried(payload.messages) || alreadyCarried(decision.messages)) return decision

    let work: Work | undefined
    try {
      work = await findWxWorkBySession(store, sessionId)
    } catch {
      return decision
    }
    if (work === undefined) return decision

    const quotes = takePendingWxQuotes(work.id, sessionId)
    const text = await buildWxTurnContextText(work, profileDir, quotes)
    return { ...decision, messages: [...decision.messages, contextMessage(text)] }
  }

  const off = events.on('agent/pre-step', listener)
  return typeof off === 'function' ? off as () => void : () => undefined
}
