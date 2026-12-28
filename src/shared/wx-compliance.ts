/**
 * Built-in editorial & Advertising Law compliance engine for WeChat creations.
 * Pure, zero-IO module shared by AI turn prompts, live studio UI, and the push preflight gate.
 */

export type ComplianceSeverity = 'error' | 'warn' | 'info'

export type ComplianceCategory =
  | 'ad-law-extreme'
  | 'exaggerated-claim'
  | 'wx-inducement'
  | 'ai-cliche'
  | 'custom-forbidden'
  | 'lead-length'
  | 'paragraph-length'
  | 'visual-rhythm'

export interface ComplianceIssue {
  id: string
  category: ComplianceCategory
  severity: ComplianceSeverity
  word?: string
  suggestion?: string
  message: string
  index?: number
}

export interface ComplianceReport {
  ok: boolean
  errorCount: number
  warnCount: number
  infoCount: number
  leadChars?: number
  leadOk?: boolean
  longParagraphCount?: number
  issues: ComplianceIssue[]
}

interface ForbiddenRule {
  word: string
  category: 'ad-law-extreme' | 'exaggerated-claim' | 'wx-inducement' | 'ai-cliche'
  severity: ComplianceSeverity
  suggestion: string
}

/** Curated Advertising Law extreme words, exaggerated claims, inducement phrases, and AI cliches. */
const BUILTIN_RULES: readonly ForbiddenRule[] = [
  // Advertising Law extreme words (strictly blocked)
  { word: '最好用', category: 'ad-law-extreme', severity: 'error', suggestion: '实测非常顺手' },
  { word: '最好', category: 'ad-law-extreme', severity: 'error', suggestion: '体验出色' },
  { word: '最强', category: 'ad-law-extreme', severity: 'error', suggestion: '表现突出' },
  { word: '最大', category: 'ad-law-extreme', severity: 'error', suggestion: '规模显著' },
  { word: '最低', category: 'ad-law-extreme', severity: 'error', suggestion: '更具性价比' },
  { word: '最新', category: 'ad-law-extreme', severity: 'error', suggestion: '近期发布' },
  { word: '最具', category: 'ad-law-extreme', severity: 'error', suggestion: '颇具' },
  { word: '最佳', category: 'ad-law-extreme', severity: 'error', suggestion: '优选' },
  { word: '最高', category: 'ad-law-extreme', severity: 'error', suggestion: '处于前列' },
  { word: '最优', category: 'ad-law-extreme', severity: 'error', suggestion: '较优' },
  { word: '全网第一', category: 'ad-law-extreme', severity: 'error', suggestion: '颇具代表性' },
  { word: '行业第一', category: 'ad-law-extreme', severity: 'error', suggestion: '处于行业前列' },
  { word: '第一', category: 'ad-law-extreme', severity: 'error', suggestion: '前列' },
  { word: '顶级', category: 'ad-law-extreme', severity: 'error', suggestion: '高水准' },
  { word: '国家级', category: 'ad-law-extreme', severity: 'error', suggestion: '高标准' },
  { word: '唯一', category: 'ad-law-extreme', severity: 'error', suggestion: '少见' },
  { word: '首选', category: 'ad-law-extreme', severity: 'error', suggestion: '主流选择之一' },
  { word: '绝对', category: 'ad-law-extreme', severity: 'error', suggestion: '高度' },
  { word: '100%', category: 'ad-law-extreme', severity: 'error', suggestion: '完整覆盖' },
  { word: '史无前例', category: 'ad-law-extreme', severity: 'error', suggestion: '此前少见' },
  { word: '全网首发', category: 'ad-law-extreme', severity: 'error', suggestion: '率先实测分享' },
  { word: '终极', category: 'ad-law-extreme', severity: 'error', suggestion: '进阶' },
  { word: '万能', category: 'ad-law-extreme', severity: 'error', suggestion: '多场景适用' },
  // Exaggerated promises (strictly blocked)
  { word: '根治', category: 'exaggerated-claim', severity: 'error', suggestion: '有助于缓解' },
  { word: '包过', category: 'exaggerated-claim', severity: 'error', suggestion: '有助于提升通过率' },
  { word: '稳赚', category: 'exaggerated-claim', severity: 'error', suggestion: '具参考收益' },
  { word: '零风险', category: 'exaggerated-claim', severity: 'error', suggestion: '低风险' },
  { word: '立竿见影', category: 'exaggerated-claim', severity: 'error', suggestion: '较快见到改善' },
  { word: '永久有效', category: 'exaggerated-claim', severity: 'error', suggestion: '长期适用' },
  { word: '躺赚', category: 'exaggerated-claim', severity: 'error', suggestion: '自动化提效' },
  // WeChat inducement & violation warnings
  { word: '不转不是', category: 'wx-inducement', severity: 'warn', suggestion: '欢迎收藏备用' },
  { word: '转发领红包', category: 'wx-inducement', severity: 'warn', suggestion: '欢迎评论区交流' },
  { word: '转发领福利', category: 'wx-inducement', severity: 'warn', suggestion: '欢迎评论区交流' },
  { word: '集赞免费领', category: 'wx-inducement', severity: 'warn', suggestion: '欢迎留言讨论' },
  { word: '扫码立领现金', category: 'wx-inducement', severity: 'warn', suggestion: '可查看文末资料' },
  { word: '强制关注', category: 'wx-inducement', severity: 'warn', suggestion: '按需关注获取更新' },
  // AI cliches (soft editorial hints)
  { word: '综上所述', category: 'ai-cliche', severity: 'info', suggestion: '总结一下' },
  { word: '总而言之', category: 'ai-cliche', severity: 'info', suggestion: '归结起来' },
  { word: '不可否认的是', category: 'ai-cliche', severity: 'info', suggestion: '客观来看' },
  { word: '值得一提的是', category: 'ai-cliche', severity: 'info', suggestion: '另外需要注意' },
]

