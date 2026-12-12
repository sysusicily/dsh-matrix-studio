import { docId } from '../shared/doc.js';
function body({ id, author, revision, updatedAt, ...content }) {
    return content;
}
function sameOrder(a, b) {
    return a.length === b.length && a.every((block, i) => block.id === b[i].id);
}
function sameBody(a, b) {
    return a === b || JSON.stringify(body(a)) === JSON.stringify(body(b));
}
export function committed(result) {
    if ('document' in result)
        return result.document;
    throw new Error(result.status);
}
// A retry reuses both the operation key and the exact request. Edits made
// during a write belong to the next request, never to the in-flight one.
export class DocDraft {
    api;
    notify;
    saved;
    current;
    timer;
    running;
    pending;
    undo = [];
    redo = [];
    error = '';
    constructor(doc, api, notify) {
        this.api = api;
        this.notify = notify;
        this.current = this.saved = doc;
    }
    get dirty() { return this.saved !== this.current || !!this.pending; }
    change(blocks) {
        this.current = { ...this.current, blocks };
        this.redo.length = 0;
        this.notify();
        clearTimeout(this.timer);
        if (!this.error)
            this.timer = setTimeout(() => { void this.flush().catch(() => { }); }, 600);
    }
    reset(doc) {
        clearTimeout(this.timer);
        this.saved = this.current = doc;
        this.pending = undefined;
        this.error = '';
        this.notify();
    }
    remember(next) {
        if (next.revision === this.saved.revision)
            return;
        // Never undo through another window's intervening commits.
        if (next.revision === this.saved.revision + 1)
            this.undo.push(this.saved.revision);
        else
            this.undo.length = 0;
        this.redo.length = 0;
    }
    request(sent) {
        const { blocks: before, workId, epoch, revision } = this.saved;
        const opId = docId();
        if (!sameOrder(before, sent.blocks)) {
            return { sent, send: () => this.api.saveDocStructure(workId, opId, epoch, revision, sent.blocks) };
        }
        const changes = [];
        sent.blocks.forEach((block, i) => {
            if (!sameBody(block, before[i])) {
                changes.push({ blockId: block.id, baseRevision: before[i].revision, body: body(block) });
            }
        });
        if (!changes.length)
            return;
        return { sent, send: () => this.api.saveDocBlocks(workId, { opId, epoch, baseDocRevision: revision, changes }) };
    }
    async drain() {
        while (this.dirty) {
            const request = this.pending ??= this.request(this.current);
            if (!request) {
                this.reset(this.saved);
                break;
            }
            const result = await request.send();
            if (result.status === 'invalid' || result.status === 'too-large')
                this.pending = undefined;
            const next = committed(result);
            this.pending = undefined;
            this.remember(next);
            const sent = request.sent.blocks;
            const local = this.current.blocks;
            if (local === sent)
                this.reset(next);
            else {
                const changes = new Map();
                const remote = new Map(next.blocks.map(b => [b.id, b]));
                const old = new Map(sent.map(b => [b.id, b]));
                for (const block of local) {
                    const prior = old.get(block.id);
                    if (!prior || sameBody(prior, block))
                        continue;
                    const actual = remote.get(block.id);
                    if (!actual || !sameBody(actual, prior))
                        throw new Error('stale');
                    changes.set(block.id, { ...block, revision: actual.revision, updatedAt: actual.updatedAt, author: actual.author });
                }
                const structural = !sameOrder(local, sent);
                if (structural && (!sameOrder(sent, next.blocks) || next.revision > this.saved.revision + 1)) {
                    throw new Error('stale');
                }
                const blocks = (structural ? local : next.blocks).map(b => changes.get(b.id) ?? remote.get(b.id) ?? b);
                this.saved = next;
                this.current = { ...next, blocks };
                this.notify();
            }
        }
        return this.saved;
    }
    flush() {
        clearTimeout(this.timer);
        if (this.running)
            return this.running;
        if (!this.dirty)
            return Promise.resolve(this.saved);
        this.error = '';
        this.running = this.drain().catch(error => {
            this.error = error instanceof Error ? error.message : 'io-error';
            throw error;
        }).finally(() => {
            this.running = undefined;
            this.notify();
        });
        return this.running;
    }
}
//# sourceMappingURL=doc-draft.js.map