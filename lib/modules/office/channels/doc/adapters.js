function stub(id, disabledReasonKey) {
    async function unavailable() { throw new Error('FORMAT_UNAVAILABLE'); }
    return { id, available: false, disabledReasonKey, create: unavailable, load: unavailable, save: unavailable };
}
const html = { id: 'html', available: true, disabledReasonKey: '' };
const docx = { id: 'docx', available: true, disabledReasonKey: '' };
const disabled = {
    pptx: stub('pptx', 'pptFormatSoon'),
};
export const docFormats = [html, docx, ...Object.values(disabled)]
    .map(({ id, available, disabledReasonKey }) => ({ id, available, disabledReasonKey }));
export function docAdapters(store) {
    return {
        html: {
            ...html,
            create: (work, title) => store.create(work, title),
            load: id => store.load(id),
            save: (doc, revision, opId) => store.save(doc, revision, opId),
            export: store.export?.bind(store),
        },
        docx: {
            ...docx,
            create: (work, title) => store.create(work, title),
            load: id => store.load(id),
            save: (doc, revision, opId) => store.save(doc, revision, opId),
            export: store.export?.bind(store),
        },
        ...disabled,
    };
}
//# sourceMappingURL=adapters.js.map