/**
 * The tool the model calls to write into an **HTML** document.
 *
 * One tool per document format, so a conversation asks for the shape that
 * format can actually hold and several formats can be registered side by side
 * without one shadowing another. {@link HTML_TOOL_NAME} is this format's name;
 * `docToolName('docx')` will be a different one, and its definition will say
 * what Word can hold rather than sharing this one's HTML vocabulary.
 *
 * It only proposes. Nothing here reads the store or writes a block: the
 * proposal names a request id the host froze before the turn, and the canvas
 * applies it through `applyDocPatch` / `adoptDoc`, where the revision and the
 * frozen scope are checked again.
 *
 * The definition is written out by hand instead of with the host's
 * `defineTool` helper. This package does not depend on `@deepseek-ai/dsh-tools`,
 * and the registry only requires `name`, `description`, `parameters`, and an
 * `output` that can render one value — the shape below.
 */
import { DOC_TOOL_NAME, parseProposal, type Proposal } from '../shared/doc.js'
import { validateDocHtml } from '../shared/doc-sanitize.js'
import { DOC_STYLE_GUIDE } from '../shared/doc-theme.js'

/** The model-facing name of the HTML document tool. */
export const HTML_TOOL_NAME = DOC_TOOL_NAME

/** Why a proposal could not be produced, in words the model can act on. */
export class DocProposalError extends Error {
  readonly code = 'DOC_PROPOSAL_INVALID'
}

/**
 * The subset of a host tool definition this package registers. The host
 * validates the real contract; this type keeps the literal below honest
 * without pulling the tool package into the dependency graph.
 */
export interface HostToolDefinition {
  name: string
  description: string
  environment?: 'bound' | 'explicit' | 'independent'
  parameters: Record<string, unknown>
  output: {
    schema: Record<string, unknown>
    render(args: unknown, value: unknown): { type: 'text'; text: string }[]
    presentationMeta?(args: unknown, value: unknown): unknown
  }
  execute(args: unknown, exec: unknown): Promise<unknown>
}

/**
 * The HTML the model may write.
 *
 * This is the whole standard content vocabulary, not the block editor's subset.
 * Blocks, headings, lists, tables, quotes and images get per-block revisions and
 * character-anchored edits; anything else — a definition list, a `<details>`, a
 * `<mark>`, a set of form controls — is stored whole as one sanitized fragment,
 * so the author's markup survives instead of being flattened to text. What is
 * refused is only what executes or embeds: scripts, stylesheets, frames, plugin
 * hosts, media players, and event-handler or `javascript:` attributes.
 */
export const HTML_VOCABULARY = [
  '结构：p h1–h6 blockquote pre hr div section article header footer main nav aside address',
  '列表：ul ol li dl dt dd menu',
  '表格：table thead tbody tfoot tr th td caption colgroup col（支持 colspan / rowspan）',
  '其它块：figure figcaption details summary dialog fieldset legend form',
  '行内：strong b em i u s strike del ins code mark sub sup small big kbd samp var abbr cite q dfn time',
  '         span label output meter progress data bdi bdo ruby rt rp wbr br',
  '控件：input button select option optgroup textarea datalist',
  '样式与图形：style（自定义 CSS，禁止 @import 与外部 URL）、行内 style、class/id、内联 svg 矢量图表与插画',
  '链接与媒体：a（http/https/mailto/#锚点）；img 只接受本 profile 已持有的 data:/blob: 图片',
].join('\n')

/** Why a proposal was refused, spelled out so the model can correct itself. */
const REFUSAL = `${HTML_TOOL_NAME} 需要一条完整提案：kind="document" 时给 requestId、baseDocRevision、html；`
  + 'kind="ranges" 时给 requestId 和 edits（每项 rangeId、baseRevision、replacementText）。'
  + 'requestId 与 baseRevision 必须与对话里给出的编辑上下文完全一致。'

/**
 * Validate one tool call as a proposal.
 * @param input - model-supplied arguments.
 * @returns the proposal, unchanged.
 * @throws DocProposalError when the arguments are not a complete proposal.
 */
