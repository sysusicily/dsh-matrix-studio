/**
 * The tool the model calls to write into a **Word (`.docx`)** document.
 *
 * Uses a closed structured JSON schema (`replace` / `insert` / `delete` /
 * `style` / `document`) instead of raw OOXML XML or shell scripts, delegating
 * directly to `DocStore.applyDocxToolEdit` for surgical DOM mutation and
 * pre-commit integrity verification.
 */
import { docToolName } from '../shared/doc.js';
import { parseDocxProposalResult } from '../shared/docx-proposal.js';
import { DocProposalError } from './doc-tool.js';
export const DOCX_TOOL_NAME = docToolName('docx');
function describeDocxProposal(value) {
    const rev = value.applied && value.revision ? `（已保存至 v${value.revision}）` : '';
    switch (value.mode) {
        case 'document':
            return `已生成规范 Word (.docx) 正文，共 ${value.blocks.length} 个结构块${rev}。`;
        case 'replace':
            return `已完成 ${value.edits.length} 处 Word 精准手术替换（非调整区原样保留）${rev}。`;
        case 'insert':
            return `已插入 ${value.blocks.length} 个 Word 结构块${rev}。`;
        case 'delete':
            return `已删除 ${value.targets.length} 处目标内容${rev}。`;
        case 'style':
            return `已调整目标段落样式${rev}。`;
    }
}
function sessionIdFromExec(exec) {
    if (exec === null || typeof exec !== 'object')
        return undefined;
    const raw = exec;
    if (typeof raw.sessionId === 'string' && raw.sessionId.length > 0)
        return raw.sessionId;
    const session = raw.session;
    if (typeof session?.id === 'string' && session.id.length > 0)
        return session.id;
    const agent = raw.agent;
    const agentSession = agent?.session;
    if (typeof agentSession?.id === 'string' && agentSession.id.length > 0)
        return agentSession.id;
    return undefined;
}
const docxBlockSchema = {
    type: 'object',
    properties: {
        kind: { type: 'string', enum: ['heading', 'paragraph', 'quote', 'code', 'list', 'table', 'pageBreak', 'image'] },
        level: { type: 'integer', description: 'heading 必填：1~6 级标题。' },
        text: { type: 'string', description: '段落/标题/引用/代码纯文本。' },
        runs: {
            type: 'array',
            description: '带行内样式的文本片段列表。',
            items: {
                type: 'object',
                properties: {
                    text: { type: 'string' },
                    bold: { type: 'boolean' },
                    italic: { type: 'boolean' },
                    underline: { type: 'boolean' },
                    strike: { type: 'boolean' },
                    color: { type: 'string', description: '6 位十六进制颜色，如 185ABD。' },
                    highlight: { type: 'string', description: 'Word 高亮色名，如 yellow/green/cyan。' },
                    fontSize: { type: 'number', description: '字号磅值（6~96）。' },
                },
                required: ['text'],
                additionalProperties: false,
            },
        },
        align: { type: 'string', enum: ['left', 'center', 'right', 'justify'] },
        ordered: { type: 'boolean', description: 'list 是否为有序列表。' },
        items: { type: 'array', items: { type: 'string' }, description: 'list 列表项。' },
        headers: { type: 'array', items: { type: 'string' }, description: 'table 表头行。' },
        rows: { type: 'array', items: { type: 'array', items: { type: 'string' } }, description: 'table 数据行。' },
        imageSrc: { type: 'string', description: 'image 本地绝对路径或 data:image/*。' },
        alt: { type: 'string' },
        widthPx: { type: 'number' },
        heightPx: { type: 'number' },
    },
    required: ['kind'],
    additionalProperties: false,
};
export function createDocxToolDefinition(docs) {
    return {
        name: DOCX_TOOL_NAME,
        environment: 'independent',
        description: '把对当前 **Word (.docx) 文档** 的修改以结构化 JSON 直接提交给工作台，严禁输出原始 HTML 或 OOXML XML。\n'
            + '1. 局部精准修改（默认）：mode="replace" + edits（按上下文 target 序号传 text / cells / blocks / imageSrc，并可附带 bold/italic/underline/color/background/highlight/fontSize/align/headingLevel 一次完成改字+调样式；非调整区及图表/公式/页眉页脚物理锁定）。\n'
            + '2. 插入内容：mode="insert" + position("before"|"after"|"end") + blocks。\n'
            + '3. 删除目标：mode="delete" + targets。\n'
            + '4. 调整样式：mode="style" + target/targets（或 edits 批量）+ headingLevel/align/bold/italic/underline/color/background/highlight/fontSize（支持中英文色名，以及段落与表格行/列/单元格背景底纹）。\n'
            + '5. 整篇起草：mode="document" + blocks（自动应用标准中文排版、w:eastAsia 字体与 DXA 表格）。',
        parameters: {
            type: 'object',
            properties: {
                mode: { type: 'string', enum: ['replace', 'insert', 'delete', 'style', 'document'] },
                requestId: { type: 'string' },
                prose: { type: 'string' },
                baseDocRevision: { type: 'integer' },
                position: { type: 'string', enum: ['before', 'after', 'end'] },
                target: { type: 'integer' },
                blockId: { type: 'string', description: '可选：未选中局部目标时，mode="style" 可直接指定大纲中的 blockId（如 tbl-XXXXXXXX 或段落 ID）。' },
                rowIndex: { type: 'integer', description: '可选：与 blockId 配合指定表格行号（0 起算，含表头）。' },
                targets: { type: 'array', items: { type: 'integer' } },
                blocks: { type: 'array', items: docxBlockSchema },
                edits: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            target: { type: 'integer' },
                            targets: { type: 'array', items: { type: 'integer' } },
                            blockId: { type: 'string' },
                            rowIndex: { type: 'integer' },
                            text: { type: 'string' },
                            blocks: { type: 'array', items: docxBlockSchema },
                            cells: { type: 'array', items: { type: 'string' } },
                            imageSrc: { type: 'string' },
                            alt: { type: 'string' },
                            headingLevel: { type: 'integer' },
                            align: { type: 'string', enum: ['left', 'center', 'right', 'justify'] },
                            bold: { type: 'boolean' },
                            italic: { type: 'boolean' },
                            underline: { type: 'boolean' },
                            color: { type: 'string' },
                            background: { type: 'string' },
                            highlight: { type: 'string' },
                            fontSize: { type: 'number' },
                        },
                        additionalProperties: false,
                    },
                },
                text: { type: 'string' },
                cells: { type: 'array', items: { type: 'string' } },
                imageSrc: { type: 'string' },
                alt: { type: 'string' },
                headingLevel: { type: 'integer' },
                align: { type: 'string', enum: ['left', 'center', 'right', 'justify'] },
                bold: { type: 'boolean' },
                italic: { type: 'boolean' },
                underline: { type: 'boolean' },
                color: { type: 'string' },
                background: { type: 'string', description: '段落或表格单元格背景底纹色（6 位十六进制如 FFF2CC 或色名 yellow/green/blue）。' },
                highlight: { type: 'string', description: '文字高亮色名（如 yellow/green/cyan）。' },
                fontSize: { type: 'number' },
            },
            required: ['mode'],
            additionalProperties: false,
        },
        output: {
            schema: {
                type: 'object',
                properties: {
                    mode: { type: 'string' },
                    applied: { type: 'boolean' },
                    revision: { type: 'integer' },
                    workId: { type: 'string' },
                },
            },
            render: (_args, value) => [{ type: 'text', text: describeDocxProposal(value) }],
            presentationMeta: (_args, value) => value,
        },
        async execute(args, exec) {
            const parsed = parseDocxProposalResult(args);
            if (!parsed.ok)
                throw new DocProposalError(parsed.reason);
            if (!docs)
                return parsed.proposal;
            const sessionId = sessionIdFromExec(exec);
            const outcome = await docs.applyDocxToolEdit(parsed.proposal, sessionId, true);
            if (!outcome.ok)
                throw new DocProposalError(outcome.reason);
            return {
                ...parsed.proposal,
                applied: true,
                revision: outcome.revision,
                workId: outcome.workId,
            };
        },
    };
}
export const DOCX_TOOL_DEFINITION = createDocxToolDefinition();
//# sourceMappingURL=docx-tool.js.map