/** Neutral technical or ordinal phrases that must not trigger false positives on 第一 / 最. */
const NEUTRAL_CONTEXTS: ReadonlyArray<{ word: string; allow: RegExp }> = [
  { word: '第一', allow: /第一(步|次|个|篇|张|版|时间|段|章|节|天|页|行|列|位|名单)/ },
  { word: '最大', allow: /最大(值|长度|尺寸|上限|限制|宽度|高度|字节|支持)/ },
  { word: '最低', allow: /最低(要求|版本|配置|限度)/ },
  { word: '最高', allow: /最高(上限|支持|分辨率|版本)/ },
  { word: '最新', allow: /最新(版本|提交|记录|一条)/ },
]

export const ARTICLE_EDITORIAL_LIMITS = {
  leadMin: 80,
  leadMax: 150,
  paragraphTargetMax: 110,
  paragraphWarnMax: 150,
  rhythmAnchorChars: 450,
} as const

export const WX_ARTICLE_EDITORIAL_PROMPT = [
  '【微信公众号文章写作与排版规范】',
  '1. 格式铁律：输出必须为完全兼容微信公众号草稿箱的标准 HTML（仅使用 h2/h3/p/blockquote/ul/ol/li/strong/em/img/figure/figcaption/pre/code/table/hr，严禁 <style>/<script>/class/var(--*)）。',
  '2. 导语要求：开头第一段控制在 80–150 字，直击痛点并明确说明「这篇文章解决什么问题 / 读完能收获什么」，禁止空洞套话开场。',
  '3. 结构要求：采用「导语 → 3~5 个逻辑递进的 H2 小节 → 结尾总结与轻互动提问」结构，每 300–450 字插入小标题、引用金句、要点列表或配图打破视觉疲劳。',
  '4. 手机段落要求：每段控制在 40–110 字（手机 2–4 行），每段最多 1–2 处加粗，3 项及以上并列内容改为列表。',
  '5. 广告法禁用词红线：严禁出现「最（最好/最强/最佳/最大等）、第一、顶级、国家级、唯一、首选、绝对、100%、史无前例、全网首发、终极、万能、根治、包过」等极限词与夸大承诺词，一律改用客观、可验证表述。',
].join('\n')

