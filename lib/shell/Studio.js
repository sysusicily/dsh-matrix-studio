import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Centre-column shell. It does not read a chat session: the left-sidebar row
 * opens this panel on its own. The catalog on the left is a tree of at most three
 * levels; the workspace on the right shows one page of the selected node.
 * Config is page state, not work state.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { isPlaceholderChannel, pagesFor } from '../shared/domain.js';
import { domains } from '../modules/index.js';
import { WORK_TITLE_MAX } from '../shared/work.js';
import { DEFAULT_ARTICLE_THEME } from '../shared/article.js';
import { themeForCertificate } from '../shared/style-certificate.js';
import { diffBlocks } from '../shared/markdown-blocks.js';
import { budgetMaterials, estimatePromptChars } from '../shared/material.js';
import { BoardPage } from './board.js';
import { DocCanvas } from './doc-canvas.js';
import { DocList, NewDocDialog, OpenDocDialog } from './doc-list.js';
import { BriefCard, turnPrompt } from './brief.js';
import { SourcesPage } from './sources.js';
import { CreationCanvas } from './canvas.js';
import { Glyph } from './glyphs.js';
import { StudioIcon } from './Icon.js';
import { layoutForWidth } from './layout.js';
import { ensureStyles } from './styles.js';
import { DOMAIN_ORDER, moduleEntries, visibleDomainIds } from './entries.js';
import { readStudioView, writeStudioView } from './view-state.js';
import { readWxConfigView, writeWxConfigView } from './wx-config-state.js';
import { WxSettingsDrawer } from './wx-settings-drawer.js';
import { WxWorkList } from './wx-work-list.js';
import { WxArticleStudio } from './wx-article-studio.js';
import { WxTietuStudio } from './wx-tietu-studio.js';
import { WxPushModal } from './wx-push-modal.js';
import { applyObjectiveReplacements, scanWxCompliance } from '../shared/wx-compliance.js';
import { sanitizeWechatHtml, workToWechatHtml } from '../shared/article.js';
import { sanitizeTietuPlainText, extractHashtags } from '../shared/tietu.js';
import { DEFAULT_WX_SKILL_STATE } from '../shared/wx-skill.js';
import { wxTypeOf } from '../shared/work.js';
const DOMAIN_LABEL = {
    media: 'domainMedia',
    commerce: 'domainCommerce',
    office: 'domainOffice',
    stock: 'domainStock',
};
const CHANNEL_LABEL = {
    xhs: 'channelXhs',
    wx: 'channelWx',
    doc: 'channelDoc',
};
const PAGE_LABEL = {
    config: 'pageConfig',
    create: 'pageCreate',
    sources: 'pageSources',
    board: 'pageBoard',
    'wx-article': 'pageWxArticle',
    'wx-tietu': 'pageWxTietu',
};
const DOMAIN_GLYPH = {
    media: 'media',
    commerce: 'commerce',
    office: 'office',
    stock: 'stock',
};
const CHANNEL_GLYPH = {
    xhs: 'xhs',
    wx: 'wx',
    doc: 'file',
};
const PAGE_GLYPH = {
    config: 'config',
    create: 'create',
    sources: 'plug',
    board: 'board',
    'wx-article': 'wx-article',
    'wx-tietu': 'wx-tietu',
};
const STATUS_LABEL = {
    创作中: 'statusDrafting',
    待确认: 'statusPending',
    已交付: 'statusDelivered',
    待复核: 'statusReview',
};
/** Counting and filtering order for the work board. */
const STATUS_ORDER = ['创作中', '待确认', '已交付', '待复核'];
function domainInOrder(id) {
    return domains.find(item => item.id === id);
}
/** The domain a channel belongs to. The catalog only shows channels under their own domain. */
function domainOfChannel(channel) {
    return domains.find(item => item.channels.includes(channel))?.id;
}
/**
 * 工作台 has one workspace. Its pages sit on the domain, so the catalog
 * does not draw the channel name between 工作台 and 创作.
 */
