import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The topic card and the text it puts in front of a model turn.
 * Assembling the brief prompt is a pure function so the same wording is used
 * by the page, the tests, and any later caller.
 */
import { useState } from 'react';
import { BRIEF_LIMITS, charCountOf } from '../shared/work.js';
import { Glyph } from './glyphs.js';
/** What an empty optional field means to the model. These are never stored. */
export const BRIEF_DEFAULTS = {
    requirements: '信息清楚、语气平实',
    audience: '对该话题有兴趣的普通读者',
    tone: '克制可信',
    length: '1000–1500 字',
};
/** Preset choices the card offers. A free value typed elsewhere still works. */
export const TONE_OPTIONS = ['克制可信', '温和亲切', '直接犀利', '轻松有趣'];
export const LENGTH_OPTIONS = ['800–1000 字', '1000–1500 字', '1500–2200 字'];
/**
 * The first content block of every pipeline turn: the brief, with defaults
 * filled in for blank fields, followed by this round's instruction.
 */
export function briefPrompt(brief, options = {}) {
    const instruction = (options.instruction ?? '').trim();
    if (brief === undefined)
        return instruction;
    const lines = [
        '【选题】',
        `主题：${brief.topic}`,
        `要求：${brief.requirements ?? BRIEF_DEFAULTS.requirements}`,
        `受众：${brief.audience ?? BRIEF_DEFAULTS.audience}`,
        `语气：${brief.tone ?? BRIEF_DEFAULTS.tone}`,
        `篇幅：${brief.length ?? BRIEF_DEFAULTS.length}`,
    ];
    const head = lines.join('\n');
    return instruction.length === 0 ? head : `${head}\n\n【这一轮】\n${instruction}`;
}
/**
 * The complete turn text: brief, then each material, then the instruction.
 *
 * Order is fixed so the model reads the material as reference rather than as an
 * instruction, and so repeated turns reuse the same prefix. A material trimmed
 * to fit the budget is labelled 节选 so the model knows it is incomplete.
 */
