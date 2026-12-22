/**
 * The tool the model calls to edit a **PowerPoint (`.pptx`)** presentation.
 *
 * Uses a closed structured JSON schema (`deck`, `add_slide`, `duplicate_slide`,
 * `delete_slide`, `reorder_slides`, `update_slide`, `replace`, `style`)
 * delegating directly to `DocStore.applyPptxToolEdit` for surgical DrawingML /
 * PresentationML mutation and 6-gate pre-commit verification.
 */
import { docToolName } from '../shared/doc.js';
import { parsePptxProposalResult } from '../shared/pptx-proposal.js';
import { DocProposalError } from './doc-tool.js';
export const PPTX_TOOL_NAME = docToolName('pptx');
function describePptxProposal(value) {
    const rev = value.applied && value.revision ? `（已保存至 v${value.revision}）` : '';
    switch (value.mode) {
        case 'deck':
            return `已生成 16:9 中文 PPT (.pptx)，共 ${value.slides.length} 页${rev}。`;
        case 'add_slide':
            return `已新增 ${value.slides.length} 张幻灯片${rev}。`;
        case 'duplicate_slide':
            return `已克隆第 ${value.slideNumber} 张幻灯片${rev}。`;
        case 'delete_slide':
            return `已删除 ${value.slideNumbers.length} 张幻灯片${rev}。`;
        case 'reorder_slides':
            return `已调整幻灯片顺序${rev}。`;
        case 'update_slide':
            return `已更新第 ${value.slideNumber} 张幻灯片${rev}。`;
        case 'replace':
            return `已完成 ${value.edits.length} 处 PPT 精准手术替换（其余页面原样保留）${rev}。`;
        case 'style':
            return `已调整 PPT 目标样式${rev}。`;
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
const slideSchema = {
    type: 'object',
    properties: {
        layout: {
            type: 'string',
            enum: ['title', 'section', 'bullets', 'twoColumn', 'table', 'imageText', 'kpi', 'blank'],
            description: '幻灯片版式，默认为 bullets。',
        },
        title: { type: 'string', description: '页面标题。' },
        subtitle: { type: 'string', description: '封面或章节页副标题。' },
        body: { type: 'string', description: '正文段落或表格说明。' },
        bullets: { type: 'array', items: { type: 'string' }, description: '要点列表。' },
        leftTitle: { type: 'string' },
        leftBullets: { type: 'array', items: { type: 'string' } },
        rightTitle: { type: 'string' },
        rightBullets: { type: 'array', items: { type: 'string' } },
        headers: { type: 'array', items: { type: 'string' }, description: 'table 版式表头行。' },
        rows: { type: 'array', items: { type: 'array', items: { type: 'string' } }, description: 'table 版式数据行。' },
        kpis: {
            type: 'array',
            description: 'kpi 版式指标卡片列表（1~6 项）。',
            items: {
                type: 'object',
                properties: {
                    value: { type: 'string' },
                    label: { type: 'string' },
                    note: { type: 'string' },
                },
                required: ['value', 'label'],
                additionalProperties: false,
            },
        },
        imageSrc: { type: 'string', description: 'imageText 版式配图本地绝对路径或 data:image/*。' },
        imageAlt: { type: 'string' },
        background: { type: 'string', description: '背景色（6 位十六进制或色名如 white/yellow/darkblue）。' },
        notes: { type: 'string', description: '演讲者备注。' },
    },
    additionalProperties: false,
};
export function createPptxToolDefinition(docs) {
    return {
        name: PPTX_TOOL_NAME,
        environment: 'independent',
        description: '把对当前 **PPT (.pptx) 演示文稿** 的修改以结构化 JSON 直接提交给工作台，严禁输出原始 XML 或通过脚本写盘。\n'
            + '1. 整套起草：mode="deck" + theme("business"|"dark"|"warm"|"minimal") + slides（16:9 中文宽屏模板）。\n'
            + '2. 新增幻灯片：mode="add_slide" + position("before"|"after"|"end") + 可选 slideNumber + slides。\n'
            + '3. 克隆幻灯片：mode="duplicate_slide" + slideNumber + position("after"|"end")（100% 继承原模板母版）。\n'
            + '4. 删除幻灯片：mode="delete_slide" + slideNumbers（至少保留 1 页）。\n'
            + '5. 重排顺序：mode="reorder_slides" + order（全排列页码数组）或 from/to。\n'
            + '6. 更新单页：mode="update_slide" + slideNumber + background/notes/slide。\n'
            + '7. 局部精准修改：mode="replace" + edits（按 target 序号传 text / cells / imageSrc，并可附带 bold/italic/underline/color/background/highlight/fontSize/align 一次完成改字+调样式；非调整区及原生图表/SmartArt/动画物理锁定）。\n'
            + '8. 调整样式：mode="style" + target/targets（或 edits 批量；无选区时传 blockId+可选 rowIndex / slideNumber）+ align/bold/italic/underline/color/background/highlight/fontSize。',
        parameters: {
            type: 'object',
            properties: {
                mode: {
                    type: 'string',
                    enum: ['deck', 'add_slide', 'duplicate_slide', 'delete_slide', 'reorder_slides', 'update_slide', 'replace', 'style'],
                },
                requestId: { type: 'string' },
                prose: { type: 'string' },
                baseDocRevision: { type: 'integer' },
                theme: { type: 'string', enum: ['business', 'dark', 'warm', 'minimal'] },
                slides: { type: 'array', items: slideSchema },
                slide: slideSchema,
                position: { type: 'string', enum: ['before', 'after', 'end'] },
                slideNumber: { type: 'integer', description: '1 起算的幻灯片页码。' },
                slideNumbers: { type: 'array', items: { type: 'integer' } },
                order: { type: 'array', items: { type: 'integer' } },
                from: { type: 'integer' },
                to: { type: 'integer' },
                background: { type: 'string', description: '背景/底纹色（6 位十六进制如 FFF2CC 或色名 yellow/黄色）。' },
                notes: { type: 'string', description: '演讲者备注。' },
                edits: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            target: { type: 'integer' },
                            targets: { type: 'array', items: { type: 'integer' } },
                            blockId: { type: 'string' },
                            rowIndex: { type: 'integer' },
                            slideNumber: { type: 'integer' },
                            text: { type: 'string' },
                            cells: { type: 'array', items: { type: 'string' } },
                            imageSrc: { type: 'string' },
                            alt: { type: 'string' },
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
                target: { type: 'integer' },
                targets: { type: 'array', items: { type: 'integer' } },
                blockId: { type: 'string' },
                rowIndex: { type: 'integer' },
                text: { type: 'string' },
                cells: { type: 'array', items: { type: 'string' } },
                imageSrc: { type: 'string' },
                alt: { type: 'string' },
                align: { type: 'string', enum: ['left', 'center', 'right', 'justify'] },
                bold: { type: 'boolean' },
                italic: { type: 'boolean' },
                underline: { type: 'boolean' },
                color: { type: 'string' },
                highlight: { type: 'string' },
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
            render: (_args, value) => [{ type: 'text', text: describePptxProposal(value) }],
            presentationMeta: (_args, value) => value,
        },
        async execute(args, exec) {
            const parsed = parsePptxProposalResult(args);
            if (!parsed.ok)
                throw new DocProposalError(parsed.reason);
            if (!docs)
                return parsed.proposal;
            const sessionId = sessionIdFromExec(exec);
            const outcome = await docs.applyPptxToolEdit(parsed.proposal, sessionId, true);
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
export const PPTX_TOOL_DEFINITION = createPptxToolDefinition();
//# sourceMappingURL=pptx-tool.js.map