export function proposeDocEdit(input: unknown): Proposal {
  const proposal = typeof input === 'object' && input !== null ? parseProposal(input) : null
  if (proposal === null) throw new DocProposalError(REFUSAL)
  if (proposal.kind === 'document') {
    const check = validateDocHtml(proposal.html)
    if (!check.ok) throw new DocProposalError(check.reason)
  }
  return proposal
}

/** One rendered line per proposal, so the transcript reads like an answer. */
export function describeProposal(proposal: Proposal): string {
  return proposal.kind === 'document'
    ? `已按当前正文（v${proposal.baseDocRevision}）准备好整篇写入，共 ${[...proposal.html].length} 个字符。`
    : `已准备好 ${proposal.edits.length} 处局部改写。`
}

const editItem: Record<string, unknown> = {
  type: 'object',
  properties: {
    rangeId: { type: 'string', description: '引用编号，取自上下文。' },
    baseRevision: { type: 'integer', description: '该段落版本号，取自上下文。' },
    replacementText: { type: 'string', description: '替换后的纯文本，不换行；空串表示删除。' },
  },
  required: ['rangeId', 'baseRevision', 'replacementText'],
  additionalProperties: false,
}

/**
 * Tool definition for an HTML document conversation.
 *
 * `parameters` goes to the model as JSON Schema. `output.render` is the line the
 * user reads, and `presentationMeta` carries the machine-readable proposal so
 * the canvas applies it without scraping prose.
 */
export const DOC_TOOL_DEFINITION: HostToolDefinition = {
  name: HTML_TOOL_NAME,
  environment: 'independent',
  description: '把对当前 **HTML 文档** 的写入建议交给工作台。用户要求起草、改写、续写或重写时调用它提交，'
    + '不要在回复正文里复述 HTML。整篇写入用 kind="document"，局部改写用 kind="ranges"。'
    + 'requestId 与 baseRevision 必须原样取自对话中的【文档编辑上下文】，不要自己编造。'
    + '若调用返回【HTML 预校验未通过】错误，必须立即根据报错自动修复 HTML/CSS 并重新调用本工具，直到校验通过后再向用户回复。\n'
    + `html 可以是标准 HTML 的任何内容标签，并支持丰富的视觉样式与排版组件：\n${HTML_VOCABULARY}\n\n${DOC_STYLE_GUIDE}`,
  parameters: {
    type: 'object',
    properties: {
      kind: { type: 'string', enum: ['document', 'ranges'], description: 'document 为整篇替换，ranges 为按引用局部改写。' },
      requestId: { type: 'string', description: '【文档编辑上下文】里的 requestId。' },
      baseDocRevision: { type: 'integer', description: 'kind=document 时必填：上下文里的正文版本号。' },
      html: {
        type: 'string',
        description: 'kind=document 时的完整 HTML 正文。支持标准内容标签（结构、列表、表格、figure/details 等块，'
          + 'mark/sub/sup/kbd 等行内标记，以及表单控件）、内置主题与组件 class、自定义 <style> / 行内 style 与内联 <svg>；'
          + '不支持脚本、iframe、媒体播放器与事件属性。请设计美观、色彩丰富、层次分明的 HTML 页面。',
      },
      edits: { type: 'array', description: 'kind=ranges 时的改写列表，每个 rangeId 恰好一次。', items: editItem },
    },
    required: ['kind', 'requestId'],
    additionalProperties: false,
  },
  output: {
    schema: {
      type: 'object',
      properties: {
        kind: { type: 'string' },
        requestId: { type: 'string' },
        baseDocRevision: { type: 'integer' },
        html: { type: 'string' },
        edits: { type: 'array', items: editItem },
      },
      required: ['kind', 'requestId'],
      additionalProperties: false,
    },
    render: (_args, value) => [{ type: 'text', text: describeProposal(value as Proposal) }],
    presentationMeta: (_args, value) => value,
  },
  /** Validate the call, then hand the same object to the canvas as metadata. */
  async execute(args) {
    return proposeDocEdit(args)
  },
}