export function turnPrompt(input) {
    const parts = [];
    const head = briefPrompt(input.brief);
    if (head.length > 0)
        parts.push(head);
    const materials = input.materials ?? [];
    materials.forEach((material, index) => {
        if (material.text.trim().length === 0) {
            // Out of budget: say so instead of sending an empty body.
            parts.push(`【素材 ${index + 1}/${materials.length} · ${material.title}（超出预算，未发送）】`);
            return;
        }
        const label = material.partial ? '节选' : '全文';
        parts.push(`【素材 ${index + 1}/${materials.length} · ${material.title}（${label}）】\n${material.text}`);
    });
    const instruction = (input.instruction ?? '').trim();
    if (instruction.length > 0)
        parts.push(`【这一轮】\n${instruction}`);
    return parts.join('\n\n');
}
function draftOf(brief) {
    return {
        fields: {
            topic: brief?.topic ?? '',
            requirements: brief?.requirements ?? '',
            audience: brief?.audience ?? '',
            tone: brief?.tone ?? BRIEF_DEFAULTS.tone,
            length: brief?.length ?? BRIEF_DEFAULTS.length,
        },
        chosen: {
            requirements: (brief?.requirements ?? '').length > 0,
            audience: (brief?.audience ?? '').length > 0,
            tone: brief?.tone !== undefined,
            length: brief?.length !== undefined,
        },
    };
}
/** The topic card. Only the topic blocks the start button. */
export function BriefCard({ t, brief, collapsed, saving, error, onSave, onStart, onExpand, sources, onAddMaterial, onRemoveMaterial, estimateChars, addingMaterial, materialError, }) {
    const [draft, setDraft] = useState(() => draftOf(brief));
    const [boundTopic, setBoundTopic] = useState(brief?.topic ?? '');
    const [local, setLocal] = useState(undefined);
    const [link, setLink] = useState('');
    const [pastedOpen, setPastedOpen] = useState(false);
    const [pasted, setPasted] = useState('');
    // A different work means a different card. Re-sync rather than carry the
    // previous work's text into this one.
    if ((brief?.topic ?? '') !== boundTopic && local === undefined) {
        setBoundTopic(brief?.topic ?? '');
        setDraft(draftOf(brief));
    }
    const fields = draft.fields;
    const chosen = draft.chosen;
    const topic = fields.topic.trim();
    const topicCount = charCountOf(fields.topic);
    const tooLong = charCountOf(topic) > BRIEF_LIMITS.topic;
    const canStart = topic.length > 0 && !tooLong && !saving;
    const sourceCount = sources?.length ?? 0;
    const materialsExpanded = sourceCount > 0 || addingMaterial === true || materialError !== undefined || pastedOpen;
    if (collapsed) {
        return (_jsxs("div", { className: "dsh-matrix-studio-brief", "data-brief": "collapsed", children: [_jsx("span", { className: "dsh-matrix-studio-brief-mark", "aria-hidden": "true", children: _jsx(Glyph, { name: "sparkles", size: 14 }) }), _jsxs("div", { className: "dsh-matrix-studio-brief-summary", children: [_jsx("span", { className: "dsh-matrix-studio-brief-summary-label", children: t('briefTopic') }), _jsx("span", { "data-brief-topic": "", children: brief?.topic ?? t('briefTitle') })] }), _jsxs("span", { className: "dsh-matrix-studio-brief-tags", children: [brief?.tone !== undefined ? _jsx("span", { className: "dsh-matrix-studio-brief-tag", "data-tone": "", children: brief.tone }) : null, brief?.length !== undefined ? _jsx("span", { className: "dsh-matrix-studio-brief-tag", children: brief.length }) : null, sourceCount > 0 ? _jsxs("span", { className: "dsh-matrix-studio-brief-tag", children: [t('materialsTitle'), " ", t('materialsCount', { n: sourceCount })] }) : null] }), _jsxs("button", { type: "button", "data-action": "edit-brief", onClick: onExpand, children: [_jsx(Glyph, { name: "config", size: 12 }), t('briefEdit')] })] }));
    }
    /** The topic is the only field that blocks; everything else is optional. */
    function inputOf() {
        if (!canStart) {
            setLocal(tooLong ? t('briefTopicTooLong', { max: BRIEF_LIMITS.topic }) : t('briefTopicRequired'));
            return undefined;
        }
        setLocal(undefined);
        // Only a field the user touched is written. A default shown on the card is
        // prompt-only and never lands on the work.
        return {
            topic,
            ...(chosen.requirements && fields.requirements.trim().length > 0 ? { requirements: fields.requirements.trim() } : {}),
            ...(chosen.audience && fields.audience.trim().length > 0 ? { audience: fields.audience.trim() } : {}),
            ...(chosen.tone && fields.tone.trim().length > 0 ? { tone: fields.tone.trim() } : {}),
            ...(chosen.length && fields.length.trim().length > 0 ? { length: fields.length.trim() } : {}),
        };
    }
    function submit(event) {
        event.preventDefault();
        const input = inputOf();
        if (input !== undefined)
            onSave(input);
    }
    function start() {
        const input = inputOf();
        if (input !== undefined)
            onStart(input);
    }
    function pickTone(value) {
        setDraft(state => ({ fields: { ...state.fields, tone: value }, chosen: { ...state.chosen, tone: true } }));
    }
    function pickLength(value) {
        setDraft(state => ({ fields: { ...state.fields, length: value }, chosen: { ...state.chosen, length: true } }));
    }
    return (_jsxs("form", { className: "dsh-matrix-studio-brief", "data-brief": "open", onSubmit: submit, children: [_jsxs("header", { className: "dsh-matrix-studio-brief-head", children: [_jsx("span", { className: "dsh-matrix-studio-brief-mark", "aria-hidden": "true", children: _jsx(Glyph, { name: "sparkles", size: 16 }) }), _jsxs("div", { className: "dsh-matrix-studio-brief-intro", children: [_jsx("h3", { children: t('briefTitle') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('briefLead') })] }), _jsx("span", { className: "dsh-matrix-studio-brief-required", children: t('briefRequired') })] }), _jsxs("label", { className: "dsh-matrix-studio-field dsh-matrix-studio-field-topic", children: [_jsxs("span", { className: "dsh-matrix-studio-field-head", children: [_jsx("span", { children: t('briefTopic') }), _jsxs("span", { className: "dsh-matrix-studio-char-count", "data-over": tooLong ? 'true' : 'false', children: [topicCount, "/", BRIEF_LIMITS.topic] })] }), _jsx("input", { "aria-label": t('briefTopic'), "data-field": "topic", value: fields.topic, maxLength: BRIEF_LIMITS.topic, placeholder: t('briefTopicHint'), autoFocus: true, onChange: event => {
                            setLocal(undefined);
                            setDraft(state => ({ ...state, fields: { ...state.fields, topic: event.target.value } }));
                        } })] }), _jsxs("div", { className: "dsh-matrix-studio-brief-picks", children: [_jsxs("div", { className: "dsh-matrix-studio-field", children: [_jsx("span", { children: t('briefTone') }), _jsx("div", { className: "dsh-matrix-studio-pill-group", role: "group", "aria-label": t('briefTone'), children: TONE_OPTIONS.map(option => (_jsx("button", { type: "button", className: "dsh-matrix-studio-pill-pick", "aria-pressed": fields.tone === option, "data-chosen": chosen.tone && fields.tone === option ? 'true' : 'false', onClick: () => { pickTone(option); }, children: option }, option))) }), _jsx("select", { "aria-label": t('briefTone'), "data-field": "tone", className: "dsh-matrix-studio-sr-only", tabIndex: -1, "aria-hidden": "true", value: fields.tone, onChange: event => { pickTone(event.target.value); }, children: TONE_OPTIONS.map(option => _jsx("option", { value: option, children: option }, option)) })] }), _jsxs("div", { className: "dsh-matrix-studio-field", children: [_jsx("span", { children: t('briefLength') }), _jsx("div", { className: "dsh-matrix-studio-pill-group", role: "group", "aria-label": t('briefLength'), children: LENGTH_OPTIONS.map(option => (_jsx("button", { type: "button", className: "dsh-matrix-studio-pill-pick", "aria-pressed": fields.length === option, "data-chosen": chosen.length && fields.length === option ? 'true' : 'false', onClick: () => { pickLength(option); }, children: option }, option))) }), _jsx("select", { "aria-label": t('briefLength'), "data-field": "length", className: "dsh-matrix-studio-sr-only", tabIndex: -1, "aria-hidden": "true", value: fields.length, onChange: event => { pickLength(event.target.value); }, children: LENGTH_OPTIONS.map(option => _jsx("option", { value: option, children: option }, option)) })] })] }), _jsxs("div", { className: "dsh-matrix-studio-brief-grid", children: [_jsxs("label", { className: "dsh-matrix-studio-field", children: [_jsx("span", { children: t('briefRequirements') }), _jsx("textarea", { "aria-label": t('briefRequirements'), "data-field": "requirements", rows: 2, maxLength: BRIEF_LIMITS.requirements, placeholder: BRIEF_DEFAULTS.requirements, value: fields.requirements, onChange: event => {
                                    const value = event.target.value;
                                    setDraft(state => ({
                                        fields: { ...state.fields, requirements: value },
                                        chosen: { ...state.chosen, requirements: value.trim().length > 0 },
                                    }));
                                } })] }), _jsxs("label", { className: "dsh-matrix-studio-field", children: [_jsx("span", { children: t('briefAudience') }), _jsx("input", { "aria-label": t('briefAudience'), "data-field": "audience", maxLength: BRIEF_LIMITS.audience, placeholder: BRIEF_DEFAULTS.audience, value: fields.audience, onChange: event => {
                                    const value = event.target.value;
                                    setDraft(state => ({
                                        fields: { ...state.fields, audience: value },
                                        chosen: { ...state.chosen, audience: value.trim().length > 0 },
                                    }));
                                } })] })] }), brief !== undefined ? _jsx("p", { className: "dsh-matrix-studio-hint dsh-matrix-studio-brief-note", children: t('briefOnlyNextTurn') }) : null, onAddMaterial !== undefined ? (_jsxs("details", { className: "dsh-matrix-studio-brief-materials", "data-materials": materialsExpanded ? 'open' : 'closed', open: materialsExpanded, children: [_jsxs("summary", { children: [_jsx("span", { className: "dsh-matrix-studio-brief-materials-title", children: t('materialsTitle') }), _jsx("span", { className: "dsh-matrix-studio-hint", "data-material-count": "", children: t('materialsCount', { n: sourceCount }) }), _jsx("span", { className: "dsh-matrix-studio-brief-materials-add", children: t('materialsAdd') })] }), sourceCount === 0 ? (_jsx("p", { className: "dsh-matrix-studio-hint", children: t('materialsEmpty') })) : null, _jsxs("div", { className: "dsh-matrix-studio-actions dsh-matrix-studio-material-row", children: [_jsx("input", { "aria-label": t('materialLink'), "data-field": "material-link", placeholder: t('materialLinkPlaceholder'), value: link, onChange: event => { setLink(event.target.value); }, onKeyDown: event => {
                                    if (event.key === 'Enter') {
                                        event.preventDefault();
                                        if (link.trim().length > 0 && addingMaterial !== true) {
                                            onAddMaterial({ kind: 'cloud-doc', url: link.trim() });
                                            setLink('');
                                        }
                                    }
                                } }), _jsx("button", { type: "button", "data-action": "add-link", disabled: link.trim().length === 0 || addingMaterial === true, onClick: () => {
                                    onAddMaterial({ kind: 'cloud-doc', url: link.trim() });
                                    setLink('');
                                }, children: t('materialAddLink') }), _jsx("button", { type: "button", "data-action": "toggle-paste", "aria-expanded": pastedOpen, onClick: () => { setPastedOpen(open => !open); }, children: t('materialPaste') })] }), pastedOpen ? (_jsxs("div", { className: "dsh-matrix-studio-brief-paste", children: [_jsx("textarea", { "aria-label": t('materialPaste'), "data-field": "material-paste", rows: 3, value: pasted, onChange: event => { setPasted(event.target.value); } }), _jsx("button", { type: "button", "data-action": "add-paste", disabled: pasted.trim().length === 0 || addingMaterial === true, onClick: () => {
                                    onAddMaterial({ kind: 'pasted', text: pasted });
                                    setPasted('');
                                    setPastedOpen(false);
                                }, children: t('materialAddPaste') })] })) : null, sourceCount > 0 ? (_jsx("ul", { className: "dsh-matrix-studio-materials", "aria-label": t('materialsTitle'), children: sources?.map(source => (_jsxs("li", { "data-material": source.id, "data-kind": source.kind, children: [_jsx("span", { className: "dsh-matrix-studio-material-title", children: source.title }), _jsx("span", { className: "dsh-matrix-studio-hint", "data-material-size": "", children: t('materialChars', { n: source.chars }) }), source.truncated ? _jsx("span", { className: "dsh-matrix-studio-chip", "data-truncated": "true", children: t('materialTruncated') }) : null, onRemoveMaterial !== undefined ? (_jsx("button", { type: "button", "data-action": "remove-material", "data-material-id": source.id, "aria-label": `${t('materialRemove')} ${source.title}`, onClick: () => { onRemoveMaterial(source.id); }, children: "\u00D7" })) : null] }, source.id))) })) : null, addingMaterial === true ? _jsx("p", { className: "dsh-matrix-studio-hint", "data-material": "adding", children: t('materialAdding') }) : null, estimateChars !== undefined && estimateChars > 0 ? (_jsx("p", { className: "dsh-matrix-studio-hint", "data-material-estimate": "", children: t('materialEstimate', { n: estimateChars }) })) : null, materialError !== undefined ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: materialError }) }) : null] })) : null, _jsxs("div", { className: "dsh-matrix-studio-brief-foot", children: [_jsx("span", { className: "dsh-matrix-studio-hint dsh-matrix-studio-brief-defaults", children: t('briefStartHint') }), _jsxs("div", { className: "dsh-matrix-studio-brief-actions", children: [_jsx("button", { type: "submit", "data-action": "save-brief", disabled: !canStart, children: t('briefSave') }), _jsxs("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "start-writing", disabled: !canStart, title: t('briefStartHint'), onClick: start, children: [brief === undefined ? t('briefStart') : t('briefContinue'), _jsx("span", { "aria-hidden": "true", children: "\u2192" })] })] })] }), local !== undefined ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: local }) }) : null, error !== undefined ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: error }) }) : null] }));
}
//# sourceMappingURL=brief.js.map