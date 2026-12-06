import { StudioIcon } from './Icon.js';
import { en, NS, zh } from './locales.js';
import { createMirrorPort } from './mirror-port.js';
import { studioRemote } from './remote.js';
import { StudioMain } from './Studio.js';
import './slots.js';
export const PANEL_ID = 'dsh-matrix-studio';
/**
 * Cordis services this plugin waits for before `apply`.
 * `remote.studio` is not in this list: `apply` mounts it, then a child context injects it.
 */
export const inject = ['slots', 'locale', 'remote'];
/**
 * Services the mirror would use when the host provides them. They are optional:
 * a host without a Session service still gets the studio, just without the
 * live conversation mirror. Registering them in `inject` would make the whole
 * panel disappear on such a host, which is worse than losing the mirror.
 */
const MIRROR_SERVICES = ['sessions'];
/**
 * The host's plugin page, when it publishes one. Probed structurally because
 * the plugin-manager package is not a dependency here. Undefined means the
 * Sources page shows a sentence instead of a button that goes nowhere.
 */
function pluginOpener(ctx) {
    for (const name of ['pluginManager', 'pluginsUi', 'plugins']) {
        const service = ctx.get(name, false);
        if (service === undefined)
            continue;
        for (const method of ['open', 'show', 'openPage']) {
            const call = service[method];
            if (typeof call === 'function')
                return () => { call.call(service); };
        }
    }
    return undefined;
}
async function unwrap(pending) {
    const result = await pending;
    // Keep the host's reason in the message: a generic "remote failed" hides
    // gateway faults (for example a signature the gateway cannot bind) that the
    // panel can only surface as a failed action.
    if (result.ok !== true)
        throw new Error(`dsh-matrix-studio remote failed: ${result.error.message}`);
    return result.value;
}
/**
 * Register the sidebar row and the centre panel.
 * @param ctx - browser plugin context.
 */
export async function apply(ctx) {
    await ctx.remote.$mount(studioRemote);
    ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-matrix-studio: dictionaries');
    const t = ctx.locale.bind(NS);
    ctx.inject(['remote.studio'], (studioCtx) => {
        /**
         * Filled in by a later child context when the host has a Session service.
         * A getter keeps `api` reading the current value, because the optional
         * injection may settle after this object is built.
         */
        let mirror;
        /**
         * The Client Session service, which is how a work's conversation is minted:
         * the store-side shortcut this plugin used before is gone. Absent on a host
         * without sessions, where the work is saved unbound instead.
         */
        let conversations;
        studioCtx.inject(MIRROR_SERVICES, (mirrorCtx) => {
            const sessions = mirrorCtx.get('sessions', false);
            mirror = createMirrorPort(sessions);
            conversations = sessions;
        });
        const api = {
            get mirror() { return mirror; },
            get openPlugins() { return pluginOpener(studioCtx); },
            listWorks: () => unwrap(studioCtx.remote.studio.listWorks()),
            createWork: (channel, accountId, sessionId) => (unwrap(studioCtx.remote.studio.createWork(channel, accountId ?? '', sessionId ?? ''))),
            createSession: async () => {
                const sessions = conversations;
                if (sessions?.create === undefined)
                    return undefined;
                try {
                    return await sessions.create();
                }
                catch {
                    return undefined;
                }
            },
            ensureSession: (workId, sessionId) => (unwrap(studioCtx.remote.studio.ensureSession(workId, sessionId ?? ''))),
            addEvidence: (workId, evidence) => (unwrap(studioCtx.remote.studio.addEvidence(workId, evidence))),
            saveBrief: (workId, brief) => (unwrap(studioCtx.remote.studio.saveBrief(workId, brief))),
            adoptVersion: (workId, markdown, label = '') => (unwrap(studioCtx.remote.studio.adoptVersion(workId, markdown, label))),
            listVersions: (workId) => unwrap(studioCtx.remote.studio.listVersions(workId)),
            getVersion: (workId, n) => (unwrap(studioCtx.remote.studio.getVersion(workId, n))),
            copyWork: (workId, sessionId) => (unwrap(studioCtx.remote.studio.copyWork(workId, sessionId ?? ''))),
            cachedToolStatus: () => unwrap(studioCtx.remote.studio.cachedToolStatus()),
            restoreVersion: (workId, n) => (unwrap(studioCtx.remote.studio.restoreVersion(workId, n))),
            addMaterial: (workId, request) => (unwrap(studioCtx.remote.studio.addMaterial(workId, request))),
            removeMaterial: (workId, materialId) => (unwrap(studioCtx.remote.studio.removeMaterial(workId, materialId))),
            listMaterials: (workId) => unwrap(studioCtx.remote.studio.listMaterials(workId)),
            resolveLink: (url) => unwrap(studioCtx.remote.studio.resolveLink(url)),
            toolStatus: () => unwrap(studioCtx.remote.studio.toolStatus()),
            styleCertificate: (accountId) => (unwrap(studioCtx.remote.studio.styleCertificate(accountId))),
            verifyStyle: (accountId) => unwrap(studioCtx.remote.studio.verifyStyle(accountId)),
            officeSettings: () => unwrap(studioCtx.remote.studio.officeSettings()),
            setOfficeEngine: (engine) => unwrap(studioCtx.remote.studio.setOfficeEngine(engine)),
            saveTencentParser: (input) => (unwrap(studioCtx.remote.studio.saveTencentParser(input))),
            beginWpsAuth: (action) => unwrap(studioCtx.remote.studio.beginWpsAuth(action)),
            wpsAuthState: () => unwrap(studioCtx.remote.studio.wpsAuthState()),
            renameWork: (workId, title) => (unwrap(studioCtx.remote.studio.renameWork(workId, title))),
            deleteWork: async (workId) => {
                await unwrap(studioCtx.remote.studio.deleteWork(workId));
            },
            acceptPatch: (workId, patch) => (unwrap(studioCtx.remote.studio.acceptPatch(workId, patch))),
            completeTurn: (workId, text, selection) => (unwrap(studioCtx.remote.studio.completeTurn(workId, text, selection ?? null))),
            callAdapter: (channel, method, input = '') => (unwrap(studioCtx.remote.studio.callAdapter(channel, method, input))),
        };
        studioCtx.slots.inject('sidebar.panellist', () => studioCtx.slots.register({
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 40,
            locale: NS,
            label: () => t('panel'),
        }, StudioIcon));
        studioCtx.slots.inject('main', () => studioCtx.slots.register({
            name: 'main',
            key: PANEL_ID,
            locale: NS,
            inject: () => api,
        }, StudioMain));
    });
}
//# sourceMappingURL=index.js.map