function pagesSitOnDomain(domain) {
    return domain.id === 'office';
}
/** Expanding a node leaves its siblings alone. */
function toggled(list, item) {
    return list.includes(item) ? list.filter(entry => entry !== item) : [...list, item];
}
function withItem(list, item) {
    return list.includes(item) ? list : [...list, item];
}
/** Centre page. The slot passes locale `t` and the remote methods; a session id is not required. */
export function StudioMain(injected) {
    const { t, listWorks, createWork, createSession, ensureSession, addEvidence, saveBrief, adoptVersion, listVersions, getVersion, copyWork, cachedToolStatus, restoreVersion, addMaterial, removeMaterial, listMaterials, resolveLink, toolStatus, renameWork, deleteWork, acceptPatch, completeTurn, callAdapter, renderSlot, entries, } = injected;
    const latest = useRef(injected);
    latest.current = injected;
    const api = useMemo(() => ({
        ...injected,
        // The mirror and the plugin opener are read through the latest injected
        // object: both are optional and settle after the panel mounts, so a
        // snapshot taken here would freeze them at their first, empty answer.
        get mirror() { return latest.current.mirror; },
        get openPlugins() { return latest.current.openPlugins; },
    }), [
        injected.rebindDocSession, injected.listDocFormats, injected.createDocWork, injected.fetchDocHtml, injected.importDocWork, injected.importMarkdownWork, injected.readDoc, injected.saveDocBlocks, injected.saveDocStructure,
        injected.prepareDocTurn, injected.cancelDocTurn, injected.importDocImage, injected.getDocAsset, injected.getDocThumbnail, injected.prepareDocImages,
        injected.applyDocPatch, injected.adoptDoc, injected.listDocVersions, injected.getDocVersion, injected.restoreDocVersion, injected.exportDoc,
        injected.createWxWork, injected.saveWxArticle, injected.saveWxCover, injected.saveWxTietu, injected.renderTietuCards, injected.importTietuImage, injected.readWxAsset, injected.convertWxWork,
        listWorks, createWork, createSession, ensureSession, addEvidence, saveBrief, adoptVersion, listVersions, getVersion, copyWork,
        cachedToolStatus, restoreVersion,
        addMaterial, removeMaterial, listMaterials, resolveLink, toolStatus, renameWork, deleteWork, acceptPatch, completeTurn, callAdapter,
    ]);
    return _jsx(Studio, { t: t, api: api, host: "main", ...(entries === undefined ? {} : { entries }), ...(renderSlot === undefined ? {} : {
            renderChat: (owner) => renderSlot('dsh-matrix-studio.doc-chat', owner),
        }) });
}
export function Studio({ t, api, host, width, entries, renderChat }) {
    ensureStyles();
    const shown = entries ?? moduleEntries;
    const rootRef = useRef(null);
    const beforeLeaveDoc = useRef();
    const measured = useWidth(rootRef, width);
    const layout = layoutForWidth(width ?? measured);
    const rootClass = host === 'main' ? 'dsh-matrix-studio dsh-matrix-studio-main' : 'dsh-matrix-studio';
    /**
     * Opens the first level-1 entry this build still shows. 工作台 lands on
     * 创作; 自媒体 lands on 公众号 / 创作, with that branch expanded. A later
     * visit resumes the catalog, page, filter, and open work when that domain
     * is still shown.
     */
    const [restored] = useState(() => readStudioView(shown));
    const [space, setSpace] = useState(restored.space);
    /** Expanded nodes. Domains and channels open independently; opening one leaves the others alone. */
    const [openDomains, setOpenDomains] = useState(restored.openDomains);
    const [openChannels, setOpenChannels] = useState(restored.openChannels);
    /** The page each channel was last left on. A channel not opened yet starts on 创作. */
    const [lastPage, setLastPage] = useState(restored.lastPage);
    /** Whether the creation canvas replaces the work table. Never written onto a work. */
    const [canvasOpen, setCanvasOpen] = useState(restored.canvasOpen);
    /** Whether the left Matrix Studio catalog panel is collapsed into an icon rail. */
    const [catalogCollapsed, setCatalogCollapsed] = useState(restored.catalogCollapsed === true);
    const [catalogWidth, setCatalogWidth] = useState(restored.catalogWidth ?? 220);
    const [catalogResizing, setCatalogResizing] = useState(false);
    const [statusFilter, setStatusFilter] = useState(restored.statusFilter);
    const [works, setWorks] = useState([]);
    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const [newDoc, setNewDoc] = useState(false);
    const [openDoc, setOpenDoc] = useState(false);
    const [freshDocId, setFreshDocId] = useState();
    const [selectedId, setSelectedId] = useState(restored.selectedId);
    const [notice, setNotice] = useState(undefined);
    const [editingId, setEditingId] = useState(undefined);
    const [draftTitle, setDraftTitle] = useState('');
    const [confirmId, setConfirmId] = useState(undefined);
    const [wxAccountId, setWxAccountId] = useState(restored.wxAccountId);
    const [wxAccounts, setWxAccounts] = useState(undefined);
    const [wxAccountOutcome, setWxAccountOutcome] = useState(undefined);
    const [wxSettingsOpen, setWxSettingsOpen] = useState(false);
    const [wxSettingsTab, setWxSettingsTab] = useState('accounts');
    const [wxPushOpen, setWxPushOpen] = useState(false);
    const [wxSkill, setWxSkill] = useState(DEFAULT_WX_SKILL_STATE);
    const [accountMenu, setAccountMenu] = useState(false);
    const [addingAccount, setAddingAccount] = useState(false);
    /** Versions of the work currently open in the canvas. Keyed by work id in memory only. */
    const [versions, setVersions] = useState([]);
    const [versionsLoading, setVersionsLoading] = useState(false);
    const [versionsError, setVersionsError] = useState(undefined);
    const [materialError, setMaterialError] = useState(undefined);
    const [addingMaterial, setAddingMaterial] = useState(false);
    /** Material bodies trimmed to the prompt budget, refreshed when the set changes. */
    const [materials, setMaterials] = useState([]);
    /** The last tool report, read once so the Sources page paints before it rechecks. */
    const [toolCache, setToolCache] = useState(undefined);
    const busy = useRef(false);
    /** The primary create action is waiting on the roster or the host. */
    const [creating, setCreating] = useState(false);
    /**
     * One roster read per account id, shared by the header effect and the create
     * action. Reading it costs a WeChat probe, so a click must not start a second
     * one while the first is still pending.
     */
    const rosterQuery = useRef(undefined);
    const domainsInOrder = visibleDomainIds(DOMAIN_ORDER, shown)
        .map(domainInOrder)
        .filter((item) => item !== undefined);
    const domain = domainsInOrder.find(item => item.id === space.domain);
    const channel = space.channel;
    const page = channel === undefined ? undefined : space.page;
    const rosterReady = wxAccounts !== undefined;
    const visible = channel === undefined ? [] : works.filter(work => {
        if (work.channel !== channel)
            return false;
        if (channel === 'wx' && rosterReady && wxAccountId !== undefined) {
            return work.accountId === wxAccountId || work.accountId === undefined;
        }
        return true;
    });
    const selected = visible.find(work => work.id === selectedId);
    const listed = statusFilter === undefined ? visible : visible.filter(work => work.status === statusFilter);
    const isCreationPage = page === 'create' || page === 'wx-article' || page === 'wx-tietu';
    const restoringCanvas = canvasOpen && isCreationPage && selected === undefined && selectedId !== undefined && loading;
    const canvas = canvasOpen && isCreationPage && selected !== undefined;
    // Document creation attempts binding once; DocTalk offers explicit binding or recovery afterwards.
    const unboundId = canvas && selected !== undefined && selected.channel !== 'doc' && selected.sessionId === undefined
        ? selected.id
        : undefined;
    useEffect(() => {
        if (unboundId === undefined)
            return;
        let cancel = false;
        void (async () => {
            // The Client Session service mints the conversation; a host without one
            // answers nothing and the page shows the missing-session notice instead.
            const created = api.createSession === undefined
                ? undefined
                : await api.createSession().catch(() => undefined);
            if (cancel)
                return;
            try {
                const next = await api.ensureSession(unboundId, created);
                if (cancel || next.sessionId === undefined)
                    return;
                const bound = next.sessionId;
                setWorks(current => current.map(item => (item.id === next.id && item.sessionId === undefined ? { ...item, sessionId: bound } : item)));
            }
            catch {
                if (!cancel)
                    setNotice(t('sessionMissing'));
            }
        })();
        return () => { cancel = true; };
    }, [api, unboundId, t]);
    useEffect(() => {
        let cancel = false;
        void api.listWorks().then(list => {
            if (cancel)
                return;
            setLoadFailed(false);
            setWorks(list.works);
            setErrors(list.errors);
            setLoading(false);
        }, () => {
            if (cancel)
                return;
            setLoadFailed(true);
            setLoading(false);
            setNotice(t('noProfile'));
        });
        return () => { cancel = true; };
    }, [api, t, reload]);
    useEffect(() => {
        writeStudioView({
            space,
            openDomains,
            openChannels,
            lastPage,
            canvasOpen,
            ...(selectedId !== undefined ? { selectedId } : {}),
            ...(statusFilter !== undefined ? { statusFilter } : {}),
            ...(wxAccountId !== undefined ? { wxAccountId } : {}),
            ...(catalogCollapsed ? { catalogCollapsed: true } : {}),
            ...(catalogWidth !== 220 ? { catalogWidth } : {}),
        });
    }, [space, openDomains, openChannels, lastPage, canvasOpen, selectedId, statusFilter, wxAccountId, catalogCollapsed, catalogWidth]);
    /**
     * Read the official-account roster for one account id. The header effect and
     * the create action share the pending read, so clicking 新作品 while the
     * roster is still loading does not start a second probe or invent an account.
     */
    function rosterFor(accountId) {
        const key = accountId ?? '';
        const cached = rosterQuery.current;
        if (cached !== undefined && cached.key === key)
            return cached.pending;
        const pending = api.callAdapter('wx', 'loginStatus', key.length > 0 ? JSON.stringify({ accountId }) : '');
        rosterQuery.current = { key, pending };
        pending.catch(() => {
            if (rosterQuery.current?.pending === pending)
                rosterQuery.current = undefined;
        });
        return pending;
    }
    useEffect(() => {
        if (channel !== 'wx' || !api.wxSkillState)
            return undefined;
        let cancel = false;
        void api.wxSkillState().then(state => {
            if (!cancel)
                setWxSkill(state);
        }).catch(() => undefined);
        return () => { cancel = true; };
    }, [api, channel]);
    function toggleWxSkill(enabled) {
        setWxSkill(prev => ({ ...prev, enabled }));
        if (api.setWxSkillEnabled) {
            void api.setWxSkillEnabled(enabled).then(setWxSkill).catch(() => undefined);
        }
    }
    useEffect(() => {
        if (channel !== 'wx')
            return undefined;
        let cancel = false;
        void rosterFor(wxAccountId).then(result => {
            if (cancel)
                return;
            setWxAccountOutcome(result);
            if (result.accounts === undefined)
                return;
            setWxAccounts(result.accounts);
            const known = result.accountId !== undefined && result.accounts.some(item => item.id === result.accountId)
                ? result.accountId
                : result.accounts[0]?.id;
            setWxAccountId(current => {
                if (current !== undefined && result.accounts?.some(item => item.id === current))
                    return current;
                return known;
            });
        }, () => undefined);
        return () => { cancel = true; };
    }, [api, channel, wxAccountId]);
    useEffect(() => {
        if (loading || selectedId === undefined)
            return;
        if (works.some(work => work.id === selectedId))
            return;
        setSelectedId(undefined);
        setCanvasOpen(false);
    }, [loading, works, selectedId]);
    if (domainsInOrder.length === 0) {
        return (_jsx("div", { ref: rootRef, className: rootClass, "data-studio": "shell", "data-layout": layout, "data-session": "none", children: _jsxs("div", { className: "dsh-matrix-studio-shell", children: [_jsx(Catalog, { t: t, space: space, openDomains: openDomains, openChannels: openChannels, domainsInOrder: domainsInOrder, collapsed: catalogCollapsed, onToggleCollapse: () => setCatalogCollapsed(v => !v), onDomain: () => undefined, onToggleDomain: () => undefined, onChannel: () => undefined, onToggleChannel: () => undefined, onStage: () => undefined, onPage: () => undefined }), _jsx("div", { className: "dsh-matrix-studio-desk" })] }) }));
    }
    if (domain === undefined)
        return null;
    const activeDomain = domain;
    function applyRoster(result) {
        setWxAccountOutcome(result);
        if (result.accounts === undefined)
            return;
        const accounts = result.accounts;
        setWxAccounts(accounts);
        setWxAccountId(current => {
            if (accounts.length === 0)
                return undefined;
            if (result.accountId !== undefined && accounts.some(item => item.id === result.accountId))
                return result.accountId;
            if (current !== undefined && accounts.some(item => item.id === current))
                return current;
            return accounts[0]?.id;
        });
    }
    function chooseAccount(id) {
        setAccountMenu(false);
        setWxAccountId(id);
        const open = works.find(work => work.id === selectedId);
        if (open !== undefined && open.accountId !== undefined && open.accountId !== id)
            setCanvasOpen(false);
    }
    async function create() {
        if (!activeDomain.enabled || channel === undefined || busy.current)
            return;
        if (channel === 'doc') {
            setNotice(undefined);
            setNewDoc(true);
            return;
        }
        busy.current = true;
        setCreating(true);
        setNotice(undefined);
        try {
            let accountId = wxAccountId;
            if (channel === 'wx') {
                let accounts = wxAccounts;
                const known = accountId !== undefined && accounts?.some(item => item.id === accountId) === true;
                if (!rosterReady || !known) {
                    // The header may still be probing, or the stored id may be gone. Read
                    // the roster before writing, so a new work is never saved without the
                    // account the roster requires.
                    const result = await rosterFor(accountId);
                    if (result.accounts !== undefined) {
                        accounts = result.accounts;
                        applyRoster(result);
                        accountId = result.accountId !== undefined && accounts.some(item => item.id === result.accountId)
                            ? result.accountId
                            : accounts.some(item => item.id === wxAccountId)
                                ? wxAccountId
                                : accounts[0]?.id;
                    }
                }
                if (accounts !== undefined && accounts.length === 0) {
                    setAddingAccount(true);
                    return;
                }
            }
            // Mint the conversation before the work is written, so the creation page
            // opens with a session to talk to. A host that cannot mint one still gets
            // the work; the page then offers to bind a conversation on its own.
            const sessionId = api.createSession === undefined
                ? undefined
                : await api.createSession().catch(() => undefined);
            const work = await api.createWork(channel, channel === 'wx' ? accountId : undefined, sessionId);
            setWorks(current => [...current, work]);
            setSelectedId(work.id);
            setEditingId(undefined);
            setConfirmId(undefined);
            setCanvasOpen(true);
        }
        catch {
            setNotice(t('createFailed'));
        }
        finally {
            busy.current = false;
            setCreating(false);
        }
    }
    /**
     * Move to a channel. A work stays selected only when it belongs to that channel.
     * The channel already on screen collapses instead, and the workspace stays.
     */
    function openChannelOf(next) {
        if (isPlaceholderChannel(next)) {
            const nextDomain = domainOfChannel(next);
            setSpace(current => ({
                domain: nextDomain ?? current.domain,
                channel: next,
            }));
            setCanvasOpen(false);
            setSelectedId(undefined);
            setNotice(undefined);
            return;
        }
        if (next === channel && openChannels.includes(next)) {
            setOpenChannels(current => toggled(current, next));
            return;
        }
        const nextDomain = domainOfChannel(next);
        const allowed = pagesFor(next);
        const fallbackPage = allowed[0] ?? 'create';
        const remembered = lastPage[next];
        setSpace(current => ({
            domain: nextDomain ?? current.domain,
            channel: next,
            page: remembered !== undefined && allowed.includes(remembered) ? remembered : fallbackPage,
        }));
        setOpenChannels(current => withItem(current, next));
        if (next !== channel)
            setNotice(undefined);
        setEditingId(undefined);
        setConfirmId(undefined);
        setStatusFilter(undefined);
        const kept = works.find(item => item.id === selectedId);
        if (kept?.channel !== next) {
            setSelectedId(undefined);
            setCanvasOpen(false);
        }
    }
    /** A node with children only expands or collapses. The workspace stays put. */
    function toggleDomain(id) {
        setOpenDomains(current => toggled(current, id));
    }
    /** The pages of one channel expand on their own; other channels keep their state. */
    function toggleChannel(id) {
        setOpenChannels(current => toggled(current, id));
    }
    /**
     * Level-1 row: a node with children toggles. A node without children has
     * nothing to expand, so it moves the workspace to its later notice.
     */
    function chooseDomain(next, id) {
        const hasChildren = next !== undefined && (next.channels.length > 0 || next.stages.length > 0);
        if (hasChildren) {
            toggleDomain(id);
            return;
        }
        setSpace({ domain: id });
        setEditingId(undefined);
        setConfirmId(undefined);
        setCanvasOpen(false);
    }
    function openStage(next, stage) {
        setSpace({ domain: next, stage });
        setEditingId(undefined);
        setConfirmId(undefined);
        setCanvasOpen(false);
    }
    function openPage(nextChannel, next) {
        if (nextChannel !== channel || (nextChannel === 'wx' && next !== page)) {
            setStatusFilter(undefined);
            setSelectedId(undefined);
            setCanvasOpen(false);
            setNotice(undefined);
        }
        const nextDomain = domainOfChannel(nextChannel);
        setSpace(current => ({
            domain: nextDomain ?? current.domain,
            channel: nextChannel,
            page: next,
        }));
        setLastPage(current => ({ ...current, [nextChannel]: next }));
        setEditingId(undefined);
        setConfirmId(undefined);
    }
    /** Create a WeChat Article or Tietu work (allowed offline even before binding AppID/AppSecret). */
    async function createWxTypedWork(mode, input) {
        setNotice(undefined);
        const sessionId = api.createSession === undefined
            ? undefined
            : await api.createSession().catch(() => undefined);
        const cleanTopic = input.topic.trim();
        let created;
        if (api.createWxWork) {
            created = await api.createWxWork(mode, input.title, wxAccountId, sessionId, {
                ...(input.themeId ? { themeId: input.themeId } : {}),
                ...(input.skinId ? { skinId: input.skinId } : {}),
                ...(cleanTopic.length > 0 ? { brief: { topic: cleanTopic } } : {}),
            });
        }
        else {
            created = await api.createWork('wx', wxAccountId, sessionId);
        }
        if (!created.sessionId && api.ensureSession) {
            created = await api.ensureSession(created.id).catch(() => created);
        }
        setWorks(current => [created, ...current]);
        setSelectedId(created.id);
        setCanvasOpen(true);
    }
    /** One-click Article <-> Tietu cross-format conversion, keeping original untouched. */
    async function convertWxWork(workId, target) {
        setNotice(undefined);
        const sessionId = api.createSession === undefined
            ? undefined
            : await api.createSession().catch(() => undefined);
        let converted;
        if (api.convertWxWork) {
            converted = await api.convertWxWork(workId, target, sessionId);
        }
        else {
            converted = await api.copyWork(workId, sessionId);
        }
        const targetPage = target === 'tietu' ? 'wx-tietu' : 'wx-article';
        setWorks(current => [converted, ...current]);
        setSpace({ domain: 'media', channel: 'wx', page: targetPage });
        setLastPage(current => ({ ...current, wx: targetPage }));
        setSelectedId(converted.id);
        setCanvasOpen(true);
    }
    async function quickFixSelectedCompliance() {
        if (!selected)
            return;
        if (wxTypeOf(selected) === 'tietu' && selected.tietu && api.saveWxTietu) {
            const report = scanWxCompliance({
                mode: 'tietu',
                title: selected.tietu.shortTitle,
                plainText: selected.tietu.description,
                ...(wxAccountOutcome?.customForbiddenWords ? { customForbiddenWords: wxAccountOutcome.customForbiddenWords } : {}),
            });
            const fixedTitle = applyObjectiveReplacements(selected.tietu.shortTitle, report.issues);
            const fixedDesc = sanitizeTietuPlainText(applyObjectiveReplacements(selected.tietu.description, report.issues));
            const updated = await api.saveWxTietu(selected.id, {
                ...selected.tietu,
                shortTitle: fixedTitle,
                description: fixedDesc,
                tags: extractHashtags(fixedDesc),
            });
            replaceWork(updated);
        }
        else if (api.saveWxArticle) {
            const html = workToWechatHtml(selected, selected.articleThemeId);
            const report = scanWxCompliance({
                mode: 'article',
                title: selected.title,
                html,
                ...(wxAccountOutcome?.customForbiddenWords ? { customForbiddenWords: wxAccountOutcome.customForbiddenWords } : {}),
            });
            const fixedTitle = applyObjectiveReplacements(selected.title, report.issues);
            const fixedHtml = sanitizeWechatHtml(applyObjectiveReplacements(html, report.issues), selected.articleThemeId);
            const updated = await api.saveWxArticle(selected.id, { title: fixedTitle, articleHtml: fixedHtml });
            replaceWork(updated);
        }
    }
    function selectWork(id) {
        if (editingId !== undefined && editingId !== id)
            setEditingId(undefined);
        if (confirmId !== undefined && confirmId !== id)
            setConfirmId(undefined);
        setSelectedId(id);
    }
    /** Opening a work replaces the table with its canvas; the catalog stays where it is. */
    function openCanvas(id) {
        setFreshDocId(undefined);
        selectWork(id);
        setCanvasOpen(true);
    }
    function closeCanvas() {
        if (selected?.channel === 'doc') {
            // The editor commits body changes independently of title and session changes.
            void api.listDocVersions(selected.id).then(([latest]) => {
                if (!latest)
                    return;
                setWorks(current => current.map(item => item.id === selected.id && (!item.updatedAt || item.updatedAt < latest.updatedAt)
                    ? { ...item, updatedAt: latest.updatedAt } : item));
            }, () => { });
        }
        setFreshDocId(undefined);
        setCanvasOpen(false);
    }
    function chooseStatus(status) {
        setStatusFilter(current => current === status ? undefined : status);
    }
    function beginEdit(work) {
        setNotice(undefined);
        setConfirmId(undefined);
        setSelectedId(work.id);
        if (editingId === work.id)
            return;
        setDraftTitle(work.title);
        setEditingId(work.id);
    }
    function cancelEdit() {
        setEditingId(undefined);
        setDraftTitle('');
    }
    async function saveTitle() {
        if (editingId === undefined || busy.current)
            return;
        busy.current = true;
        setNotice(undefined);
        try {
            const title = channel === 'doc' ? draftTitle.trim() || t('docUntitled') : draftTitle;
            const work = await api.renameWork(editingId, title);
            setWorks(current => current.map(item => item.id === work.id ? work : item));
            setEditingId(undefined);
            setDraftTitle('');
        }
        catch {
            setNotice(t('renameFailed'));
        }
        finally {
            busy.current = false;
        }
    }
    function askDelete(work) {
        setNotice(undefined);
        setEditingId(undefined);
        setSelectedId(work.id);
        setConfirmId(work.id);
    }
    function cancelDelete() {
        setConfirmId(undefined);
    }
    async function confirmDelete(id) {
        if (busy.current)
            return;
        busy.current = true;
        setNotice(undefined);
        try {
            await api.deleteWork(id);
            setWorks(current => current.filter(item => item.id !== id));
            setSelectedId(current => current === id ? undefined : current);
            setConfirmId(undefined);
            setEditingId(current => current === id ? undefined : current);
        }
        catch {
            setNotice(t('deleteFailed'));
        }
        finally {
            busy.current = false;
        }
    }
    function replaceWork(work) {
        setWorks(current => current.map(item => item.id === work.id ? work : item));
    }
    /** Read the version list for the work now on screen. Failures stay local to the strip. */
    async function loadVersions(workId) {
        setVersionsLoading(true);
        setVersionsError(undefined);
        try {
            setVersions(await api.listVersions(workId));
        }
        catch {
            setVersions([]);
            setVersionsError(t('versionListFailed'));
        }
        finally {
            setVersionsLoading(false);
        }
    }
    /** Adopt one answer, then refresh the body and the strip together. */
    async function adoptVersion(workId, markdown) {
        setNotice(undefined);
        try {
            const outcome = await api.adoptVersion(workId, markdown);
            replaceWork(outcome.work);
            await loadVersions(workId);
        }
        catch {
            setNotice(t('adoptFailed'));
        }
    }
    /** Restore an older version as a new one; history is not rewritten. */
    async function restoreVersion(workId, n) {
        setNotice(undefined);
        try {
            const outcome = await api.restoreVersion(workId, n);
            replaceWork(outcome.work);
            await loadVersions(workId);
        }
        catch {
            setNotice(t('versionRestoreFailed'));
        }
    }
    /** Read one stored version for the read-only view. It never touches the body. */
    async function readVersion(workId, n) {
        try {
            return await api.getVersion(workId, n);
        }
        catch {
            setNotice(t('versionListFailed'));
            return undefined;
        }
    }
    /** The cached tool report, read the first time the Sources page is reached. */
    const toolCacheRead = useRef(false);
    useEffect(() => {
        if (page !== 'sources' || toolCacheRead.current || api.cachedToolStatus === undefined)
            return;
        toolCacheRead.current = true;
        let cancel = false;
        void api.cachedToolStatus().then(cached => {
            if (!cancel && cached !== undefined)
                setToolCache(cached);
        }).catch(() => undefined);
        return () => { cancel = true; };
    }, [page, api]);
    /** Copy a delivered work into a fresh 创作中 work and open it. */
    async function copyWork(workId) {
        setNotice(undefined);
        try {
            const sessionId = api.createSession === undefined
                ? undefined
                : await api.createSession().catch(() => undefined);
            const copy = await api.copyWork(workId, sessionId);
            setWorks(current => [copy, ...current]);
            setSelectedId(copy.id);
            setCanvasOpen(true);
        }
        catch {
            setNotice(t('copyFailed'));
        }
    }
    /** Give a work whose session vanished a new one, without pretending it is the old one. */
    async function rebuildSession(workId) {
        setNotice(undefined);
        try {
            const sessionId = api.createSession === undefined
                ? undefined
                : await api.createSession().catch(() => undefined);
            const next = await api.ensureSession(workId, sessionId);
            replaceWork(next);
        }
        catch {
            setNotice(t('turnFailed'));
        }
    }
    /** Fetch and attach one material. The card shows the failure; nothing is written on error. */
    async function addMaterial(workId, request) {
        setMaterialError(undefined);
        setAddingMaterial(true);
        try {
            const outcome = await api.addMaterial(workId, request);
            if (!outcome.ok) {
                setMaterialError(materialFailureCopy(t, outcome.failure));
                return;
            }
            if (outcome.updated === true)
                setMaterialError(t('mirrorSourceUpdated'));
            const refreshed = await api.listWorks();
            const found = refreshed.works.find(work => work.id === workId);
            if (found !== undefined)
                replaceWork(found);
            // Refresh the excerpt set so the next turn carries the new material.
            await loadMaterials(workId);
        }
        catch {
            setMaterialError(t('materialAddFailed'));
        }
        finally {
            setAddingMaterial(false);
        }
    }
    /** Drop one material reference. The body stays in its snapshot until removed. */
    async function removeMaterial(workId, materialId) {
        setMaterialError(undefined);
        try {
            const work = await api.removeMaterial(workId, materialId);
            replaceWork(work);
            await loadMaterials(workId);
        }
        catch {
            setMaterialError(t('materialRemoveFailed'));
        }
    }
    /**
     * Read the snapshot bodies and trim them to the prompt budget. The browser
     * never sees a snapshot until the user is about to send, so this runs when a
     * material changes rather than on every render.
     */
    async function loadMaterials(workId) {
        try {
            const snapshots = await api.listMaterials(workId);
            // The budget keeps the newest material first, so hand it the list reversed:
            // `sources` is append-ordered and the last one added is the newest.
            const newestFirst = [...snapshots].reverse();
            setMaterials(budgetMaterials(newestFirst.map(snapshot => ({
                id: snapshot.id,
                title: snapshot.title,
                markdown: snapshot.markdown,
                outline: snapshot.outline,
                kind: snapshot.kind,
            }))).excerpts);
        }
        catch {
            setMaterials([]);
        }
    }
    async function acceptBlock(workId, patch) {
        const outcome = await api.acceptPatch(workId, patch);
        if (outcome.status === 'accepted') {
            setWorks(current => current.map(item => item.id === outcome.work.id ? outcome.work : item));
        }
        return outcome;
    }
    const workControls = {
        editingId,
        draftTitle,
        confirmId,
        onDraftTitle: setDraftTitle,
        onEdit: beginEdit,
        onSaveTitle: () => { void saveTitle(); },
        onCancelEdit: cancelEdit,
        onAskDelete: askDelete,
        onConfirmDelete: id => { void confirmDelete(id); },
        onCancelDelete: cancelDelete,
    };
    function navigate(change) {
        const guard = beforeLeaveDoc.current;
        if (!guard)
            change();
        else
            void guard().then(ok => { if (ok && guard === beforeLeaveDoc.current)
                change(); });
    }
    const path = spacePath(t, space, activeDomain);
    return (_jsx("div", { ref: rootRef, className: rootClass, "data-studio": "shell", "data-layout": layout, "data-domain": activeDomain.id, "data-space-channel": channel ?? 'none', "data-space-page": page ?? 'none', "data-session": "none", children: _jsxs("div", { className: "dsh-matrix-studio-shell", children: [_jsx(Catalog, { t: t, space: space, openDomains: openDomains, openChannels: openChannels, domainsInOrder: domainsInOrder, collapsed: catalogCollapsed, width: layout === 'split' ? catalogWidth : undefined, resizing: catalogResizing, onToggleCollapse: () => setCatalogCollapsed(v => !v), onDomain: (domain, id) => navigate(() => chooseDomain(domain, id)), onToggleDomain: toggleDomain, onChannel: next => navigate(() => openChannelOf(next)), onToggleChannel: toggleChannel, onStage: (next, stage) => navigate(() => openStage(next, stage)), onPage: (next, page) => navigate(() => openPage(next, page)) }), layout === 'split' && !catalogCollapsed ? (_jsx("div", { className: "dsh-matrix-studio-catalog-resizer", role: "separator", tabIndex: 0, "aria-orientation": "vertical", "aria-label": t('catalog'), "aria-valuenow": catalogWidth, "aria-valuemin": 176, "aria-valuemax": 360, "data-action": "resize-catalog", "data-resizing": catalogResizing ? 'true' : undefined, title: "\u62D6\u52A8\u8C03\u6574\u5BFC\u822A\u680F\u5BBD\u5EA6\uFF08\u53CC\u51FB\u6062\u590D\u9ED8\u8BA4\uFF09", onDoubleClick: () => setCatalogWidth(220), onKeyDown: event => {
                        if (event.key === 'ArrowLeft') {
                            event.preventDefault();
                            setCatalogWidth(w => Math.max(176, w - 12));
                        }
                        else if (event.key === 'ArrowRight') {
                            event.preventDefault();
                            setCatalogWidth(w => Math.min(360, w + 12));
                        }
                    }, onPointerDown: event => {
                        event.preventDefault();
                        const startX = event.clientX;
                        const startW = catalogWidth;
                        setCatalogResizing(true);
                        const onMove = (moveEvent) => {
                            const next = Math.max(176, Math.min(360, Math.round(startW + (moveEvent.clientX - startX))));
                            setCatalogWidth(next);
                        };
                        const onUp = () => {
                            setCatalogResizing(false);
                            window.removeEventListener('pointermove', onMove);
                            window.removeEventListener('pointerup', onUp);
                            window.removeEventListener('pointercancel', onUp);
                        };
                        window.addEventListener('pointermove', onMove);
                        window.addEventListener('pointerup', onUp);
                        window.addEventListener('pointercancel', onUp);
                    } })) : null, _jsxs("div", { className: "dsh-matrix-studio-desk", children: [(channel === 'doc' && canvas) || channel === 'wx' || channel === 'xhs' ? null : _jsx(WorkspaceHeader, { t: t, path: path, page: page, canvas: canvas || restoringCanvas, enabled: activeDomain.enabled && channel !== undefined && !(channel === 'doc' && (loading || loadFailed)), onBack: closeCanvas, onCreate: () => { void create(); }, createLabel: channel === 'doc' ? t('docNew') : undefined, onOpen: channel === 'doc' ? () => { setNotice(undefined); setOpenDoc(true); } : undefined, openLabel: channel === 'doc' ? t('docOpen') : undefined, createBusy: creating, accounts: undefined, accountId: undefined, menuOpen: accountMenu, onToggleMenu: () => { setAccountMenu(open => !open); }, onAccount: chooseAccount, onAddAccount: () => { setAccountMenu(false); setAddingAccount(true); }, offerAdd: false }), channel === 'wx' ? (_jsxs("header", { className: "dsh-wx-header-bar", "data-head": "wx-workspace", children: [_jsxs("div", { className: "dsh-wx-header-left", children: [canvas ? (_jsx("button", { type: "button", className: "dsh-wx-btn", "data-action": "back-to-works", onClick: closeCanvas, children: "\u2190 \u4F5C\u54C1\u5E93" })) : null, _jsxs("p", { className: "dsh-wx-crumb", "data-path": path.join(' / '), children: [path.slice(0, -1).join(' / '), " ", path.length > 1 ? '/' : '', " ", _jsx("strong", { children: path[path.length - 1] ?? '' })] }), _jsxs("div", { className: "dsh-wx-acct-wrap", "data-account-switch": "", children: [_jsxs("button", { type: "button", className: "dsh-wx-acct-pill", "aria-expanded": accountMenu, "aria-haspopup": "menu", "data-action": "account-menu", onClick: () => setAccountMenu(open => !open), children: [_jsx("span", { className: "dsh-wx-acct-avatar", children: (wxAccounts?.find(a => a.id === wxAccountId)?.label ?? '未').slice(0, 1) }), _jsx("span", { children: wxAccounts?.find(a => a.id === wxAccountId)?.label ?? '未绑定公众号' }), _jsx("span", { className: "dsh-wx-dot", "data-state": wxAccountOutcome?.loggedIn ? 'ok' : 'warn', title: wxAccountOutcome?.loggedIn
                                                                ? '已连通微信草稿箱'
                                                                : wxAccountOutcome?.reason === 'whitelist'
                                                                    ? `已绑定凭据，当前 IP${wxAccountOutcome.detail ? `（${wxAccountOutcome.detail}）` : ''}未加入公众号白名单`
                                                                    : wxAccountOutcome?.appIdMask || wxAccounts?.find(a => a.id === wxAccountId)?.appIdMask
                                                                        ? '已绑定凭据，暂未连通微信草稿箱（点击公众号设置查看原因）'
                                                                        : '未绑定公众号凭据' }), _jsx("span", { style: { fontSize: 10, color: '#586d68' }, children: "\u25BE" })] }), accountMenu ? (_jsxs("div", { className: "dsh-wx-acct-menu", role: "menu", children: [(wxAccounts ?? []).map(item => (_jsxs("button", { type: "button", role: "menuitem", className: "dsh-wx-acct-item", "data-account-id": item.id, "aria-current": item.id === wxAccountId ? 'true' : undefined, onClick: () => chooseAccount(item.id), children: [_jsxs("div", { children: [_jsx("strong", { children: item.label }), _jsxs("small", { children: [item.appIdMask, " \u00B7 ", item.workCount, " \u7BC7\u4F5C\u54C1"] })] }), _jsx("span", { className: "dsh-wx-dot", "data-state": "ok" })] }, item.id))), (wxAccounts?.length ?? 0) > 0 ? _jsx("div", { className: "dsh-wx-acct-divider" }) : null, _jsx("button", { type: "button", className: "dsh-wx-acct-add", "data-action": "add-account", onClick: () => {
                                                                setAccountMenu(false);
                                                                setWxSettingsTab('accounts');
                                                                setWxSettingsOpen(true);
                                                            }, children: "\uFF0B \u6DFB\u52A0\u65B0\u516C\u4F17\u53F7\u8D26\u53F7" })] })) : null] })] }), _jsx("div", { className: "dsh-wx-header-right", children: _jsxs("button", { type: "button", className: "dsh-wx-btn", "data-action": "open-wx-settings", onClick: () => {
                                            setWxSettingsTab('accounts');
                                            setWxSettingsOpen(true);
                                        }, children: ["\u2699\uFE0F ", t('wxSettings')] }) })] })) : null, channel === 'doc' && newDoc ? (_jsx(NewDocDialog, { t: t, api: api, works: visible, onCancel: () => setNewDoc(false), onCreated: work => {
                                setNewDoc(false);
                                setWorks(current => [work, ...current.filter(item => item.id !== work.id)]);
                                openCanvas(work.id);
                                setFreshDocId(work.id);
                            } })) : null, channel === 'doc' && openDoc ? (_jsx(OpenDocDialog, { t: t, api: api, works: visible, onCancel: () => setOpenDoc(false), onOpened: work => {
                                setOpenDoc(false);
                                setWorks(current => [work, ...current.filter(item => item.id !== work.id)]);
                                openCanvas(work.id);
                                setFreshDocId(work.id);
                            } })) : null, addingAccount ? (_jsx(AddAccountDialog, { t: t, api: api, onClose: () => { setAddingAccount(false); }, onCreated: id => { setAddingAccount(false); chooseAccount(id); } })) : null, restoringCanvas ? (_jsx("section", { className: "dsh-matrix-studio-page", "data-page": "create", "data-restoring": "canvas", children: _jsx("p", { className: "dsh-matrix-studio-muted", children: t('loading') }) })) : channel === 'doc' ? (_jsxs(_Fragment, { children: [_jsx(DocList, { t: t, works: visible, controls: workControls, canvas: canvas, selectedId: selectedId, loading: loading, failed: loadFailed || errors.length > 0, notice: loadFailed ? undefined : notice, onReload: () => { setNotice(undefined); setLoading(true); setReload(n => n + 1); }, onOpen: openCanvas, onCopy: copyWork, statusSource: api.sessionStatus, mirror: api.mirror }), canvas && selected ? (_jsx(DocCanvas, { api: api, work: selected, zh: t('channelDoc') === '写文档', ...(renderChat === undefined ? {} : { renderChat }), onBack: closeCanvas, beforeLeave: beforeLeaveDoc, autoFocus: selected.id === freshDocId, onWork: replaceWork }, selected.id)) : null] })) : channel === 'xhs' ? (_jsx("section", { className: "dsh-wx-xhs-placeholder", "data-xhs-placeholder": "true", children: _jsxs("div", { children: [_jsx("div", { className: "dsh-wx-xhs-badge", children: t('channelXhs') }), _jsx("h3", { style: { margin: '0 0 8px' }, children: t('xhsPlaceholderTitle') }), _jsx("p", { style: { maxWidth: '44ch', margin: '0 auto 16px', fontSize: 13.5, color: '#586d68' }, children: t('xhsPlaceholderDesc') }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", onClick: () => openPage('wx', 'wx-article'), children: t('xhsBackToWx') })] }) })) : channel === 'wx' ? (_jsxs(_Fragment, { children: [!canvas ? (_jsx(WxWorkList, { mode: page === 'wx-tietu' ? 'tietu' : 'article', works: visible, account: wxAccounts?.find(a => a.id === wxAccountId), ...(wxAccountOutcome?.defaultArticleTheme ? { defaultArticleTheme: wxAccountOutcome.defaultArticleTheme } : {}), ...(wxAccountOutcome?.defaultTietuSkin ? { defaultTietuSkin: wxAccountOutcome.defaultTietuSkin } : {}), loading: loading, ...(notice !== undefined ? { notice } : {}), onOpen: openCanvas, onCreate: input => createWxTypedWork(page === 'wx-tietu' ? 'tietu' : 'article', input), onConvert: (id, target) => convertWxWork(id, target), onCopy: copyWork, onRename: async (id, title) => {
                                        const renamed = await api.renameWork(id, title);
                                        replaceWork(renamed);
                                    }, onDelete: confirmDelete })) : selected && (page === 'wx-tietu' || wxTypeOf(selected) === 'tietu') ? (_jsx(WxTietuStudio, { api: api, work: selected, zh: t('channelDoc') === '写文档', account: wxAccounts?.find(a => a.id === wxAccountId), accountOutcome: wxAccountOutcome, skillState: wxSkill, onToggleSkill: toggleWxSkill, beforeLeave: beforeLeaveDoc, ...(renderChat === undefined ? {} : { renderChat }), onWorkChange: replaceWork, onConvertToArticle: () => { void convertWxWork(selected.id, 'article'); }, onOpenPush: () => setWxPushOpen(true) })) : selected ? (_jsx(WxArticleStudio, { api: api, work: selected, zh: t('channelDoc') === '写文档', account: wxAccounts?.find(a => a.id === wxAccountId), accountOutcome: wxAccountOutcome, skillState: wxSkill, onToggleSkill: toggleWxSkill, beforeLeave: beforeLeaveDoc, ...(renderChat === undefined ? {} : { renderChat }), onWorkChange: replaceWork, onConvertToTietu: () => { void convertWxWork(selected.id, 'tietu'); }, onOpenPush: () => setWxPushOpen(true) })) : null, _jsx(WxSettingsDrawer, { t: t, api: api, open: wxSettingsOpen, initialTab: wxSettingsTab, account: wxAccounts?.find(a => a.id === wxAccountId), accounts: wxAccounts, accountOutcome: wxAccountOutcome, skillState: wxSkill, onToggleSkill: toggleWxSkill, toolCache: toolCache, onClose: () => setWxSettingsOpen(false), onRoster: applyRoster, onSelectAccount: chooseAccount }), selected ? (_jsx(WxPushModal, { api: api, work: selected, open: wxPushOpen, account: wxAccounts?.find(a => a.id === wxAccountId), accountOutcome: wxAccountOutcome, onClose: () => setWxPushOpen(false), onUpdatedWork: replaceWork, onOpenSettings: () => {
                                        setWxSettingsTab('accounts');
                                        setWxSettingsOpen(true);
                                    }, onRoster: applyRoster, onQuickFixCompliance: () => { void quickFixSelectedCompliance(); } }, selected.id)) : null] })) : activeDomain.enabled ? (_jsx(EnabledDomain, { t: t, api: api, channel: channel, page: page, canvas: canvas, listed: listed, counts: statusCounts(visible), statusFilter: statusFilter, selected: selected, selectedId: selectedId, loading: loading, errors: errors, notice: notice, onPage: next => { if (channel !== undefined)
                                openPage(channel, next); }, onOpen: openCanvas, onStatus: chooseStatus, onAccept: acceptBlock, onReplace: replaceWork, controls: workControls, account: channel === 'wx' ? wxAccounts?.find(item => item.id === wxAccountId) : undefined, accounts: channel === 'wx' ? wxAccounts : undefined, onRoster: applyRoster, wxAccountId: channel === 'wx' ? wxAccountId : undefined, rosterReady: channel === 'wx' && rosterReady, onAddAccount: () => { setAccountMenu(false); setAddingAccount(true); }, emptyAccount: channel === 'wx' && rosterReady ? (wxAccounts.length === 0 ? 'roster' : 'account') : undefined, onSaveBrief: async (workId, brief) => {
                                replaceWork(await api.saveBrief(workId, brief));
                            }, onAdoptVersion: adoptVersion, onRestoreVersion: restoreVersion, versions: versions, versionsLoading: versionsLoading, versionsError: versionsError, onLoadVersions: workId => { void loadVersions(workId); }, onAddMaterial: addMaterial, onRemoveMaterial: removeMaterial, onLoadMaterials: workId => { void loadMaterials(workId); }, materials: materials, materialError: materialError, addingMaterial: addingMaterial, onReadVersion: readVersion, onCopyWork: copyWork, onRebuildSession: rebuildSession, toolCache: toolCache })) : (_jsx("section", { className: "dsh-matrix-studio-soon", "data-domain-state": "soon", children: _jsxs("div", { className: "dsh-matrix-studio-soon-hero", children: [_jsx("span", { className: "dsh-matrix-studio-soon-mark", "data-tone": activeDomain.id, "aria-hidden": "true", children: _jsx(Glyph, { name: DOMAIN_GLYPH[activeDomain.id], size: 22 }) }), _jsx("p", { className: "dsh-matrix-studio-soon-title", children: t('comingSoon') })] }) }))] })] }) }));
}
/** The header path, e.g. 自媒体 / 小红书 / 创作. 工作台 skips the channel name. */
function spacePath(t, space, domain) {
    const parts = [t(DOMAIN_LABEL[domain.id])];
    if (space.channel !== undefined && !pagesSitOnDomain(domain))
        parts.push(t(CHANNEL_LABEL[space.channel]));
    if (space.stage !== undefined)
        parts.push(t(space.stage));
    if (space.page !== undefined)
        parts.push(t(PAGE_LABEL[space.page]));
    return parts;
}
function statusCounts(works) {
    const counts = { 创作中: 0, 待确认: 0, 已交付: 0, 待复核: 0 };
    for (const work of works)
        counts[work.status] += 1;
    return counts;
}
function CatalogToggleIcon({ collapsed }) {
    return (_jsxs("svg", { width: "15", height: "15", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [_jsx("rect", { x: "1.75", y: "2.25", width: "12.5", height: "11.5", rx: "2.5", stroke: "currentColor", strokeWidth: "1.3" }), _jsx("line", { x1: "6", y1: "2.5", x2: "6", y2: "13.5", stroke: "currentColor", strokeWidth: "1.3" }), collapsed ? (_jsx("path", { d: "M8.75 6.25L10.75 8L8.75 9.75", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" })) : (_jsx("path", { d: "M10.75 6.25L8.75 8L10.75 9.75", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }))] }));
}
function Catalog({ t, space, openDomains, openChannels, domainsInOrder, collapsed, width, resizing, onToggleCollapse, onDomain, onToggleDomain, onChannel, onToggleChannel, onStage, onPage, }) {
    const [railTip, setRailTip] = useState(undefined);
    useEffect(() => {
        if (!collapsed)
            setRailTip(undefined);
    }, [collapsed]);
    const showTip = (el, text) => {
        const rect = el.getBoundingClientRect();
        setRailTip({
            text,
            top: Math.round(rect.top + rect.height / 2),
            left: Math.round(rect.right + 10),
        });
    };
    const hideTip = () => setRailTip(undefined);
    const toggleLabel = collapsed ? `${t('expand')}${t('catalog')}` : `${t('collapse')}${t('catalog')}`;
    const railEntries = collapsed
        ? domainsInOrder.flatMap(item => {
            if (!item.enabled) {
                return [{
                        key: `d:${item.id}`,
                        domainId: item.id,
                        label: t(DOMAIN_LABEL[item.id]),
                        glyph: DOMAIN_GLYPH[item.id],
                        active: space.domain === item.id,
                        onClick: () => { onDomain(item, item.id); },
                    }];
            }
            return item.channels.flatMap(ch => {
                if (isPlaceholderChannel(ch)) {
                    return [{
                            key: `c:${ch}`,
                            domainId: item.id,
                            label: t(CHANNEL_LABEL[ch]),
                            glyph: CHANNEL_GLYPH[ch],
                            active: space.channel === ch,
                            onClick: () => { onChannel(ch); },
                        }];
                }
                return pagesFor(ch).map(pg => ({
                    key: `p:${ch}:${pg}`,
                    domainId: item.id,
                    label: pagesSitOnDomain(item)
                        ? `${t(DOMAIN_LABEL[item.id])} · ${t(PAGE_LABEL[pg])}`
                        : `${t(CHANNEL_LABEL[ch])} · ${t(PAGE_LABEL[pg])}`,
                    glyph: ch === 'doc' && pg === 'create' ? 'file' : PAGE_GLYPH[pg],
                    active: space.channel === ch && space.page === pg,
                    onClick: () => { onPage(ch, pg); },
                }));
            });
        })
        : [];
    return (_jsxs("nav", { className: "dsh-matrix-studio-catalog", "aria-label": t('catalog'), "data-catalog": "tree", "data-catalog-collapsed": collapsed ? 'true' : 'false', "data-resizing": resizing ? 'true' : undefined, style: !collapsed && width !== undefined ? { flexBasis: `${width}px`, width: `${width}px` } : undefined, children: [_jsxs("div", { className: "dsh-matrix-studio-brand", children: [!collapsed ? (_jsxs("span", { className: "dsh-matrix-studio-brand-title", children: [_jsx("span", { className: "dsh-matrix-studio-logo", "aria-hidden": "true", children: _jsx(StudioIcon, { size: 15 }) }), _jsx("span", { children: t('panel') })] })) : null, _jsx("button", { type: "button", className: "dsh-matrix-studio-catalog-toggle", "data-action": "toggle-catalog", "aria-expanded": !collapsed, "aria-label": toggleLabel, title: collapsed ? undefined : toggleLabel, onMouseEnter: e => { if (collapsed)
                            showTip(e.currentTarget, toggleLabel); }, onMouseLeave: hideTip, onFocus: e => { if (collapsed)
                            showTip(e.currentTarget, toggleLabel); }, onBlur: hideTip, onClick: () => { hideTip(); onToggleCollapse(); }, children: _jsx(CatalogToggleIcon, { collapsed: collapsed }) })] }), collapsed ? (_jsxs("div", { className: "dsh-matrix-studio-rail", role: "navigation", "aria-label": t('catalog'), children: [railEntries.map((entry, idx) => {
                        const prev = idx > 0 ? railEntries[idx - 1] : undefined;
                        const showDivider = prev !== undefined && prev.domainId !== entry.domainId;
                        return (_jsxs("div", { className: "dsh-matrix-studio-rail-item", children: [showDivider ? _jsx("span", { className: "dsh-matrix-studio-rail-sep", "aria-hidden": "true" }) : null, _jsx("button", { type: "button", className: "dsh-matrix-studio-rail-btn", "data-rail-glyph": entry.glyph, "aria-current": entry.active ? 'true' : undefined, "aria-label": entry.label, onMouseEnter: e => showTip(e.currentTarget, entry.label), onMouseLeave: hideTip, onFocus: e => showTip(e.currentTarget, entry.label), onBlur: hideTip, onClick: () => { hideTip(); entry.onClick(); }, children: _jsx(Glyph, { name: entry.glyph, size: 18 }) })] }, entry.key));
                    }), railTip ? (_jsx("div", { className: "dsh-matrix-studio-rail-tip", role: "tooltip", "data-rail-tooltip": "", style: { top: railTip.top, left: railTip.left }, children: railTip.text })) : null] })) : (_jsx("ul", { className: "dsh-matrix-studio-tree", role: "tree", "aria-label": t('catalog'), children: domainsInOrder.map(item => {
                    const open = openDomains.includes(item.id);
                    const current = space.domain === item.id && space.channel === undefined && space.stage === undefined;
                    const hasChildren = item.channels.length > 0 || item.stages.length > 0;
                    return (_jsxs("li", { role: "treeitem", "aria-expanded": hasChildren ? open : undefined, "data-node": item.id, "data-enabled": item.enabled ? 'true' : 'false', children: [_jsxs("div", { className: "dsh-matrix-studio-row", "data-level": "1", children: [hasChildren ? (_jsx(Caret, { open: open, label: `${open ? t('collapse') : t('expand')}${t(DOMAIN_LABEL[item.id])}`, onToggle: () => { onToggleDomain(item.id); }, dataToggle: item.id })) : _jsx("span", { className: "dsh-matrix-studio-caret-space", "aria-hidden": "true" }), _jsxs("button", { type: "button", className: "dsh-matrix-studio-node", "data-level": "1", "data-domain-node": item.id, "data-enabled": item.enabled ? 'true' : 'false', "aria-current": current ? 'true' : undefined, onClick: () => { onDomain(item, item.id); }, children: [_jsx(Glyph, { name: DOMAIN_GLYPH[item.id] }), t(DOMAIN_LABEL[item.id])] })] }), open ? (_jsx("ul", { role: "group", children: item.enabled
                                    ? pagesSitOnDomain(item)
                                        ? item.channels.flatMap(id => pagesFor(id).map(next => (_jsx("li", { role: "treeitem", "data-node": id, children: _jsxs("div", { className: "dsh-matrix-studio-row", "data-level": "2", "data-kind": "page", children: [_jsx("span", { className: "dsh-matrix-studio-caret-space", "aria-hidden": "true" }), _jsxs("button", { type: "button", className: "dsh-matrix-studio-node dsh-matrix-studio-leaf", "data-level": "2", "data-channel": id, "data-page-tab": next, "aria-current": space.channel === id && space.page === next ? 'true' : undefined, onClick: () => { onPage(id, next); }, children: [_jsx(Glyph, { name: PAGE_GLYPH[next] }), t(PAGE_LABEL[next])] })] }) }, `${id}:${next}`))))
                                        : item.channels.map(id => {
                                            const channelPages = pagesFor(id);
                                            const isPlaceholder = isPlaceholderChannel(id) || channelPages.length === 0;
                                            const channelOpen = !isPlaceholder && openChannels.includes(id);
                                            const active = space.channel === id && (isPlaceholder || space.page !== undefined);
                                            return (_jsxs("li", { role: "treeitem", "aria-expanded": isPlaceholder ? undefined : channelOpen, "data-node": id, "data-placeholder": isPlaceholder ? 'true' : undefined, children: [_jsxs("div", { className: "dsh-matrix-studio-row", "data-level": "2", children: [isPlaceholder ? (_jsx("span", { className: "dsh-matrix-studio-caret-space", "aria-hidden": "true" })) : (_jsx(Caret, { open: channelOpen, label: `${channelOpen ? t('collapse') : t('expand')}${t(CHANNEL_LABEL[id])}`, onToggle: () => { onToggleChannel(id); }, dataToggle: id })), _jsxs("button", { type: "button", className: `dsh-matrix-studio-node${isPlaceholder ? ' dsh-matrix-studio-leaf' : ''}`, "data-level": "2", "data-channel": id, "aria-current": active ? 'true' : undefined, onClick: () => { onChannel(id); }, children: [_jsx(Glyph, { name: CHANNEL_GLYPH[id] }), t(CHANNEL_LABEL[id])] })] }), channelOpen ? (_jsx("ul", { role: "group", children: channelPages.map(next => (_jsx("li", { role: "treeitem", "data-node": next, children: _jsxs("div", { className: "dsh-matrix-studio-row", "data-level": "3", children: [_jsx("span", { className: "dsh-matrix-studio-caret-space", "aria-hidden": "true" }), _jsxs("button", { type: "button", className: "dsh-matrix-studio-node dsh-matrix-studio-leaf", "data-level": "3", "data-page-tab": next, "aria-current": space.channel === id && space.page === next ? 'true' : undefined, onClick: () => { onPage(id, next); }, children: [_jsx(Glyph, { name: PAGE_GLYPH[next] }), t(PAGE_LABEL[next])] })] }) }, next))) })) : null] }, id));
                                        })
                                    : item.stages.map(stage => (_jsx("li", { role: "treeitem", "data-node": stage, children: _jsxs("div", { className: "dsh-matrix-studio-row", "data-level": "2", "data-kind": "stage", children: [_jsx("span", { className: "dsh-matrix-studio-caret-space", "aria-hidden": "true" }), _jsx("button", { type: "button", className: "dsh-matrix-studio-node dsh-matrix-studio-leaf", "data-level": "2", "data-stage": stage, "data-enabled": "false", "aria-current": space.domain === item.id && space.stage === stage ? 'true' : undefined, onClick: () => { onStage(item.id, stage); }, children: t(stage) })] }) }, stage))) })) : null] }, item.id));
                }) }))] }));
}
/** The disclosure triangle. It toggles its own node only and never moves the workspace. */
function Caret({ open, label, onToggle, dataToggle, }) {
    return (_jsx("button", { type: "button", className: "dsh-matrix-studio-caret", "data-open": open ? 'true' : 'false', "data-toggle": dataToggle, "aria-expanded": open, "aria-label": label, onClick: onToggle }));
}
function WorkspaceHeader({ t, path, page, canvas, enabled, onBack, onCreate, createLabel, createBusy, onOpen, openLabel, accounts, accountId, menuOpen, onToggleMenu, onAccount, onAddAccount, offerAdd, }) {
    const title = path[path.length - 1] ?? '';
    const crumbs = path.slice(0, -1);
    return (_jsxs("header", { className: "dsh-matrix-studio-head", "data-head": "workspace", children: [_jsxs("div", { className: "dsh-matrix-studio-heading", children: [canvas ? (_jsxs("button", { type: "button", className: "dsh-matrix-studio-back", "data-action": "back-to-works", onClick: onBack, children: ["\u2190 ", t('backToWorks')] })) : null, _jsxs("p", { className: "dsh-matrix-studio-path", "data-path": path.join(' / '), children: [_jsx("span", { className: "dsh-matrix-studio-title", children: title }), crumbs.length > 0 ? (_jsx("span", { className: "dsh-matrix-studio-crumb", children: crumbs.flatMap((part, index) => {
                                    const item = (_jsx("span", { className: index === crumbs.length - 1 ? 'dsh-matrix-studio-crumb-here' : undefined, children: part }, `${part}-${index}`));
                                    if (index === 0)
                                        return [item];
                                    return [
                                        _jsx("span", { className: "dsh-matrix-studio-slash", "aria-hidden": "true", children: "\u203A" }, `sep-${part}-${index}`),
                                        item,
                                    ];
                                }) })) : null] })] }), accounts !== undefined && accounts.length > 0 ? (_jsxs("div", { className: "dsh-matrix-studio-account-bar", children: [_jsx(AccountSwitcher, { t: t, accounts: accounts, accountId: accountId, open: menuOpen, onToggle: onToggleMenu, onAccount: onAccount }), _jsxs("button", { type: "button", className: "dsh-matrix-studio-account-add", "data-action": "add-account", onClick: onAddAccount, children: [_jsx(Glyph, { name: "plus", size: 13 }), t('addAccount')] })] })) : null, offerAdd ? (_jsx("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "add-account", onClick: onAddAccount, children: t('addAccount') })) : null, enabled && page === 'create' && !canvas ? (_jsxs("div", { className: "dsh-matrix-studio-head-actions", children: [onOpen !== undefined && openLabel !== undefined ? (_jsxs("button", { type: "button", className: "dsh-matrix-studio-head-open", "data-action": "open-work", onClick: onOpen, children: [_jsx(Glyph, { name: "file", size: 14 }), openLabel] })) : null, _jsxs("button", { type: "button", className: "dsh-matrix-studio-primary dsh-matrix-studio-head-new", "data-action": "new-work", disabled: createBusy === true, "aria-busy": createBusy === true, onClick: onCreate, children: [_jsx(Glyph, { name: "plus" }), createBusy === true ? t('workCreating') : createLabel ?? t('newWork')] })] })) : null] }));
}
function AccountSwitcher({ t, accounts, accountId, open, onToggle, onAccount, }) {
    const current = accounts.find(item => item.id === accountId) ?? accounts[0];
    const currentName = [current?.label, current?.appIdMask].filter(Boolean).join(' ');
    return (_jsxs("div", { className: "dsh-matrix-studio-accounts", "data-account-switch": "", children: [_jsxs("button", { type: "button", className: "dsh-matrix-studio-account-trigger", "aria-expanded": open, "aria-haspopup": "menu", "aria-label": currentName.length > 0 ? `${t('switchAccount')}: ${currentName}` : t('switchAccount'), "data-action": "account-menu", onClick: onToggle, children: [_jsxs("span", { className: "dsh-matrix-studio-account-current", children: [_jsx("span", { className: "dsh-matrix-studio-account-label", children: current?.label }), _jsx("span", { className: "dsh-matrix-studio-account-mask", children: current?.appIdMask })] }), _jsxs("span", { className: "dsh-matrix-studio-account-cue", children: [t('switchAccount'), _jsx(Glyph, { name: "chevron", size: 12 })] })] }), open ? (_jsx("div", { className: "dsh-matrix-studio-account-menu", role: "menu", children: accounts.map(item => (_jsxs("button", { type: "button", role: "menuitem", "data-account-id": item.id, "aria-current": item.id === current?.id ? 'true' : undefined, onClick: () => { onAccount(item.id); }, children: [item.label, " ", item.appIdMask] }, item.id))) })) : null] }));
}
function AddAccountDialog({ t, api, onClose, onCreated, }) {
    const [label, setLabel] = useState('');
    const [appId, setAppId] = useState('');
    const [appSecret, setAppSecret] = useState('');
    const [reason, setReason] = useState(undefined);
    const [busy, setBusy] = useState(false);
    async function submit(event) {
        event.preventDefault();
        if (busy)
            return;
        setBusy(true);
        try {
            const result = await api.callAdapter('wx', 'startLogin', JSON.stringify({
                op: 'create',
                label,
                appId,
                appSecret,
            }));
            if (result.reason === 'duplicate' || result.reason === 'unconfigured' || result.accountId === undefined) {
                setReason(result.reason ?? 'unconfigured');
                return;
            }
            onCreated(result.accountId);
        }
        finally {
            setBusy(false);
        }
    }
    return (_jsxs("form", { className: "dsh-matrix-studio-dialog", "data-dialog": "add-account", onSubmit: event => { void submit(event); }, children: [_jsx("p", { className: "dsh-matrix-studio-dialog-title", children: t('addAccount') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('addAccountHint') }), reason === 'duplicate' ? _jsx("p", { "data-probe": "duplicate", children: t('duplicateAppId') }) : null, reason !== undefined && reason !== 'duplicate' ? _jsx("p", { "data-probe": reason, children: probeCopy(t, { status: 'denied', reason }) }) : null, _jsxs("label", { children: [_jsx("span", { children: t('accountName') }), _jsx("input", { "aria-label": t('accountName'), autoComplete: "off", value: label, onChange: event => { setLabel(event.target.value); } })] }), _jsxs("label", { children: [_jsx("span", { children: t('appId') }), _jsx("input", { "aria-label": t('appId'), autoComplete: "off", spellCheck: false, value: appId, onChange: event => { setAppId(event.target.value); } })] }), _jsxs("label", { children: [_jsx("span", { children: t('appSecret') }), _jsx("input", { "aria-label": t('appSecret'), type: "password", autoComplete: "off", value: appSecret, onChange: event => { setAppSecret(event.target.value); } })] }), _jsxs("div", { className: "dsh-matrix-studio-field-actions", children: [_jsx("button", { type: "button", onClick: onClose, children: t('cancelEdit') }), _jsx("button", { type: "submit", className: "dsh-matrix-studio-primary", disabled: busy, children: t('addAccount') })] })] }));
}
/**
 * The workspace. Creation shows the channel work board until a work is opened,
 * then its canvas. Config uses the whole column and shows no board.
 */
function EnabledDomain(props) {
    const { t, channel, page, canvas, selected, loading, errors, notice } = props;
    if (channel === undefined || page === undefined)
        return null;
    if (page === 'create' && !canvas) {
        return (_jsx(WorkBoard, { t: t, works: props.listed, counts: props.counts, statusFilter: props.statusFilter, selectedId: props.selectedId, loading: loading, errors: errors, notice: notice, onOpen: props.onOpen, onStatus: props.onStatus, controls: props.controls, emptyAccount: props.emptyAccount }));
    }
    return (_jsx(PageBody, { t: t, api: props.api, channel: channel, page: page, selected: selected, controls: props.controls, onAccept: props.onAccept, onPage: props.onPage, onReplace: props.onReplace, wxAccount: props.account, accounts: props.accounts, onRoster: props.onRoster, wxAccountId: props.wxAccountId, rosterReady: props.rosterReady, onAddAccount: props.onAddAccount, onSaveBrief: props.onSaveBrief, onAdoptVersion: props.onAdoptVersion, onRestoreVersion: props.onRestoreVersion, versions: props.versions, versionsLoading: props.versionsLoading, versionsError: props.versionsError, onLoadVersions: props.onLoadVersions, onAddMaterial: props.onAddMaterial, onRemoveMaterial: props.onRemoveMaterial, onLoadMaterials: props.onLoadMaterials, materials: props.materials, materialError: props.materialError, addingMaterial: props.addingMaterial, onReadVersion: props.onReadVersion, onCopyWork: props.onCopyWork, onRebuildSession: props.onRebuildSession, toolCache: props.toolCache }));
}
function WorkBoard({ t, works, counts, statusFilter, selectedId, loading, errors, notice, onOpen, onStatus, controls, emptyAccount, }) {
    const emptyTitle = statusFilter !== undefined
        ? t('emptyStatus')
        : emptyAccount === 'roster'
            ? t('addAccountFirst')
            : emptyAccount === 'account'
                ? t('thisAccountEmpty')
                : t('emptyWorks');
    return (_jsxs("section", { className: "dsh-matrix-studio-page dsh-matrix-studio-board", "data-page": "create", "data-board": "works", children: [_jsx("div", { className: "dsh-matrix-studio-counts-cards", role: "group", "aria-label": t('statusFilter'), children: STATUS_ORDER.map(status => (_jsxs("button", { type: "button", className: "dsh-matrix-studio-card", "data-status-card": status, "aria-pressed": statusFilter === status, onClick: () => { onStatus(status); }, children: [_jsx("span", { className: "dsh-matrix-studio-count", children: counts[status] }), _jsx("span", { className: "dsh-matrix-studio-dot", "aria-hidden": "true", "data-status": status }), _jsx("span", { children: t(STATUS_LABEL[status]) })] }, status))) }), notice !== undefined ? _jsx(Alert, { children: notice }) : null, errors.map(error => (_jsx(Alert, { children: t('corruptWork', { id: error.id }) }, error.id))), loading ? _jsx("p", { className: "dsh-matrix-studio-muted", children: t('loading') }) : null, loading ? (_jsxs("div", { className: "dsh-matrix-studio-skeletons", "aria-hidden": "true", children: [_jsx("span", {}), _jsx("span", {}), _jsx("span", {})] })) : null, !loading && works.length === 0 ? (_jsxs("div", { className: "dsh-matrix-studio-empty", children: [_jsx("span", { className: "dsh-matrix-studio-empty-mark", "aria-hidden": "true", children: _jsx(Glyph, { name: "file", size: 20 }) }), _jsx("p", { className: "dsh-matrix-studio-muted", "data-empty": "works", children: emptyTitle }), _jsx("p", { className: "dsh-matrix-studio-hint", children: statusFilter === undefined ? t('emptyWorksHint') : t('emptyStatusHint') })] })) : null, works.length > 0 ? (_jsxs("table", { className: "dsh-matrix-studio-table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: t('workTitle') }), _jsx("th", { scope: "col", children: t('workStatus') })] }) }), _jsx("tbody", { children: works.map(work => (_jsx(WorkRow, { t: t, work: work, selected: work.id === selectedId, controls: controls, onOpen: () => { onOpen(work.id); } }, work.id))) })] })) : null] }));
}
function PageBody({ t, api, channel, page, selected, controls, onAccept, onPage, onReplace, wxAccount, accounts, onRoster, wxAccountId, rosterReady, onAddAccount, onSaveBrief, onAdoptVersion, onRestoreVersion, versions, versionsLoading, versionsError, onLoadVersions, onAddMaterial, onRemoveMaterial, onLoadMaterials, materials, materialError, addingMaterial, onReadVersion, onCopyWork, onRebuildSession, toolCache, }) {
    const [account, setAccount] = useState(undefined);
    const [publishNotice, setPublishNotice] = useState(undefined);
    const [publishFailure, setPublishFailure] = useState(undefined);
    useEffect(() => {
        if (page !== 'create')
            return undefined;
        let cancel = false;
        setAccount(undefined);
        const payload = wxAccount !== undefined ? JSON.stringify({ accountId: wxAccount.id }) : '';
        void api.callAdapter(channel, 'loginStatus', payload).then(result => {
            if (!cancel)
                setAccount(result);
        });
        return () => { cancel = true; };
    }, [api, channel, page, wxAccount]);
    function rememberLogin(result) {
        setAccount(result);
        onRoster(result);
        if (result.loggedIn === true)
            setPublishFailure(undefined);
    }
    if (page === 'config') {
        return (_jsx(ConfigPage, { t: t, api: api, channel: channel, onLogin: rememberLogin, activeAccountId: channel === 'wx' ? wxAccountId : wxAccount?.id, activeLabel: wxAccount?.label, workCount: wxAccount?.workCount, rosterReady: rosterReady, onAddAccount: onAddAccount }));
    }
    if (page === 'sources') {
        return _jsx(SourcesPage, { t: t, api: api, ...(toolCache !== undefined ? { cached: toolCache } : {}) });
    }
    if (page === 'board') {
        return _jsx(BoardPage, { t: t, api: api, accountId: wxAccount?.id, accountLabel: wxAccount?.label });
    }
    return (_jsx(CreatePage, { t: t, api: api, channel: channel, selected: selected, controls: controls, login: account, publishNotice: publishNotice, publishFailure: publishFailure, onAccept: onAccept, accountLabel: accounts?.find(item => item.id === selected?.accountId)?.label, onOpenConfig: () => { onPage('config'); }, onDeliver: async (phase) => {
            if (selected === undefined || channel !== 'xhs')
                return;
            setPublishNotice(undefined);
            const outcome = await api.callAdapter('xhs', 'deliver', JSON.stringify({ workId: selected.id, phase }));
            if (outcome.work !== undefined)
                onReplace(outcome.work);
            if (outcome.nickname !== undefined) {
                setAccount(current => ({ ...current, status: 'logged-in', loggedIn: true, nickname: outcome.nickname }));
            }
            if (outcome.failure === 'captcha' || outcome.failure === 'logged-out' || outcome.failure === 'not-installed') {
                setPublishFailure(outcome.failure);
                return;
            }
            setPublishFailure(undefined);
            if (outcome.publish === 'submitted_unconfirmed')
                setPublishNotice(t('reviewStopped'));
        }, onWriteDraft: async (cover, sourceUrl, confirmedVersion, settings) => {
            if (selected === undefined || channel !== 'wx')
                return;
            setPublishNotice(undefined);
            const outcome = await api.callAdapter('wx', 'deliver', JSON.stringify({
                workId: selected.id,
                cover,
                author: settings.author,
                openComment: settings.openComment,
                fansOnlyComment: settings.fansOnlyComment,
                ...(settings.digest !== undefined && settings.digest.trim().length > 0 ? { digest: settings.digest.trim() } : {}),
                ...(sourceUrl.trim().length > 0 ? { contentSourceUrl: sourceUrl.trim() } : {}),
                ...(confirmedVersion !== undefined ? { confirmedVersion } : {}),
            }));
            if (outcome.work !== undefined)
                onReplace(outcome.work);
            if (outcome.work?.status === '已交付' || outcome.work?.status === '待复核') {
                onLoadVersions(selected.id);
                return;
            }
            setPublishNotice(outcome.reason === 'stale-version' ? t('draftStaleVersion') : probeCopy(t, outcome));
        }, onSaveBrief: async (workId, brief) => {
            const work = await api.saveBrief(workId, brief);
            onReplace(work);
        }, onReplace: onReplace, onAdoptVersion: onAdoptVersion, onRestoreVersion: onRestoreVersion, versions: versions, versionsLoading: versionsLoading, versionsError: versionsError, onLoadVersions: onLoadVersions, onAddMaterial: onAddMaterial, onRemoveMaterial: onRemoveMaterial, onLoadMaterials: onLoadMaterials, materials: materials, materialError: materialError, addingMaterial: addingMaterial, onReadVersion: onReadVersion, onCopyWork: onCopyWork, onRebuildSession: onRebuildSession }));
}
function WorkRow({ t, work, selected, controls, onOpen, }) {
    const editing = controls.editingId === work.id;
    const title = work.title.length > 0 ? work.title : t('untitled');
    if (editing) {
        return (_jsx("tr", { className: "dsh-matrix-studio-rename-row", "data-editing": work.id, children: _jsx("td", { colSpan: 2, children: _jsxs("form", { className: "dsh-matrix-studio-rename", onSubmit: event => {
                        event.preventDefault();
                        controls.onSaveTitle();
                    }, children: [_jsx("input", { "aria-label": t('workTitle'), placeholder: t('untitled'), maxLength: WORK_TITLE_MAX, value: controls.draftTitle, autoFocus: true, onChange: event => { controls.onDraftTitle(event.target.value); }, onKeyDown: event => {
                                if (event.key === 'Escape') {
                                    event.preventDefault();
                                    controls.onCancelEdit();
                                }
                            } }), _jsxs("span", { className: "dsh-matrix-studio-rename-actions", children: [_jsx("button", { type: "submit", className: "dsh-matrix-studio-primary", "data-action": "save-title", children: t('saveEdit') }), _jsx("button", { type: "button", "data-action": "cancel-edit", onClick: controls.onCancelEdit, children: t('cancelEdit') })] })] }) }) }));
    }
    return (_jsxs("tr", { className: "dsh-matrix-studio-work-row", "data-current": selected ? 'true' : 'false', children: [_jsxs("td", { children: [_jsxs("span", { className: "dsh-matrix-studio-work-title", children: [_jsx("span", { className: "dsh-matrix-studio-dot", "aria-hidden": "true", "data-status": work.status }), _jsx("button", { type: "button", className: "dsh-matrix-studio-work", "data-work-id": work.id, "data-status": work.status, "aria-current": selected ? 'true' : undefined, onClick: onOpen, children: title })] }), _jsx(WorkActions, { t: t, work: work, controls: controls })] }), _jsx("td", { children: _jsx("span", { className: "dsh-matrix-studio-status", "data-status": work.status, children: t(STATUS_LABEL[work.status]) }) })] }));
}
function WorkActions({ t, work, controls }) {
    if (controls.confirmId === work.id) {
        return (_jsxs("div", { className: "dsh-matrix-studio-work-actions", children: [_jsx("button", { type: "button", className: "dsh-matrix-studio-danger", "data-action": "confirm-delete", onClick: () => { controls.onConfirmDelete(work.id); }, children: t('confirmDelete') }), _jsx("button", { type: "button", "data-action": "cancel-delete", onClick: controls.onCancelDelete, children: t('cancelEdit') })] }));
    }
    return (_jsxs("div", { className: "dsh-matrix-studio-work-actions", children: [_jsx("button", { type: "button", "data-action": "edit", onClick: () => { controls.onEdit(work); }, children: t('editWork') }), _jsx("button", { type: "button", className: "dsh-matrix-studio-danger", "data-action": "delete", onClick: () => { controls.onAskDelete(work); }, children: t('deleteWork') })] }));
}
function ConfigPage({ t, api, channel, onLogin, activeAccountId, activeLabel, workCount, rosterReady, onAddAccount, }) {
    const [install, setInstall] = useState(undefined);
    const [login, setLogin] = useState(undefined);
    const [qr, setQr] = useState(undefined);
    const [timedOut, setTimedOut] = useState(false);
    const [notice, setNotice] = useState(undefined);
    const [busy, setBusy] = useState(false);
    const [waiting, setWaiting] = useState(false);
    const poll = useRef(undefined);
    const loginOpen = useRef(false);
    const onLoginRef = useRef(onLogin);
    onLoginRef.current = onLogin;
    function stopPoll() {
        if (poll.current !== undefined)
            clearInterval(poll.current);
        poll.current = undefined;
    }
    useEffect(() => () => {
        stopPoll();
        if (!loginOpen.current)
            return;
        loginOpen.current = false;
        void api.callAdapter(channel, 'startLogin', 'cancel');
    }, [api, channel]);
    useEffect(() => {
        if (channel === 'wx')
            return undefined;
        let cancel = false;
        setQr(undefined);
        setTimedOut(false);
        setNotice(undefined);
        setWaiting(false);
        stopPoll();
        void api.callAdapter(channel, 'installStatus').then(result => { if (!cancel)
            setInstall(result); });
        void api.callAdapter(channel, 'loginStatus').then(result => {
            if (cancel)
                return;
            setLogin(result);
            onLoginRef.current(result);
        });
        return () => { cancel = true; };
    }, [api, channel]);
    if (channel === 'wx') {
        return (_jsx(WxConfigPage, { t: t, api: api, onLogin: onLogin, activeAccountId: activeAccountId, activeLabel: activeLabel, workCount: workCount, rosterReady: rosterReady === true, onAddAccount: onAddAccount ?? (() => undefined) }));
    }
    const connected = channel === 'xhs' && install !== undefined && login !== undefined
        && install.status !== 'unavailable' && login.status !== 'unavailable';
    if (!connected) {
        return (_jsxs("section", { className: "dsh-matrix-studio-page dsh-matrix-studio-config", "data-page": "config", children: [_jsx("p", { className: "dsh-matrix-studio-lead", children: t('configLead') }), _jsxs("div", { className: "dsh-matrix-studio-stats", children: [_jsx(StatusCard, { t: t, glyph: "plug", label: t('install'), outcome: install }), _jsx(StatusCard, { t: t, glyph: "user", label: t('login'), outcome: login })] })] }));
    }
    const installed = install?.installed === true;
    const loggedIn = login?.loggedIn === true;
    async function installCli() {
        if (busy)
            return;
        setBusy(true);
        setNotice(undefined);
        try {
            const result = await api.callAdapter(channel, 'install');
            setInstall(result);
            if (result.failure === 'not-installed') {
                setNotice(t('installNeedsRuntime', { runtime: result.runtime ?? 'xiaohongshu-skill' }));
            }
        }
        finally {
            setBusy(false);
        }
    }
    async function beginLogin() {
        if (busy)
            return;
        setBusy(true);
        setTimedOut(false);
        setNotice(undefined);
        stopPoll();
        try {
            const started = await api.callAdapter(channel, 'startLogin');
            if (started.qrImage !== undefined) {
                setQr(started.qrImage);
                loginOpen.current = true;
            }
            if (started.loggedIn === true) {
                loginOpen.current = false;
                setLogin(started);
                onLogin(started);
                setQr(undefined);
                return;
            }
            if (started.status === 'timeout' || started.failure !== undefined) {
                setTimedOut(started.status === 'timeout');
                if (started.failure === 'not-installed')
                    setNotice(t('installNeedsRuntime', { runtime: started.runtime ?? 'xiaohongshu-skill' }));
                if (started.failure === 'captcha')
                    setNotice(t('failureCaptcha'));
                return;
            }
            const startedAt = Date.now();
            setWaiting(true);
            poll.current = setInterval(() => {
                void (async () => {
                    if (Date.now() - startedAt >= 120_000) {
                        stopPoll();
                        setWaiting(false);
                        loginOpen.current = false;
                        setQr(undefined);
                        setTimedOut(true);
                        await api.callAdapter(channel, 'startLogin', 'cancel');
                        return;
                    }
                    const next = await api.callAdapter(channel, 'loginStatus');
                    if (next.loggedIn === true) {
                        stopPoll();
                        setWaiting(false);
                        loginOpen.current = false;
                        setQr(undefined);
                        setTimedOut(false);
                        setLogin(next);
                        onLogin(next);
                    }
                    else if (next.failure === 'captcha') {
                        stopPoll();
                        setWaiting(false);
                        loginOpen.current = false;
                        setQr(undefined);
                        setNotice(t('failureCaptcha'));
                        setLogin(next);
                        onLogin(next);
                    }
                })();
            }, 2_000);
        }
        finally {
            setBusy(false);
        }
    }
    async function logout() {
        stopPoll();
        setWaiting(false);
        loginOpen.current = false;
        setQr(undefined);
        const result = await api.callAdapter(channel, 'logout');
        setLogin(result);
        onLogin(result);
    }
    return (_jsxs("section", { className: "dsh-matrix-studio-page dsh-matrix-studio-config", "data-page": "config", "data-installed": installed ? 'true' : 'false', "data-logged-in": loggedIn ? 'true' : 'false', children: [_jsx("p", { className: "dsh-matrix-studio-lead", children: t('configLead') }), _jsxs("div", { className: "dsh-matrix-studio-stats", children: [_jsxs("article", { className: "dsh-matrix-studio-stat", "data-state": installed ? 'installed' : 'missing', children: [_jsxs("header", { children: [_jsx("span", { className: "dsh-matrix-studio-stat-icon", "aria-hidden": "true", children: _jsx(Glyph, { name: "plug" }) }), _jsx("span", { children: t('install') })] }), _jsx("p", { children: installed ? t('installed') : t('notInstalled') })] }), _jsxs("article", { className: "dsh-matrix-studio-stat", "data-state": loggedIn ? 'logged-in' : 'logged-out', children: [_jsxs("header", { children: [_jsx("span", { className: "dsh-matrix-studio-stat-icon", "aria-hidden": "true", children: _jsx(Glyph, { name: "user" }) }), _jsx("span", { children: t('login') })] }), _jsx("p", { children: loggedIn ? t('loggedIn') : t('loggedOut') }), loggedIn && login?.nickname !== undefined ? _jsxs("p", { "data-nickname": login.nickname, children: [t('nickname'), " ", login.nickname] }) : null] })] }), _jsxs("div", { className: "dsh-matrix-studio-actions", children: [installed ? null : (_jsx("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "install", disabled: busy, onClick: () => { void installCli(); }, children: t('installAction') })), installed && !loggedIn ? (_jsx("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "login", disabled: busy || waiting, onClick: () => { void beginLogin(); }, children: timedOut ? t('loginAgain') : t('loginAction') })) : null, loggedIn ? (_jsx("button", { type: "button", "data-action": "logout", onClick: () => { void logout(); }, children: t('logoutAction') })) : null] }), qr !== undefined ? _jsx("img", { className: "dsh-matrix-studio-qr", "data-qr": "shown", alt: t('qrAlt'), src: qr }) : null, timedOut ? _jsx("p", { className: "dsh-matrix-studio-hint", "data-login": "timeout", children: t('loginTimeout') }) : null, notice !== undefined ? _jsx(Alert, { children: notice }) : null] }));
}
function WxConfigPage({ t, api, onLogin, activeAccountId, activeLabel, workCount, rosterReady, onAddAccount, }) {
    /**
     * Paint the last saved account immediately. loginStatus then refreshes it
     * from the profile, including after a refresh or a return to this page.
     */
    const [appId, setAppId] = useState('');
    const [appSecret, setAppSecret] = useState('');
    const [label, setLabel] = useState(activeLabel ?? '');
    const [confirmRemove, setConfirmRemove] = useState(false);
    const [author, setAuthor] = useState(() => readWxConfigView()?.draftAuthor ?? '');
    const [sourceUrl, setSourceUrl] = useState(() => readWxConfigView()?.draftSourceUrl ?? '');
    const [openComment, setOpenComment] = useState(() => readWxConfigView()?.openComment === true);
    const [fansOnly, setFansOnly] = useState(() => readWxConfigView()?.fansOnlyComment === true);
    const [mpAppId, setMpAppId] = useState('');
    const [mpAppSecret, setMpAppSecret] = useState('');
    const [replacingAppId, setReplacingAppId] = useState(false);
    const [replacingSecret, setReplacingSecret] = useState(false);
    const [clearMini, setClearMini] = useState(false);
    const [saved, setSaved] = useState(() => readWxConfigView());
    const [busy, setBusy] = useState(false);
    const [styleNote, setStyleNote] = useState(undefined);
    const onLoginRef = useRef(onLogin);
    const loadTicket = useRef(0);
    onLoginRef.current = onLogin;
    function applySettings(result) {
        if (result.draftAuthor !== undefined)
            setAuthor(result.draftAuthor);
        if (result.draftSourceUrl !== undefined)
            setSourceUrl(result.draftSourceUrl);
        if (result.openComment !== undefined)
            setOpenComment(result.openComment);
        if (result.fansOnlyComment !== undefined)
            setFansOnly(result.fansOnlyComment);
    }
    function accept(result) {
        if (result.status === 'unavailable' && readWxConfigView() !== undefined)
            return;
        setSaved(result);
        applySettings(result);
        writeWxConfigView(result);
        onLoginRef.current(result);
    }
    useEffect(() => {
        const cached = readWxConfigView();
        if (cached !== undefined)
            writeWxConfigView(cached);
        const mine = ++loadTicket.current;
        let cancel = false;
        const payload = activeAccountId !== undefined ? JSON.stringify({ accountId: activeAccountId }) : '';
        void api.callAdapter('wx', 'loginStatus', payload).then(result => {
            if (cancel || mine !== loadTicket.current)
                return;
            accept(result);
        }, () => undefined);
        return () => { cancel = true; };
    }, [api, activeAccountId]);
    useEffect(() => { setLabel(activeLabel ?? ''); }, [activeLabel]);
    useEffect(() => {
        setReplacingAppId(false);
        setReplacingSecret(false);
        setAppId('');
        setAppSecret('');
        setConfirmRemove(false);
        setSaved(current => current?.reason === undefined ? current : { ...current, reason: undefined });
        setStyleNote(undefined);
    }, [activeAccountId]);
    async function verifyStyle() {
        if (activeAccountId === undefined || api.verifyStyle === undefined)
            return;
        setBusy(true);
        setStyleNote(undefined);
        try {
            const result = await api.verifyStyle(activeAccountId);
            setStyleNote(result.ok ? t('styleVerified') : t('styleVerifyFailed'));
        }
        catch {
            setStyleNote(t('styleVerifyFailed'));
        }
        finally {
            setBusy(false);
        }
    }
    function reject(reason) {
        setSaved(current => ({ ...(current ?? { status: 'denied' }), status: 'denied', loggedIn: current?.loggedIn, reason }));
    }
    function draftSettings() {
        const settings = {};
        const nextAuthor = author.trim().slice(0, 16);
        const nextUrl = sourceUrl.trim();
        const nextOpen = openComment;
        const nextFans = openComment && fansOnly;
        if (nextAuthor !== (saved?.draftAuthor ?? ''))
            settings.author = nextAuthor;
        if (nextUrl !== (saved?.draftSourceUrl ?? ''))
            settings.contentSourceUrl = nextUrl;
        if (nextOpen !== (saved?.openComment === true))
            settings.openComment = nextOpen;
        if (nextFans !== (saved?.fansOnlyComment === true))
            settings.fansOnlyComment = nextFans;
        return settings;
    }
    function sourceUrlRejected() {
        if (sourceUrl.trim().length > 0 && !/^https?:\/\//i.test(sourceUrl.trim())) {
            reject('source-url');
            return true;
        }
        return false;
    }
    async function send(payload, clear) {
        setBusy(true);
        const mine = ++loadTicket.current;
        try {
            const result = Object.keys(payload).length === 0
                ? await api.callAdapter('wx', 'loginStatus', activeAccountId !== undefined ? JSON.stringify({ accountId: activeAccountId }) : '')
                : await api.callAdapter('wx', 'startLogin', JSON.stringify(payload));
            if (mine !== loadTicket.current)
                return;
            accept(result);
            if (clear.account) {
                setAppId('');
                setAppSecret('');
                setReplacingAppId(false);
                setReplacingSecret(false);
            }
            if (clear.mini) {
                setMpAppId('');
                setMpAppSecret('');
                setClearMini(false);
            }
            setConfirmRemove(false);
        }
        finally {
            setBusy(false);
        }
    }
    async function saveAccount(event) {
        event.preventDefault();
        if (busy || activeAccountId === undefined || sourceUrlRejected())
            return;
        const nextAppId = replacingAppId ? appId.trim() : '';
        const nextSecret = replacingSecret ? appSecret.trim() : '';
        if (nextAppId.length > 0 && nextSecret.length === 0) {
            reject('pair');
            return;
        }
        const payload = { op: 'update', accountId: activeAccountId };
        const settings = draftSettings();
        if (Object.keys(settings).length > 0)
            payload.settings = settings;
        const nextLabel = label.trim();
        if (nextLabel.length > 0 && nextLabel !== (activeLabel ?? ''))
            payload.label = nextLabel;
        if (workCount === 0 && nextAppId.length > 0)
            payload.appId = nextAppId;
        if (nextSecret.length > 0)
            payload.appSecret = nextSecret;
        await send(payload, { account: true, mini: false });
    }
    async function saveMini() {
        if (busy)
            return;
        const miniId = mpAppId.trim();
        const miniSecret = mpAppSecret.trim();
        if ((miniId.length > 0) !== (miniSecret.length > 0)) {
            reject('pair');
            return;
        }
        const payload = { op: 'save-mini' };
        if (activeAccountId !== undefined)
            payload.accountId = activeAccountId;
        if (clearMini && miniId.length === 0 && miniSecret.length === 0)
            payload.clearMp = true;
        else if (miniId.length > 0 && miniSecret.length > 0) {
            payload.mpAppId = miniId;
            payload.mpAppSecret = miniSecret;
        }
        await send(payload, { account: false, mini: true });
    }
    async function removeAccount() {
        if (busy || activeAccountId === undefined || workCount !== 0)
            return;
        setBusy(true);
        const mine = ++loadTicket.current;
        try {
            const result = await api.callAdapter('wx', 'startLogin', JSON.stringify({ op: 'remove', accountId: activeAccountId }));
            if (mine !== loadTicket.current)
                return;
            accept(result);
            setConfirmRemove(false);
        }
        finally {
            setBusy(false);
        }
    }
    const hasAccount = activeAccountId !== undefined;
    const rosterEmpty = rosterReady && !hasAccount;
    const showMini = hasAccount || rosterEmpty;
    const bannerReason = saved?.reason;
    const showBanner = bannerReason !== undefined && bannerReason !== 'unconfigured' && bannerReason !== 'whitelist' && (hasAccount || bannerReason === 'pair');
    return (_jsxs("section", { className: "dsh-matrix-studio-page dsh-matrix-studio-config", "data-page": "config", "data-roster": rosterEmpty ? 'empty' : hasAccount ? 'account' : 'loading', "data-probe": saved?.reason ?? 'pending', "data-logged-in": saved?.loggedIn === true ? 'true' : 'false', children: [rosterEmpty ? (_jsxs("div", { className: "dsh-matrix-studio-config-empty", "data-empty": "roster", children: [_jsx("p", { className: "dsh-matrix-studio-lead", children: t('wxConfigEmpty') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('wxConfigEmptyHint') }), _jsx("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "add-account", onClick: onAddAccount, children: t('addAccount') })] })) : hasAccount ? (_jsx("p", { className: "dsh-matrix-studio-lead", children: t('wxConfigLead') })) : null, showBanner && saved !== undefined ? (_jsx("div", { className: "dsh-matrix-studio-banner", "data-tone": probeTone(saved), children: _jsx("p", { "data-probe": bannerReason, children: probeCopy(t, saved) }) })) : null, hasAccount ? (_jsxs("form", { className: "dsh-matrix-studio-fields", onSubmit: event => { void saveAccount(event); }, children: [_jsxs("fieldset", { children: [_jsx("legend", { children: t('accountSection') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('accountIdentityHint') }), _jsxs("label", { children: [_jsx("span", { children: t('accountName') }), _jsx("input", { "aria-label": t('accountName'), value: label, onChange: event => { setLabel(event.target.value); } })] }), _jsxs("div", { className: "dsh-matrix-studio-masks", children: [saved?.appIdMask !== undefined ? _jsx("p", { "data-app-id-mask": saved.appIdMask, children: t('appIdMasked', { mask: saved.appIdMask }) }) : null, saved?.secretMask !== undefined ? _jsx("p", { "data-secret-mask": saved.secretMask, children: t('secretMasked', { mask: saved.secretMask }) }) : null] }), workCount === 0 && !replacingAppId ? (_jsx("div", { className: "dsh-matrix-studio-field-actions", children: _jsx("button", { type: "button", "data-action": "replace-app-id", onClick: () => { setReplacingAppId(true); }, children: t('replaceAppId') }) })) : null, workCount === 0 && replacingAppId ? (_jsxs("label", { children: [_jsx("span", { children: t('appId') }), _jsx("input", { "aria-label": t('appId'), autoComplete: "off", spellCheck: false, placeholder: saved?.appIdMask ?? '', value: appId, onChange: event => { setAppId(event.target.value); } })] })) : null, workCount !== undefined && workCount > 0 ? _jsx("p", { className: "dsh-matrix-studio-hint", "data-app-id": "locked", children: t('appIdLocked') }) : null, replacingSecret ? (_jsxs(_Fragment, { children: [_jsxs("label", { children: [_jsx("span", { children: t('appSecret') }), _jsx("input", { "aria-label": t('appSecret'), type: "password", autoComplete: "off", placeholder: saved?.secretMask ?? '', value: appSecret, onChange: event => { setAppSecret(event.target.value); } })] }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('secretKeep') })] })) : (_jsx("div", { className: "dsh-matrix-studio-field-actions", children: _jsx("button", { type: "button", "data-action": "replace-secret", onClick: () => { setReplacingSecret(true); }, children: t('replaceSecret') }) })), _jsxs("div", { className: "dsh-matrix-studio-field-actions", children: [_jsx("button", { type: "button", "data-action": "remove-account", disabled: workCount !== 0 || busy, onClick: () => { setConfirmRemove(true); }, children: t('removeAccount') }), workCount !== undefined && workCount > 0 ? _jsx("p", { "data-remove": "blocked", children: t('removeAccountBlocked', { count: workCount }) }) : null, confirmRemove && workCount === 0 ? (_jsxs("div", { "data-confirm": "remove-account", children: [_jsx("p", { children: t('removeAccountConfirm') }), _jsx("button", { type: "button", "data-action": "confirm-remove", disabled: busy, onClick: () => { void removeAccount(); }, children: t('removeAccountNow') })] })) : null] })] }), _jsxs("fieldset", { children: [_jsx("legend", { children: t('draftDefaults') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('draftAccountHint') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('draftStop') }), activeAccountId !== undefined && api.verifyStyle !== undefined ? (_jsxs("div", { className: "dsh-matrix-studio-field-actions", children: [_jsx("button", { type: "button", "data-action": "verify-style", disabled: busy, onClick: () => { void verifyStyle(); }, children: t('styleVerify') }), styleNote !== undefined ? _jsx("p", { "data-style-note": "", children: styleNote }) : null] })) : null, _jsxs("label", { children: [_jsx("span", { children: t('authorLabel') }), _jsx("input", { "aria-label": t('authorLabel'), autoComplete: "off", maxLength: 16, value: author, onChange: event => { setAuthor(event.target.value); } })] }), _jsxs("label", { children: [_jsx("span", { children: t('contentSourceUrl') }), _jsx("input", { "aria-label": t('contentSourceUrl'), autoComplete: "off", inputMode: "url", spellCheck: false, placeholder: "https://", value: sourceUrl, onChange: event => { setSourceUrl(event.target.value); } })] }), _jsxs("div", { className: "dsh-matrix-studio-checks", children: [_jsxs("label", { className: "dsh-matrix-studio-check", children: [_jsx("span", { children: t('openComment') }), _jsx("input", { "aria-label": t('openComment'), type: "checkbox", checked: openComment, onChange: event => { setOpenComment(event.target.checked); } })] }), _jsxs("label", { className: "dsh-matrix-studio-check", "data-locked": openComment ? 'false' : 'true', children: [_jsxs("span", { className: "dsh-matrix-studio-check-copy", children: [_jsx("span", { children: t('fansOnlyComment') }), openComment ? null : _jsx("span", { className: "dsh-matrix-studio-hint", children: t('fansOnlyNeedsComment') })] }), _jsx("input", { "aria-label": t('fansOnlyComment'), type: "checkbox", checked: openComment && fansOnly, disabled: !openComment, onChange: event => { setFansOnly(event.target.checked); } })] })] })] }), _jsx("div", { className: "dsh-matrix-studio-form-bar", children: _jsx("button", { type: "submit", className: "dsh-matrix-studio-primary", "data-action": "save-account", disabled: busy, children: t('saveAccount') }) })] })) : null, showMini ? (_jsx("form", { className: "dsh-matrix-studio-fields", onSubmit: event => { event.preventDefault(); void saveMini(); }, children: _jsxs("fieldset", { children: [_jsx("legend", { children: t('miniProgram') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('miniHint') }), saved?.mpAppIdMask !== undefined || saved?.mpSecretMask !== undefined ? (_jsxs("div", { className: "dsh-matrix-studio-masks", children: [saved?.mpAppIdMask !== undefined ? _jsxs("p", { "data-mp-app-id-mask": saved.mpAppIdMask, children: [t('mpAppId'), " ", saved.mpAppIdMask] }) : null, saved?.mpSecretMask !== undefined ? _jsxs("p", { "data-mp-secret-mask": saved.mpSecretMask, children: [t('mpAppSecret'), " ", saved.mpSecretMask] }) : null] })) : null, saved?.mpReason === undefined && saved?.mpSecretMask !== undefined ? _jsx("p", { "data-mp-probe": "ok", children: t('mpSaved') }) : null, saved?.mpReason !== undefined ? _jsx("p", { "data-mp-probe": saved.mpReason, children: probeCopy(t, { ...saved, reason: saved.mpReason }) }) : null, _jsxs("div", { className: "dsh-matrix-studio-field-grid", children: [_jsxs("label", { children: [_jsx("span", { children: t('mpAppId') }), _jsx("input", { "aria-label": t('mpAppId'), autoComplete: "off", spellCheck: false, placeholder: clearMini ? '' : saved?.mpAppIdMask ?? '', value: mpAppId, onChange: event => { setClearMini(false); setMpAppId(event.target.value); } })] }), _jsxs("label", { children: [_jsx("span", { children: t('mpAppSecret') }), _jsx("input", { "aria-label": t('mpAppSecret'), type: "password", autoComplete: "off", placeholder: clearMini ? '' : saved?.mpSecretMask ?? '', value: mpAppSecret, onChange: event => { setClearMini(false); setMpAppSecret(event.target.value); } })] })] }), saved?.mpAppIdMask !== undefined || saved?.mpSecretMask !== undefined ? (_jsxs("div", { className: "dsh-matrix-studio-field-actions", children: [_jsx("button", { type: "button", "data-action": "clear-mini", "aria-pressed": clearMini, onClick: () => {
                                        setClearMini(current => !current);
                                        setMpAppId('');
                                        setMpAppSecret('');
                                    }, children: clearMini ? t('undoClear') : t('clearCredentials') }), clearMini ? _jsx("p", { className: "dsh-matrix-studio-hint", "data-clear": "mini", children: t('clearMiniPending') }) : null] })) : null, _jsx("div", { className: "dsh-matrix-studio-form-bar", children: _jsx("button", { type: "submit", "data-action": "save-mini", disabled: busy, children: t('saveMini') }) })] }) })) : null] }));
}
function probeTone(outcome) {
    if (outcome.reason === 'ok' || (outcome.reason === undefined && outcome.status === 'ready'))
        return 'ok';
    if (outcome.reason === 'unconfigured' || outcome.reason === undefined)
        return 'idle';
    return 'warn';
}
/** One sentence per failure, so the page never shows a raw error code. */
function materialFailureCopy(t, failure) {
    switch (failure) {
        case 'tool-missing': return t('materialFailToolMissing');
        case 'logged-out': return t('materialFailLoggedOut');
        case 'not-connected': return t('materialFailNotConnected');
        case 'not-authorized': return t('materialFailNotAuthorized');
        case 'denied': return t('materialFailDenied');
        case 'unsupported-format': return t('materialFailUnsupportedFormat');
        case 'unsupported-link': return t('materialFailUnsupportedLink');
        case 'drive-required': return t('materialFailDriveRequired');
        case 'too-large': return t('materialFailTooLarge');
        case 'image-too-large': return t('materialFailImageTooLarge');
        case 'image-unsupported': return t('materialFailImageUnsupported');
        case 'office-unavailable': return t('materialFailOfficeUnavailable');
        case 'unreadable': return t('materialFailUnreadable');
        case 'network': return t('materialFailNetwork');
        default: return t('materialFailFailed');
    }
}
function probeCopy(t, outcome) {
    switch (outcome.reason) {
        case 'ok': return t('probeOk');
        case 'credentials': return t('probeCredentials');
        case 'permission': return t('probePermission');
        case 'whitelist': return t('probeWhitelist');
        case 'platform': return t('probePlatform', { detail: outcome.detail ?? '' });
        case 'network': return t('probeNetwork');
        case 'cover': return t('needCover');
        case 'pending': return t('deliverNeedsClean');
        case 'empty': return t('draftEmpty');
        case 'unconfigured': return t('probeUnconfigured');
        case 'source-url': return t('sourceUrlInvalid');
        case 'pair': return t('credentialPair');
        case 'duplicate': return t('duplicateAppId');
        case 'has-works': return t('hasWorks');
        default: return outcome.status === 'ready' ? t('probeOk') : t('draftFailed');
    }
}
function StatusCard({ t, glyph, label, outcome, }) {
    const state = outcome?.status ?? 'pending';
    const detail = outcome === undefined
        ? t('loading')
        : outcome.status === 'unavailable'
            ? t('unavailable')
            : outcome.reason ?? '';
    return (_jsxs("article", { className: "dsh-matrix-studio-stat", "data-state": state, children: [_jsxs("header", { children: [_jsx("span", { className: "dsh-matrix-studio-stat-icon", "aria-hidden": "true", children: _jsx(Glyph, { name: glyph }) }), _jsx("span", { children: label }), outcome?.status === 'unavailable' ? (_jsx("span", { className: "dsh-matrix-studio-badge", children: t('unavailableShort') })) : null] }), _jsx("p", { children: detail })] }));
}
function CreatePage({ t, api, channel, selected, controls, login, publishNotice, publishFailure, onAccept, onOpenConfig, onDeliver, onWriteDraft, accountLabel, onSaveBrief, onReplace, onAdoptVersion, onRestoreVersion, versions, versionsLoading, versionsError, onLoadVersions, onAddMaterial, onRemoveMaterial, onLoadMaterials, materials, materialError, addingMaterial, onReadVersion, onCopyWork, onRebuildSession, }) {
    const editing = selected !== undefined && controls.editingId === selected.id;
    const draft = controls.draftTitle.trim();
    const title = selected === undefined
        ? ''
        : editing
            ? (draft.length > 0 ? draft : t('untitled'))
            : (selected.title.length > 0 ? selected.title : t('untitled'));
    if (selected === undefined) {
        return (_jsx("section", { className: "dsh-matrix-studio-page", "data-page": "create", children: _jsxs("div", { className: "dsh-matrix-studio-empty", children: [_jsx("span", { className: "dsh-matrix-studio-empty-mark", "aria-hidden": "true", children: _jsx(Glyph, { name: "create", size: 20 }) }), _jsx("p", { className: "dsh-matrix-studio-muted", children: t('noSelection') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('createLead') })] }) }));
    }
    const work = selected;
    const [briefError, setBriefError] = useState(undefined);
    const [savingBrief, setSavingBrief] = useState(false);
    const [briefOpen, setBriefOpen] = useState(false);
    /** Bumped when the topic card hands its brief to the assistant. */
    const [startSignal, setStartSignal] = useState(0);
    const [readingVersion, setReadingVersion] = useState(undefined);
    const [comparingVersion, setComparingVersion] = useState(undefined);
    /** Blocks of the version being read, loaded once when it is chosen. */
    const [versionBlocks, setVersionBlocks] = useState(undefined);
    // A different work starts on its own current body, not the last work's
    // read-only version or its diff.
    const [versionWork, setVersionWork] = useState(work.id);
    const [stylePreview, setStylePreview] = useState(undefined);
    useEffect(() => {
        const accountId = work.channel === 'wx' ? work.accountId : undefined;
        if (accountId === undefined || api.styleCertificate === undefined) {
            setStylePreview(undefined);
            return;
        }
        let cancel = false;
        void api.styleCertificate(accountId).then(certificate => {
            if (!cancel)
                setStylePreview(themeForCertificate(DEFAULT_ARTICLE_THEME, certificate));
        }, () => { if (!cancel)
            setStylePreview(undefined); });
        return () => { cancel = true; };
    }, [api, work.channel, work.accountId]);
    if (work.id !== versionWork) {
        setVersionWork(work.id);
        setReadingVersion(undefined);
        setComparingVersion(undefined);
        setVersionBlocks(undefined);
        setStartSignal(0);
    }
    // The card collapses once there is a body; without one it stays open so the
    // topic is the first thing on screen for a new work.
    const bodyKinds = new Set(['paragraph', 'heading', 'quote', 'list', 'image']);
    const hasBody = work.channel === 'wx'
        ? work.blocks.some(block => bodyKinds.has(block.kind) && block.text.trim().length > 0)
        : work.blocks.some(block => block.kind === 'paragraph' && block.text.trim().length > 0);
    const briefCollapsed = hasBody && !briefOpen;
    const currentVersion = versions[0]?.n;
    // Load once per work. `onLoadVersions` is a fresh closure on every render, so
    // depending on it would re-run forever; the ref keeps the latest one without
    // re-triggering.
    const loadVersionsRef = useRef(onLoadVersions);
    loadVersionsRef.current = onLoadVersions;
    useEffect(() => {
        loadVersionsRef.current(work.id);
    }, [work.id]);
    // Materials are read once when the work opens; adding or removing one
    // refreshes the set without re-reading on every render.
    const sourceKey = (work.sources ?? []).map(item => item.id).join(',');
    const loadMaterialsRef = useRef(onLoadMaterials);
    loadMaterialsRef.current = onLoadMaterials;
    useEffect(() => {
        loadMaterialsRef.current(work.id);
    }, [work.id, sourceKey]);
    async function saveBrief(input) {
        setSavingBrief(true);
        setBriefError(undefined);
        try {
            await onSaveBrief(work.id, input);
        }
        catch {
            setBriefError(t('briefSaveFailed'));
        }
        finally {
            setSavingBrief(false);
        }
    }
    /**
     * “Start writing”: store the topic card, then hand the brief to the assistant
     * as the first turn. A failed save keeps the card open so nothing is lost.
     */
    async function startWriting(input) {
        setSavingBrief(true);
        setBriefError(undefined);
        try {
            await onSaveBrief(work.id, input);
        }
        catch {
            setBriefError(t('briefSaveFailed'));
            return;
        }
        finally {
            setSavingBrief(false);
        }
        setBriefOpen(false);
        setStartSignal(n => n + 1);
    }
    /**
     * Reading an old version loads its blocks once and shows them read-only. The
     * comparison is computed here, not by the host, because both sides are bodies
     * the page already has in hand.
     */
    async function chooseVersion(n) {
        if (n === currentVersion) {
            setReadingVersion(undefined);
            setVersionBlocks(undefined);
            setComparingVersion(undefined);
            return;
        }
        const stored = await onReadVersion(work.id, n);
        if (stored === undefined)
            return;
        setReadingVersion(n);
        setVersionBlocks(stored.blocks);
    }
    const comparing = comparingVersion !== undefined && versionBlocks !== undefined && comparingVersion === readingVersion;
    const diff = comparing
        ? diffBlocks(versionBlocks, work.blocks)
        : undefined;
    // What this turn actually sends, not the size of every snapshot on disk.
    const sendingChars = estimatePromptChars(materials);
    const sendingKey = materials.map(item => `${item.id}:${item.text.length}`).join('|');
    const wxDraft = channel === 'wx' && work.channel === 'wx' && login !== undefined && login.status !== 'unavailable'
        ? {
            available: login.loggedIn === true,
            ...(publishNotice !== undefined ? { notice: publishNotice } : {}),
            ...(login.draftSourceUrl !== undefined && login.draftSourceUrl.length > 0 ? { defaultSourceUrl: login.draftSourceUrl } : {}),
            onOpenConfig,
            ...(currentVersion !== undefined ? { version: currentVersion } : {}),
            ...(login.draftAuthor !== undefined ? { author: login.draftAuthor } : {}),
            ...(login.openComment !== undefined ? { openComment: login.openComment } : {}),
            ...(login.fansOnlyComment !== undefined ? { fansOnlyComment: login.fansOnlyComment } : {}),
            onWrite: (cover, sourceUrl, confirmedVersion, settings) => {
                void onWriteDraft(cover, sourceUrl, confirmedVersion, settings);
            },
            ...(stylePreview !== undefined && stylePreview.verified === false ? { styleUnverified: true } : {}),
            onRecheck: () => {
                void api.callAdapter('wx', 'deliver', JSON.stringify({ workId: work.id, recheck: true })).then(outcome => {
                    if (outcome.work !== undefined)
                        onReplace(outcome.work);
                }, () => undefined);
            },
        }
        : undefined;
    const publish = work.channel === 'xhs' && login !== undefined && login.status !== 'unavailable'
        ? {
            ...(login.nickname !== undefined ? { account: login.nickname } : {}),
            ...(publishNotice !== undefined ? { notice: publishNotice } : {}),
            ...(publishFailure === 'captcha' || publishFailure === 'logged-out' || publishFailure === 'not-installed'
                ? { blocked: publishFailure }
                : login.loggedIn === false
                    ? { blocked: 'logged-out' }
                    : {}),
            onFill: () => { void onDeliver('fill'); },
            onSubmit: () => { void onDeliver('submit'); },
            onOpenConfig,
        }
        : undefined;
    const step = work.status === '已交付'
        ? 4
        : work.status === '待确认' || work.status === '待复核'
            ? 2
            : hasBody ? 1 : 0;
    const stepLabels = [t('stepBrief'), t('stepDraft'), t('stepPolish'), t('stepDeliver')];
    return (_jsxs("section", { className: "dsh-matrix-studio-page dsh-matrix-studio-create", "data-page": "create", "data-channel": work.channel, children: [_jsxs("header", { className: "dsh-matrix-studio-create-head", children: [_jsxs("div", { className: "dsh-matrix-studio-create-id", children: [_jsx("span", { className: "dsh-matrix-studio-channel-badge", "data-channel": work.channel, "aria-hidden": "true", children: _jsx(Glyph, { name: CHANNEL_GLYPH[work.channel], size: 15 }) }), _jsxs("div", { className: "dsh-matrix-studio-create-who", children: [_jsx("span", { className: "dsh-matrix-studio-create-title", "data-work-title": "", children: title }), _jsxs("span", { className: "dsh-matrix-studio-create-meta", children: [_jsxs("span", { className: "dsh-matrix-studio-create-kicker", children: [t(CHANNEL_LABEL[work.channel]), accountLabel !== undefined ? _jsxs("span", { className: "dsh-matrix-studio-create-account", children: [" \u00B7 ", accountLabel] }) : null] }), _jsx("span", { className: "dsh-matrix-studio-status", "data-status": work.status, children: t(STATUS_LABEL[work.status]) })] })] })] }), _jsx("ol", { className: "dsh-matrix-studio-steps", "aria-label": t('stepsLabel'), children: stepLabels.map((label, index) => (_jsxs("li", { className: "dsh-matrix-studio-step", "data-step": index, "data-state": index < step ? 'done' : index === step ? 'now' : 'next', children: [_jsx("span", { className: "dsh-matrix-studio-step-dot", "aria-hidden": "true", children: index < step ? _jsx(Glyph, { name: "check", size: 10 }) : index + 1 }), _jsx("span", { className: "dsh-matrix-studio-step-label", children: label })] }, label))) })] }), editing ? (_jsxs("form", { className: "dsh-matrix-studio-rename", "data-editing": work.id, onSubmit: event => {
                    event.preventDefault();
                    controls.onSaveTitle();
                }, children: [_jsx("input", { "aria-label": t('workTitle'), placeholder: t('untitled'), maxLength: WORK_TITLE_MAX, value: controls.draftTitle, autoFocus: true, onChange: event => { controls.onDraftTitle(event.target.value); }, onKeyDown: event => {
                            if (event.key === 'Escape') {
                                event.preventDefault();
                                controls.onCancelEdit();
                            }
                        } }), _jsxs("span", { className: "dsh-matrix-studio-rename-actions", children: [_jsx("button", { type: "submit", className: "dsh-matrix-studio-primary", "data-action": "save-title", children: t('saveEdit') }), _jsx("button", { type: "button", "data-action": "cancel-edit", onClick: controls.onCancelEdit, children: t('cancelEdit') })] })] })) : null, _jsx(CreationCanvas, { t: t, work: work, title: title, actions: _jsx(WorkActions, { t: t, work: work, controls: controls }), brief: work.channel === 'wx' ? (_jsx(BriefCard, { t: t, brief: work.brief, collapsed: briefCollapsed, saving: savingBrief, error: briefError, onSave: input => { void saveBrief(input); }, onStart: input => { void startWriting(input); }, onExpand: () => { setBriefOpen(true); }, ...(work.sources !== undefined ? { sources: work.sources } : {}), onAddMaterial: request => { void onAddMaterial(work.id, request); }, onRemoveMaterial: materialId => { void onRemoveMaterial(work.id, materialId); }, estimateChars: estimatePromptChars(materials) || (work.sources ?? []).reduce((sum, item) => sum + item.chars, 0), addingMaterial: addingMaterial, ...(materialError !== undefined ? { materialError } : {}) })) : undefined, startSignal: startSignal, startInstruction: t('startInstruction'), completeTurn: api.completeTurn, onAccept: patch => onAccept(work.id, patch), ...(publish !== undefined ? { publish } : {}), ...(wxDraft !== undefined ? { wxDraft } : {}), ...(api.mirror !== undefined ? { mirror: api.mirror } : {}), versions: versions, versionsLoading: versionsLoading, ...(versionsError !== undefined ? { versionsError } : {}), ...(currentVersion !== undefined ? { currentVersion } : {}), ...(readingVersion !== undefined ? { readingVersion } : {}), ...(comparingVersion !== undefined ? { comparingVersion } : {}), onReadVersion: n => { void chooseVersion(n); }, onRestoreVersion: n => { void onRestoreVersion(work.id, n); }, onCompareVersion: n => { setComparingVersion(n); }, onAdopt: markdown => { void onAdoptVersion(work.id, markdown); }, onRebuildSession: () => { void onRebuildSession(work.id); }, ...(readingVersion !== undefined && versionBlocks !== undefined ? { reading: versionBlocks } : {}), ...(diff !== undefined ? { diff } : {}), materialChars: sendingChars, materialKey: sendingKey, ...(stylePreview === undefined ? {} : { previewTheme: stylePreview.theme, linksKept: stylePreview.linksKept }), buildPrompt: instruction => turnPrompt({ brief: work.brief, materials, instruction }) }), work.status === '已交付' ? (_jsxs("div", { className: "dsh-matrix-studio-copy", children: [_jsx("p", { className: "dsh-matrix-studio-hint", children: t('deliveredHint') }), _jsx("button", { type: "button", "data-action": "copy-as-new", onClick: () => { void onCopyWork(work.id); }, children: t('copyAsNew') })] })) : null] }));
}
function Alert({ children }) {
    return (_jsxs("p", { role: "alert", className: "dsh-matrix-studio-alert", children: [_jsx(Glyph, { name: "alert", size: 14 }), _jsx("span", { children: children })] }));
}
function useWidth(ref, override) {
    const [width, setWidth] = useState(override ?? 0);
    useEffect(() => {
        if (override !== undefined) {
            setWidth(override);
            return undefined;
        }
        const element = ref.current;
        if (element === null)
            return undefined;
        const apply = () => {
            const next = element.getBoundingClientRect().width;
            if (next > 0)
                setWidth(next);
        };
        apply();
        if (typeof ResizeObserver === 'undefined')
            return undefined;
        const observer = new ResizeObserver(() => { apply(); });
        observer.observe(element);
        return () => { observer.disconnect(); };
    }, [override, ref]);
    return width;
}
//# sourceMappingURL=Studio.js.map