export const WX_TIETU_EDITORIAL_PROMPT = [
  '【微信公众号贴图（newspic）创作规范】',
  '1. 标题：严格建议 ≤20 字（微信接口硬上限 32 字），抓痛点或给明确收益。',
  '2. 描述信息格式铁律：必须为纯文本格式（Plain Text），严禁包含任何 HTML 标签或 Markdown 符号（如 **加粗**、## 标题、[链接](url)、> 引用），仅使用纯文字、自然换行、适度 Emoji 与末尾 3–6 个 #话题标签，总长 ≤1000 字。',
  '3. 卡片分镜：默认规划 4–9 张 3:4（1080×1440）信息卡（封面钩子 / 痛点对比 / 要点清单 / 实拍标注 / 步骤上手 / 互动收尾），单卡字数精炼易读。',
  '4. 广告法禁用词红线：标题、卡片文案与描述文本一律不得出现「最、第一、顶级、国家级、唯一、首选、绝对、100%」等极限词，改用客观表述。',
].join('\n')

function stripHtmlTags(html: string): string {
  return html
    .replaceAll(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replaceAll(/<br\s*\/?>/gi, '\n')
    .replaceAll(/<\/(p|div|h[1-6]|li|blockquote|section|tr)>/gi, '\n')
    .replaceAll(/<[^>]+>/g, '')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
}

function extractParagraphsFromHtml(html: string): string[] {
  const matches: string[] = []
  const re = /<p\b[^>]*>([\s\S]*?)<\/p>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    const text = stripHtmlTags(m[1] ?? '').trim()
    if (text.length > 0) matches.push(text)
  }
  if (matches.length > 0) return matches
  return stripHtmlTags(html)
    .split(/\n+/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
}

function charLen(text: string): number {
  return [...text].length
}

function isNeutralContext(text: string, word: string, index: number): boolean {
  const slice = text.slice(index, index + word.length + 4)
  for (const entry of NEUTRAL_CONTEXTS) {
    if (entry.word === word && entry.allow.test(slice)) return true
  }
  return false
}

export interface ScanComplianceInput {
  mode: 'article' | 'tietu'
  title?: string
  html?: string
  plainText?: string
  customForbiddenWords?: readonly string[]
}

export function scanWxCompliance(input: ScanComplianceInput): ComplianceReport {
  const bodyText = input.mode === 'article'
    ? stripHtmlTags(input.html ?? input.plainText ?? '')
    : (input.plainText ?? '')
  const combined = [input.title ?? '', bodyText].filter(s => s.trim().length > 0).join('\n')

  const issues: ComplianceIssue[] = []
  const coveredRanges: Array<[number, number]> = []
  let seq = 0

  const overlaps = (start: number, end: number): boolean =>
    coveredRanges.some(([s, e]) => start < e && end > s)

  // Check longer words first so "最好用" matches before "最好", "全网第一" before "第一".
  const sortedRules = [...BUILTIN_RULES].sort((a, b) => b.word.length - a.word.length)
  for (const rule of sortedRules) {
    let from = 0
    while (from < combined.length) {
      const idx = combined.indexOf(rule.word, from)
      if (idx < 0) break
      const end = idx + rule.word.length
      from = end
      if (overlaps(idx, end)) continue
      if (isNeutralContext(combined, rule.word, idx)) continue
      coveredRanges.push([idx, end])
      issues.push({
        id: `cmp-${++seq}`,
        category: rule.category,
        severity: rule.severity,
        word: rule.word,
        suggestion: rule.suggestion,
        index: idx,
        message: rule.category === 'ad-law-extreme'
          ? `检测到广告法极限词「${rule.word}」，建议改为「${rule.suggestion}」`
          : rule.category === 'exaggerated-claim'
            ? `检测到夸大承诺词「${rule.word}」，建议改为「${rule.suggestion}」`
            : rule.category === 'wx-inducement'
              ? `检测到微信高危诱导表述「${rule.word}」，建议改为「${rule.suggestion}」`
              : `检测到 AI 套话「${rule.word}」，建议优化为「${rule.suggestion}」`,
      })
    }
  }

  // Account-level custom forbidden words
  for (const rawWord of input.customForbiddenWords ?? []) {
    const word = rawWord.trim()
    if (word.length === 0) continue
    const idx = combined.indexOf(word)
    if (idx < 0) continue
    issues.push({
      id: `cmp-${++seq}`,
      category: 'custom-forbidden',
      severity: 'error',
      word,
      suggestion: '',
      index: idx,
      message: `命中当前账号自定义禁用词「${word}」`,
    })
  }

  let leadChars: number | undefined
  let leadOk: boolean | undefined
  let longParagraphCount: number | undefined

  if (input.mode === 'article' && (input.html ?? input.plainText ?? '').trim().length > 0) {
    const paras = extractParagraphsFromHtml(input.html ?? input.plainText ?? '')
    if (paras.length > 0) {
      const firstLen = charLen(paras[0]!)
      leadChars = firstLen
      leadOk = firstLen >= ARTICLE_EDITORIAL_LIMITS.leadMin && firstLen <= ARTICLE_EDITORIAL_LIMITS.leadMax
      if (!leadOk) {
        issues.push({
          id: `cmp-${++seq}`,
          category: 'lead-length',
          severity: 'warn',
          message: firstLen < ARTICLE_EDITORIAL_LIMITS.leadMin
            ? `导语偏短（当前 ${firstLen} 字），建议 80–150 字并清晰说明「这篇文章解决什么问题」`
            : `导语偏长（当前 ${firstLen} 字），建议精简至 80–150 字，确保手机首屏一屏看完`,
        })
      }

      const longParas = paras.filter(p => charLen(p) > ARTICLE_EDITORIAL_LIMITS.paragraphWarnMax)
      longParagraphCount = longParas.length
      if (longParas.length > 0) {
        issues.push({
          id: `cmp-${++seq}`,
          category: 'paragraph-length',
          severity: 'warn',
          message: `有 ${longParas.length} 个正文段落超过 ${ARTICLE_EDITORIAL_LIMITS.paragraphWarnMax} 字，建议拆分为 40–110 字短段以提升手机阅读体验`,
        })
      }

      const totalBodyChars = paras.reduce((sum, p) => sum + charLen(p), 0)
      const anchorCount = ((input.html ?? '').match(/<(h2|h3|blockquote|ul|ol|figure|img|hr)\b/gi) ?? []).length
      if (totalBodyChars > 600 && anchorCount === 0) {
        issues.push({
          id: `cmp-${++seq}`,
          category: 'visual-rhythm',
          severity: 'info',
          message: '全文缺少小标题、引用或列表等视觉锚点，建议每 300–450 字插入结构分层',
        })
      }
    }
  }

  const errorCount = issues.filter(i => i.severity === 'error').length
  const warnCount = issues.filter(i => i.severity === 'warn').length
  const infoCount = issues.filter(i => i.severity === 'info').length

  return {
    ok: errorCount === 0,
    errorCount,
    warnCount,
    infoCount,
    ...(leadChars !== undefined ? { leadChars } : {}),
    ...(leadOk !== undefined ? { leadOk } : {}),
    ...(longParagraphCount !== undefined ? { longParagraphCount } : {}),
    issues,
  }
}

/**
 * Replace all detected extreme / exaggerated / inducement words with their curated objective alternatives.
 * Preserves HTML tags when operating on HTML content by only transforming text outside `<...>`.
 */
export function applyObjectiveReplacements(content: string, issues: readonly ComplianceIssue[]): string {
  const replaceable = issues
    .filter((i): i is ComplianceIssue & { word: string; suggestion: string } =>
      typeof i.word === 'string' && i.word.length > 0 && typeof i.suggestion === 'string' && i.suggestion.length > 0,
    )
    .sort((a, b) => b.word.length - a.word.length)

  if (replaceable.length === 0) return content

  // Split around HTML tags so attributes/tag names are never touched.
  const parts = content.split(/(<[^>]+>)/g)
  return parts.map(part => {
    if (part.startsWith('<') && part.endsWith('>')) return part
    let next = part
    for (const item of replaceable) {
      let from = 0
      while (from < next.length) {
        const idx = next.indexOf(item.word, from)
        if (idx < 0) break
        if (isNeutralContext(next, item.word, idx)) {
          from = idx + item.word.length
          continue
        }
        next = `${next.slice(0, idx)}${item.suggestion}${next.slice(idx + item.word.length)}`
        from = idx + item.suggestion.length
      }
    }
    return next
  }).join('')
}
