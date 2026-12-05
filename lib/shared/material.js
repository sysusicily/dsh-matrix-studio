/**
 * Materials a work draws on.
 *
 * The work file keeps only a reference (id, kind, title, origin, digest). The
 * body lives in a snapshot file, so a work file stays small and a document that
 * changes later cannot silently alter a prompt that was already sent.
 */
/** Per-snapshot body bound. Longer sources are cut and marked. */
export const MATERIAL_BODY_MAX = 200_000;
/** Default budget for materials in one prompt. */
export const MATERIAL_BUDGET_CHARS = 60_000;
/**
 * Trim materials to fit the prompt budget.
 *
 * Order is newest first, and each material contributes its outline before any
 * body, so a trimmed prompt still shows the shape of the source. The result
 * says which ones were trimmed; it never drops a material without saying so.
 */
export function budgetMaterials(materials, budget = MATERIAL_BUDGET_CHARS) {
    const excerpts = [];
    const trimmed = [];
    let used = 0;
    for (const material of materials) {
        if (used >= budget) {
            excerpts.push({ id: material.id, title: material.title, text: '', partial: true });
            trimmed.push(material.id);
            continue;
        }
        const room = budget - used;
        const text = material.markdown;
        if (text.length <= room) {
            excerpts.push({ id: material.id, title: material.title, text, partial: false });
            used += text.length;
            continue;
        }
        // Not enough room for the body: give the headings, then as much opening
        // text as still fits, and say the material was cut.
        const outline = material.outline.filter(line => line.trim().length > 0).join('\n');
        const head = outline.length > 0 ? `${outline}\n\n` : '';
        const rest = Math.max(0, room - head.length);
        const slice = rest > 0 ? text.slice(0, rest) : '';
        excerpts.push({
            id: material.id,
            title: material.title,
            text: `${head}${slice}`.trim(),
            partial: true,
        });
        used += Math.min(room, text.length);
        trimmed.push(material.id);
    }
    return { excerpts, usedChars: used, trimmed };
}
/** Rough character count a user sees before sending. */
export function estimatePromptChars(excerpts) {
    return excerpts.reduce((sum, item) => sum + [...item.text].length, 0);
}
//# sourceMappingURL=material.js.map