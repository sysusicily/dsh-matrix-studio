const html = { id: 'html', available: true, disabledReasonKey: '' };
const docx = { id: 'docx', available: true, disabledReasonKey: '' };
const pptx = { id: 'pptx', available: true, disabledReasonKey: '' };
export const docFormats = [html, docx, pptx]
    .map(({ id, available, disabledReasonKey }) => ({ id, available, disabledReasonKey }));
export function docAdapters(store) {
    const bind = (meta) => ({
        ...meta,
        create: (work, title) => store.create(work, title),
        load: id => store.load(id),
        save: (doc, revision, opId) => store.save(doc, revision, opId),
        export: store.export?.bind(store),
    });
    return {
        html: bind(html),
        docx: bind(docx),
        pptx: bind(pptx),
    };
}
//# sourceMappingURL=adapters.js.map