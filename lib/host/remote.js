var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import { WorkStoreError, assertSessionId, createWorkId, newWork, withAccount, withArticleContent, withBlocks, withBrief, withDerivedFrom, withSession, withSources, withStatus, withTietu, withWxType } from '../shared/work.js';
import { extractPlainTextFromHtml, sanitizeWechatHtml, workToWechatHtml } from '../shared/article.js';
import { defaultTietuSpec, extractHashtags, sanitizeTietuPlainText } from '../shared/tietu.js';
import { generateArticleDigest } from '../shared/wx-cover.js';
import { generateArticleCoverPng, importTietuLocalImage, readWxAssetDataUrl, renderWorkTietuCards, saveWxCoverAsset } from './tietu-render.js';
import { clearPendingWxQuotes, installWxContext, setPendingWxQuotes } from './wx-context.js';
import { normalizeWxQuotes } from '../shared/wx-quote.js';
import { getWxSkillState, setWxSkillEnabled as persistWxSkillEnabled } from './wx-skill.js';
import { convertWxWorkOnDisk, registerWxTools } from './wx-tool.js';
import { markdownToBlocks } from '../shared/markdown-blocks.js';
import { MaterialService, defaultHas, defaultPut, defaultRun, defaultTencentGet, defaultTencentPost } from './materials/service.js';
import { listMaterials, removeMaterials, storeMaterial } from './materials/store.js';
import { recognizeLink } from './materials/registry.js';
import { detectTools } from './tool-status.js';
import { hasMcpServer, readToolState, readWpsMcpToken, writeToolState } from './tool-files.js';
import { readOfficeEngine, writeOfficeEngine } from './office-engine.js';
import { classifyWpsAuth } from './materials/office-wps.js';
import { WpsAuthSession } from './materials/wps-auth.js';
import { isOfficeEngine, isTencentRegion } from '../shared/office.js';
import { ensureSecretStore, readTencentParserSecret, writeTencentParserSecret } from './secrets.js';
import { appendVersion, listVersions, readVersion, removeVersions } from './versions.js';
import { migrateWxAccounts } from './wx-migrate.js';
import { dispatchAdapter, invokeAdapter } from './adapters.js';
import { wxAdapterFor } from './wx.js';
import { publishXhs } from './xhs-publish.js';
import { materialsDirectory, profileDirectory, versionsDirectory, worksDirectory } from './profile.js';
import { readStyleCertificate, writeStyleCertificate } from './style-certificates.js';
import { runStyleProbe } from './style-probe.js';
import { createFetchHttp } from '../modules/media/channels/wx/http.js';
import { accountDirectoryFor } from './wx-directory.js';
import { registerPatchTool, tryOpenSession } from './session.js';
import { fetchHtmlDocument } from './doc-fetch.js';
import { readWork, saveWork, WorkStore } from './store.js';
import { DocTransfer } from './doc-transfer.js';
import { turnFromPayload, unavailableTurn } from './turn.js';
import { installDocContext } from './doc-context.js';
/**
 * Adapt the host MCP manager to the one call the material service makes.
 * The manager package is not a dependency here, so its shape is probed
 * structurally; a manager that cannot call a tool yields undefined and the
 * caller reports the provider as not connected.
 */
function mcpCaller(manager) {
    if (manager === null || typeof manager !== 'object')
        return undefined;
    const candidate = manager;
    const call = typeof candidate.callTool === 'function'
        ? candidate.callTool.bind(manager)
        : typeof candidate.call === 'function'
            ? candidate.call.bind(manager)
            : undefined;
    if (call === undefined)
        return undefined;
    return async (server, tool, args) => call({
        server,
        serverName: server,
        tool,
        toolName: tool,
        arguments: args,
        args,
    });
}
/**
 * Fetch a page and keep its words. The host may not compose a web fetch; this
 * fallback reads the response and drops markup, which is enough for a link the
 * user pasted as reference material.
 */
async function fetchPage(url) {
    let response;
    try {
        response = await fetch(url, { headers: { accept: 'text/html,text/plain;q=0.9' } });
    }
    catch {
        return { failure: 'network' };
    }
    if (response.status >= 400)
        return { failure: 'network' };
    let html;
    try {
        html = await response.text();
    }
    catch {
        return { failure: 'network' };
    }
    const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim();
    return {
        markdown: htmlToText(html),
        ...(title !== undefined && title.length > 0 ? { title } : {}),
    };
}
/** Tag removal for a page kept as reference text. Not a full HTML parser. */
function htmlToText(html) {
    return html
        .replaceAll(/<(script|style)[\s\S]*?<\/\1>/gi, '')
        .replaceAll(/<\/(p|div|li|h[1-6]|tr|section|article)>/gi, '\n\n')
        .replaceAll(/<br\s*\/?>/gi, '\n')
        .replaceAll(/<[^>]+>/g, '')
        .replaceAll('&nbsp;', ' ')
        .replaceAll('&amp;', '&')
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll(/[ \t]+\n/g, '\n')
        .replaceAll(/\n{3,}/g, '\n\n')
        .trim();
}
function configuredProfile(config) {
    if (config === null || typeof config !== 'object')
        return undefined;
    const dir = config.profileDir;
    return typeof dir === 'string' && dir.length > 0 ? dir : undefined;
}
function decodePayload(payload) {
    try {
        return JSON.parse(payload);
    }
    catch {
        return payload;
    }
}
function asChannel(value) {
    if (value === 'xhs' || value === 'wx' || value === 'doc')
        return value;
    throw new WorkStoreError('invalid channel');
}
/**
 * A session id the work may store, or undefined for the empty string the
 * gateway sends when the Client could not mint one. A malformed id is treated
 * as absent rather than failing the whole write.
 */
function usableSessionId(value) {
    const trimmed = typeof value === 'string' ? value.trim() : '';
    if (trimmed.length === 0)
        return undefined;
    try {
        return assertSessionId(trimmed);
    }
    catch {
        return undefined;
    }
}
let StudioRemote = (() => {
    let _classSuper = TypertRemoteService;
    let _instanceExtraInitializers = [];
    let _rebindDocSession_decorators;
    let _getDocAsset_decorators;
    let _listDocFormats_decorators;
    let _createDocWork_decorators;
    let _fetchDocHtml_decorators;
    let _importDocWork_decorators;
    let _importMarkdownWork_decorators;
    let _uploadDocFileChunk_decorators;
    let _importDocxWork_decorators;
    let _importPptxWork_decorators;
    let _renderPptxPreview_decorators;
    let _renderDocxPdf_decorators;
    let _readDoc_decorators;
    let _saveDocBlocks_decorators;
    let _saveDocStructure_decorators;
    let _prepareDocTurn_decorators;
    let _cancelDocTurn_decorators;
    let _uploadDocChunk_decorators;
    let _importDocImage_decorators;
    let _getDocThumbnail_decorators;
    let _prepareDocImages_decorators;
    let _takeDocImage_decorators;
    let _applyDocPatch_decorators;
    let _adoptDoc_decorators;
    let _writeDocBodies_decorators;
    let _listDocVersions_decorators;
    let _getDocVersion_decorators;
    let _restoreDocVersion_decorators;
    let _exportDoc_decorators;
    let _listWorks_decorators;
    let _createWork_decorators;
    let _ensureSession_decorators;
    let _addEvidence_decorators;
    let _saveBrief_decorators;
    let _adoptVersion_decorators;
    let _listVersions_decorators;
    let _addMaterial_decorators;
    let _removeMaterial_decorators;
    let _listMaterials_decorators;
    let _resolveLink_decorators;
    let _toolStatus_decorators;
    let _styleCertificate_decorators;
    let _verifyStyle_decorators;
    let _officeSettings_decorators;
    let _setOfficeEngine_decorators;
    let _saveTencentParser_decorators;
    let _beginWpsAuth_decorators;
    let _wpsAuthState_decorators;
    let _restoreVersion_decorators;
    let _renameWork_decorators;
    let _deleteWork_decorators;
    let _copyWork_decorators;
    let _getVersion_decorators;
    let _cachedToolStatus_decorators;
    let _acceptPatch_decorators;
    let _completeTurn_decorators;
    let _interpretTurn_decorators;
    let _callAdapter_decorators;
    let _createWxWork_decorators;
    let _saveWxArticle_decorators;
    let _saveWxCover_decorators;
    let _generateWxCover_decorators;
    let _saveWxTietu_decorators;
    let _renderTietuCards_decorators;
    let _importTietuImage_decorators;
    let _readWxAsset_decorators;
    let _convertWxWork_decorators;
    let _readWxWork_decorators;
    let _wxSkillState_decorators;
    let _setWxSkillEnabled_decorators;
    let _prepareWxQuotes_decorators;
    let _clearWxQuotes_decorators;
    return class StudioRemote extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _rebindDocSession_decorators = [Remote];
            _getDocAsset_decorators = [Remote];
            _listDocFormats_decorators = [Remote];
            _createDocWork_decorators = [Remote];
            _fetchDocHtml_decorators = [Remote];
            _importDocWork_decorators = [Remote];
            _importMarkdownWork_decorators = [Remote];
            _uploadDocFileChunk_decorators = [Remote];
            _importDocxWork_decorators = [Remote];
            _importPptxWork_decorators = [Remote];
            _renderPptxPreview_decorators = [Remote];
            _renderDocxPdf_decorators = [Remote];
            _readDoc_decorators = [Remote];
            _saveDocBlocks_decorators = [Remote];
            _saveDocStructure_decorators = [Remote];
            _prepareDocTurn_decorators = [Remote];
            _cancelDocTurn_decorators = [Remote];
            _uploadDocChunk_decorators = [Remote];
            _importDocImage_decorators = [Remote];
            _getDocThumbnail_decorators = [Remote];
            _prepareDocImages_decorators = [Remote];
            _takeDocImage_decorators = [Remote];
            _applyDocPatch_decorators = [Remote];
            _adoptDoc_decorators = [Remote];
            _writeDocBodies_decorators = [Remote];
            _listDocVersions_decorators = [Remote];
            _getDocVersion_decorators = [Remote];
            _restoreDocVersion_decorators = [Remote];
            _exportDoc_decorators = [Remote];
            _listWorks_decorators = [Remote];
            _createWork_decorators = [Remote];
            _ensureSession_decorators = [Remote];
            _addEvidence_decorators = [Remote];
            _saveBrief_decorators = [Remote];
            _adoptVersion_decorators = [Remote];
            _listVersions_decorators = [Remote];
            _addMaterial_decorators = [Remote];
            _removeMaterial_decorators = [Remote];
            _listMaterials_decorators = [Remote];
            _resolveLink_decorators = [Remote];
            _toolStatus_decorators = [Remote];
            _styleCertificate_decorators = [Remote];
            _verifyStyle_decorators = [Remote];
            _officeSettings_decorators = [Remote];
            _setOfficeEngine_decorators = [Remote];
            _saveTencentParser_decorators = [Remote];
            _beginWpsAuth_decorators = [Remote];
            _wpsAuthState_decorators = [Remote];
            _restoreVersion_decorators = [Remote];
            _renameWork_decorators = [Remote];
            _deleteWork_decorators = [Remote];
            _copyWork_decorators = [Remote];
            _getVersion_decorators = [Remote];
            _cachedToolStatus_decorators = [Remote];
            _acceptPatch_decorators = [Remote];
            _completeTurn_decorators = [Remote];
            _interpretTurn_decorators = [Remote];
            _callAdapter_decorators = [Remote];
            _createWxWork_decorators = [Remote];
            _saveWxArticle_decorators = [Remote];
            _saveWxCover_decorators = [Remote];
            _generateWxCover_decorators = [Remote];
            _saveWxTietu_decorators = [Remote];
            _renderTietuCards_decorators = [Remote];
            _importTietuImage_decorators = [Remote];
            _readWxAsset_decorators = [Remote];
            _convertWxWork_decorators = [Remote];
            _readWxWork_decorators = [Remote];
            _wxSkillState_decorators = [Remote];
            _setWxSkillEnabled_decorators = [Remote];
            _prepareWxQuotes_decorators = [Remote];
            _clearWxQuotes_decorators = [Remote];
            __esDecorate(this, null, _rebindDocSession_decorators, { kind: "method", name: "rebindDocSession", static: false, private: false, access: { has: obj => "rebindDocSession" in obj, get: obj => obj.rebindDocSession }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _getDocAsset_decorators, { kind: "method", name: "getDocAsset", static: false, private: false, access: { has: obj => "getDocAsset" in obj, get: obj => obj.getDocAsset }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _listDocFormats_decorators, { kind: "method", name: "listDocFormats", static: false, private: false, access: { has: obj => "listDocFormats" in obj, get: obj => obj.listDocFormats }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _createDocWork_decorators, { kind: "method", name: "createDocWork", static: false, private: false, access: { has: obj => "createDocWork" in obj, get: obj => obj.createDocWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _fetchDocHtml_decorators, { kind: "method", name: "fetchDocHtml", static: false, private: false, access: { has: obj => "fetchDocHtml" in obj, get: obj => obj.fetchDocHtml }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _importDocWork_decorators, { kind: "method", name: "importDocWork", static: false, private: false, access: { has: obj => "importDocWork" in obj, get: obj => obj.importDocWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _importMarkdownWork_decorators, { kind: "method", name: "importMarkdownWork", static: false, private: false, access: { has: obj => "importMarkdownWork" in obj, get: obj => obj.importMarkdownWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _uploadDocFileChunk_decorators, { kind: "method", name: "uploadDocFileChunk", static: false, private: false, access: { has: obj => "uploadDocFileChunk" in obj, get: obj => obj.uploadDocFileChunk }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _importDocxWork_decorators, { kind: "method", name: "importDocxWork", static: false, private: false, access: { has: obj => "importDocxWork" in obj, get: obj => obj.importDocxWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _importPptxWork_decorators, { kind: "method", name: "importPptxWork", static: false, private: false, access: { has: obj => "importPptxWork" in obj, get: obj => obj.importPptxWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _renderPptxPreview_decorators, { kind: "method", name: "renderPptxPreview", static: false, private: false, access: { has: obj => "renderPptxPreview" in obj, get: obj => obj.renderPptxPreview }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _renderDocxPdf_decorators, { kind: "method", name: "renderDocxPdf", static: false, private: false, access: { has: obj => "renderDocxPdf" in obj, get: obj => obj.renderDocxPdf }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _readDoc_decorators, { kind: "method", name: "readDoc", static: false, private: false, access: { has: obj => "readDoc" in obj, get: obj => obj.readDoc }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _saveDocBlocks_decorators, { kind: "method", name: "saveDocBlocks", static: false, private: false, access: { has: obj => "saveDocBlocks" in obj, get: obj => obj.saveDocBlocks }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _saveDocStructure_decorators, { kind: "method", name: "saveDocStructure", static: false, private: false, access: { has: obj => "saveDocStructure" in obj, get: obj => obj.saveDocStructure }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _prepareDocTurn_decorators, { kind: "method", name: "prepareDocTurn", static: false, private: false, access: { has: obj => "prepareDocTurn" in obj, get: obj => obj.prepareDocTurn }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _cancelDocTurn_decorators, { kind: "method", name: "cancelDocTurn", static: false, private: false, access: { has: obj => "cancelDocTurn" in obj, get: obj => obj.cancelDocTurn }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _uploadDocChunk_decorators, { kind: "method", name: "uploadDocChunk", static: false, private: false, access: { has: obj => "uploadDocChunk" in obj, get: obj => obj.uploadDocChunk }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _importDocImage_decorators, { kind: "method", name: "importDocImage", static: false, private: false, access: { has: obj => "importDocImage" in obj, get: obj => obj.importDocImage }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _getDocThumbnail_decorators, { kind: "method", name: "getDocThumbnail", static: false, private: false, access: { has: obj => "getDocThumbnail" in obj, get: obj => obj.getDocThumbnail }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _prepareDocImages_decorators, { kind: "method", name: "prepareDocImages", static: false, private: false, access: { has: obj => "prepareDocImages" in obj, get: obj => obj.prepareDocImages }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _takeDocImage_decorators, { kind: "method", name: "takeDocImage", static: false, private: false, access: { has: obj => "takeDocImage" in obj, get: obj => obj.takeDocImage }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _applyDocPatch_decorators, { kind: "method", name: "applyDocPatch", static: false, private: false, access: { has: obj => "applyDocPatch" in obj, get: obj => obj.applyDocPatch }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _adoptDoc_decorators, { kind: "method", name: "adoptDoc", static: false, private: false, access: { has: obj => "adoptDoc" in obj, get: obj => obj.adoptDoc }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _writeDocBodies_decorators, { kind: "method", name: "writeDocBodies", static: false, private: false, access: { has: obj => "writeDocBodies" in obj, get: obj => obj.writeDocBodies }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _listDocVersions_decorators, { kind: "method", name: "listDocVersions", static: false, private: false, access: { has: obj => "listDocVersions" in obj, get: obj => obj.listDocVersions }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _getDocVersion_decorators, { kind: "method", name: "getDocVersion", static: false, private: false, access: { has: obj => "getDocVersion" in obj, get: obj => obj.getDocVersion }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _restoreDocVersion_decorators, { kind: "method", name: "restoreDocVersion", static: false, private: false, access: { has: obj => "restoreDocVersion" in obj, get: obj => obj.restoreDocVersion }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _exportDoc_decorators, { kind: "method", name: "exportDoc", static: false, private: false, access: { has: obj => "exportDoc" in obj, get: obj => obj.exportDoc }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _listWorks_decorators, { kind: "method", name: "listWorks", static: false, private: false, access: { has: obj => "listWorks" in obj, get: obj => obj.listWorks }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _createWork_decorators, { kind: "method", name: "createWork", static: false, private: false, access: { has: obj => "createWork" in obj, get: obj => obj.createWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _ensureSession_decorators, { kind: "method", name: "ensureSession", static: false, private: false, access: { has: obj => "ensureSession" in obj, get: obj => obj.ensureSession }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _addEvidence_decorators, { kind: "method", name: "addEvidence", static: false, private: false, access: { has: obj => "addEvidence" in obj, get: obj => obj.addEvidence }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _saveBrief_decorators, { kind: "method", name: "saveBrief", static: false, private: false, access: { has: obj => "saveBrief" in obj, get: obj => obj.saveBrief }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _adoptVersion_decorators, { kind: "method", name: "adoptVersion", static: false, private: false, access: { has: obj => "adoptVersion" in obj, get: obj => obj.adoptVersion }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _listVersions_decorators, { kind: "method", name: "listVersions", static: false, private: false, access: { has: obj => "listVersions" in obj, get: obj => obj.listVersions }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _addMaterial_decorators, { kind: "method", name: "addMaterial", static: false, private: false, access: { has: obj => "addMaterial" in obj, get: obj => obj.addMaterial }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _removeMaterial_decorators, { kind: "method", name: "removeMaterial", static: false, private: false, access: { has: obj => "removeMaterial" in obj, get: obj => obj.removeMaterial }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _listMaterials_decorators, { kind: "method", name: "listMaterials", static: false, private: false, access: { has: obj => "listMaterials" in obj, get: obj => obj.listMaterials }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _resolveLink_decorators, { kind: "method", name: "resolveLink", static: false, private: false, access: { has: obj => "resolveLink" in obj, get: obj => obj.resolveLink }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _toolStatus_decorators, { kind: "method", name: "toolStatus", static: false, private: false, access: { has: obj => "toolStatus" in obj, get: obj => obj.toolStatus }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _styleCertificate_decorators, { kind: "method", name: "styleCertificate", static: false, private: false, access: { has: obj => "styleCertificate" in obj, get: obj => obj.styleCertificate }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _verifyStyle_decorators, { kind: "method", name: "verifyStyle", static: false, private: false, access: { has: obj => "verifyStyle" in obj, get: obj => obj.verifyStyle }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _officeSettings_decorators, { kind: "method", name: "officeSettings", static: false, private: false, access: { has: obj => "officeSettings" in obj, get: obj => obj.officeSettings }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _setOfficeEngine_decorators, { kind: "method", name: "setOfficeEngine", static: false, private: false, access: { has: obj => "setOfficeEngine" in obj, get: obj => obj.setOfficeEngine }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _saveTencentParser_decorators, { kind: "method", name: "saveTencentParser", static: false, private: false, access: { has: obj => "saveTencentParser" in obj, get: obj => obj.saveTencentParser }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _beginWpsAuth_decorators, { kind: "method", name: "beginWpsAuth", static: false, private: false, access: { has: obj => "beginWpsAuth" in obj, get: obj => obj.beginWpsAuth }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _wpsAuthState_decorators, { kind: "method", name: "wpsAuthState", static: false, private: false, access: { has: obj => "wpsAuthState" in obj, get: obj => obj.wpsAuthState }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _restoreVersion_decorators, { kind: "method", name: "restoreVersion", static: false, private: false, access: { has: obj => "restoreVersion" in obj, get: obj => obj.restoreVersion }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _renameWork_decorators, { kind: "method", name: "renameWork", static: false, private: false, access: { has: obj => "renameWork" in obj, get: obj => obj.renameWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _deleteWork_decorators, { kind: "method", name: "deleteWork", static: false, private: false, access: { has: obj => "deleteWork" in obj, get: obj => obj.deleteWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _copyWork_decorators, { kind: "method", name: "copyWork", static: false, private: false, access: { has: obj => "copyWork" in obj, get: obj => obj.copyWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _getVersion_decorators, { kind: "method", name: "getVersion", static: false, private: false, access: { has: obj => "getVersion" in obj, get: obj => obj.getVersion }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _cachedToolStatus_decorators, { kind: "method", name: "cachedToolStatus", static: false, private: false, access: { has: obj => "cachedToolStatus" in obj, get: obj => obj.cachedToolStatus }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _acceptPatch_decorators, { kind: "method", name: "acceptPatch", static: false, private: false, access: { has: obj => "acceptPatch" in obj, get: obj => obj.acceptPatch }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _completeTurn_decorators, { kind: "method", name: "completeTurn", static: false, private: false, access: { has: obj => "completeTurn" in obj, get: obj => obj.completeTurn }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _interpretTurn_decorators, { kind: "method", name: "interpretTurn", static: false, private: false, access: { has: obj => "interpretTurn" in obj, get: obj => obj.interpretTurn }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _callAdapter_decorators, { kind: "method", name: "callAdapter", static: false, private: false, access: { has: obj => "callAdapter" in obj, get: obj => obj.callAdapter }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _createWxWork_decorators, { kind: "method", name: "createWxWork", static: false, private: false, access: { has: obj => "createWxWork" in obj, get: obj => obj.createWxWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _saveWxArticle_decorators, { kind: "method", name: "saveWxArticle", static: false, private: false, access: { has: obj => "saveWxArticle" in obj, get: obj => obj.saveWxArticle }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _saveWxCover_decorators, { kind: "method", name: "saveWxCover", static: false, private: false, access: { has: obj => "saveWxCover" in obj, get: obj => obj.saveWxCover }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _generateWxCover_decorators, { kind: "method", name: "generateWxCover", static: false, private: false, access: { has: obj => "generateWxCover" in obj, get: obj => obj.generateWxCover }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _saveWxTietu_decorators, { kind: "method", name: "saveWxTietu", static: false, private: false, access: { has: obj => "saveWxTietu" in obj, get: obj => obj.saveWxTietu }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _renderTietuCards_decorators, { kind: "method", name: "renderTietuCards", static: false, private: false, access: { has: obj => "renderTietuCards" in obj, get: obj => obj.renderTietuCards }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _importTietuImage_decorators, { kind: "method", name: "importTietuImage", static: false, private: false, access: { has: obj => "importTietuImage" in obj, get: obj => obj.importTietuImage }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _readWxAsset_decorators, { kind: "method", name: "readWxAsset", static: false, private: false, access: { has: obj => "readWxAsset" in obj, get: obj => obj.readWxAsset }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _convertWxWork_decorators, { kind: "method", name: "convertWxWork", static: false, private: false, access: { has: obj => "convertWxWork" in obj, get: obj => obj.convertWxWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _readWxWork_decorators, { kind: "method", name: "readWxWork", static: false, private: false, access: { has: obj => "readWxWork" in obj, get: obj => obj.readWxWork }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _wxSkillState_decorators, { kind: "method", name: "wxSkillState", static: false, private: false, access: { has: obj => "wxSkillState" in obj, get: obj => obj.wxSkillState }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _setWxSkillEnabled_decorators, { kind: "method", name: "setWxSkillEnabled", static: false, private: false, access: { has: obj => "setWxSkillEnabled" in obj, get: obj => obj.setWxSkillEnabled }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _prepareWxQuotes_decorators, { kind: "method", name: "prepareWxQuotes", static: false, private: false, access: { has: obj => "prepareWxQuotes" in obj, get: obj => obj.prepareWxQuotes }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _clearWxQuotes_decorators, { kind: "method", name: "clearWxQuotes", static: false, private: false, access: { has: obj => "clearWxQuotes" in obj, get: obj => obj.clearWxQuotes }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        transfers = (__runInitializers(this, _instanceExtraInitializers), new DocTransfer());
        store;
        profileDir;
        /** Where whole-article version snapshots live. Empty when there is no profile. */
        versionsRoot;
        /** True when 提出块编辑 was installed on a host tool registry. */
        patchToolRegistered;
        /** True when agent/pre-step is hooked to inject document context silently. */
        hasDocContext;
        /** True when agent/pre-step is hooked to inject WeChat context & staged quotes silently. */
        hasWxContext;
        /** The Kingsoft browser login currently in progress, if the page started one. */
        wpsAuth = new WpsAuthSession();
        pptxPreviewCache = new Map();
        docxPdfCache = new Map();
        constructor(ctx, config) {
            super(ctx, 'studio');
            this.profileDir = configuredProfile(config) ?? profileDirectory(ctx);
            this.store = new WorkStore(this.profileDir === undefined ? undefined : worksDirectory(this.profileDir));
            this.versionsRoot = this.profileDir === undefined ? '' : versionsDirectory(this.profileDir);
            this.patchToolRegistered = registerPatchTool(ctx, this.store.docs);
            registerWxTools(ctx, this.store, this.versionsRoot);
            if (!this.patchToolRegistered) {
                ctx.inject(['tools'], (toolsCtx) => {
                    if (!this.patchToolRegistered)
                        this.patchToolRegistered = registerPatchTool(toolsCtx, this.store.docs);
                    registerWxTools(toolsCtx, this.store, this.versionsRoot);
                });
            }
            // Every turn of a document's conversation carries that document, so the
            // model writes into it instead of answering beside it. A host without agent
            // events keeps the canvas's own context path.
            this.hasDocContext = installDocContext(ctx, this.store.docs) !== undefined;
            this.hasWxContext = installWxContext(ctx, this.store, this.profileDir) !== undefined;
            if (this.profileDir !== undefined) {
                void ensureSecretStore(this.profileDir).catch(() => undefined);
            }
        }
        async rebindDocSession(workId, oldId, newId) {
            const updated = await this.store.docs.updateWork(workId, work => {
                if ((work.sessionId ?? '') !== oldId || !newId || oldId === newId)
                    throw new WorkStoreError('stale');
                return withSession(work, newId);
            });
            this.transfers.cancel(workId);
            return updated;
        }
        async getDocAsset(workId, assetId) {
            return this.store.docs.getDocAsset(workId, assetId);
        }
        async listDocFormats() {
            return this.store.docs.listDocFormats();
        }
        async createDocWork(opId, format, title, sessionId) {
            return this.store.docs.createDocWork(opId, format, title, usableSessionId(sessionId));
        }
        /** Download an HTML page. The shell imports the returned markup as a new work. */
        async fetchDocHtml(url) {
            return fetchHtmlDocument(url);
        }
        /** Save HTML the shell already holds — a local file, or a page just fetched — as a new document. */
        async importDocWork(opId, title, html, sessionId) {
            return this.store.docs.importDocWork(opId, title, html, usableSessionId(sessionId));
        }
        /** Save Markdown text the shell already holds — a local `.md` file — as a new Markdown document. */
        async importMarkdownWork(opId, title, markdown, sessionId) {
            return this.store.docs.importMarkdownWork(opId, title, markdown, usableSessionId(sessionId));
        }
        /** Upload a base64 chunk of a local `.docx`/`.doc` file before calling `importDocxWork`. */
        async uploadDocFileChunk(handle, chunk) {
            return this.transfers.uploadFile(handle, chunk);
        }
        /** Import an uploaded `.docx` (or `.doc` upgraded via `ctx.officeKit`) as a new Word document work. */
        async importDocxWork(opId, title, uploadHandle, ext, sessionId) {
            const rawBytes = this.transfers.takeFile(uploadHandle);
            const lowerExt = typeof ext === 'string' ? ext.trim().toLowerCase() : '.docx';
            if (lowerExt === '.doc') {
                const officeKit = this.ctx.get('officeKit', false);
                if (!officeKit || typeof officeKit.convertTo !== 'function') {
                    throw new WorkStoreError('doc-requires-officekit');
                }
                const { readFile } = await import('node:fs/promises');
                const version = `import-${opId}-${rawBytes.length}`;
                const converted = await officeKit.convertTo({
                    extension: 'doc',
                    format: 'docx',
                    source: {
                        key: `matrix-studio:import:${opId}`,
                        version,
                        bytes: rawBytes.length,
                        read: async (_signal, maxBytes) => {
                            if (rawBytes.length > maxBytes)
                                throw new Error('input-too-large');
                            return { bytes: rawBytes, version };
                        },
                    },
                    output: { owner: 'matrix-studio-import', name: 'upgraded.docx' },
                });
                const upgraded = new Uint8Array(await readFile(converted.path));
                return await this.store.docs.importDocxWork(opId, title, upgraded, usableSessionId(sessionId));
            }
            return this.store.docs.importDocxWork(opId, title, rawBytes, usableSessionId(sessionId));
        }
        /** Import an uploaded `.pptx` (or `.ppt` upgraded via `ctx.officeKit`) as a new PowerPoint work. */
        async importPptxWork(opId, title, uploadHandle, ext, sessionId) {
            const rawBytes = this.transfers.takeFile(uploadHandle);
            const lowerExt = typeof ext === 'string' ? ext.trim().toLowerCase() : '.pptx';
            if (lowerExt === '.ppt') {
                const officeKit = this.ctx.get('officeKit', false);
                if (!officeKit || typeof officeKit.convertTo !== 'function') {
                    throw new WorkStoreError('ppt-requires-officekit');
                }
                const { readFile } = await import('node:fs/promises');
                const version = `import-${opId}-${rawBytes.length}`;
                const converted = await officeKit.convertTo({
                    extension: 'ppt',
                    format: 'pptx',
                    source: {
                        key: `matrix-studio:import:${opId}`,
                        version,
                        bytes: rawBytes.length,
                        read: async (_signal, maxBytes) => {
                            if (rawBytes.length > maxBytes)
                                throw new Error('input-too-large');
                            return { bytes: rawBytes, version };
                        },
                    },
                    output: { owner: 'matrix-studio-import', name: 'upgraded.pptx' },
                });
                const upgraded = new Uint8Array(await readFile(converted.path));
                return await this.store.docs.importPptxWork(opId, title, upgraded, usableSessionId(sessionId));
            }
            return this.store.docs.importPptxWork(opId, title, rawBytes, usableSessionId(sessionId));
        }
        /** Optional per-slide PNG (preferred) or PDF fallback preview for a PowerPoint work via host `ctx.officeKit`. */
        async renderPptxPreview(workId, revision) {
            const cacheKey = `${workId}:${revision}`;
            const cached = this.pptxPreviewCache.get(cacheKey);
            if (cached) {
                this.pptxPreviewCache.delete(cacheKey);
                this.pptxPreviewCache.set(cacheKey, cached);
                return cached;
            }
            const officeKit = this.ctx.get('officeKit', false);
            if (!officeKit || (typeof officeKit.renderImages !== 'function' && typeof officeKit.convert !== 'function' && typeof officeKit.convertTo !== 'function')) {
                return { available: false };
            }
            const { bytes } = await this.store.docs.readPptxBytes(workId, revision);
            const version = `rev-${revision}-${bytes.length}`;
            const source = {
                key: `matrix-studio:pptx:${workId}`,
                version,
                bytes: bytes.length,
                read: async (_signal, maxBytes) => {
                    if (bytes.length > maxBytes)
                        throw new Error('input-too-large');
                    return { bytes, version };
                },
            };
            const remember = (result) => {
                if (result.available) {
                    this.pptxPreviewCache.delete(cacheKey);
                    this.pptxPreviewCache.set(cacheKey, result);
                    while (this.pptxPreviewCache.size > 8) {
                        const oldest = this.pptxPreviewCache.keys().next().value;
                        if (oldest !== undefined)
                            this.pptxPreviewCache.delete(oldest);
                    }
                }
                return result;
            };
            try {
                if (typeof officeKit.renderImages === 'function') {
                    const res = await officeKit.renderImages({
                        extension: 'pptx',
                        source,
                        dpi: 144,
                        maxImages: 60,
                        maxPixels: 8_000_000,
                        maxDimension: 3000,
                        maxBytes: 40 * 1024 * 1024,
                    });
                    if (res.images.length > 0) {
                        return remember({
                            available: true,
                            mode: 'images',
                            pageCount: res.pageCount,
                            slides: res.images.map((img, i) => ({
                                page: img.page ?? i + 1,
                                pngBase64: Buffer.from(img.png).toString('base64'),
                                width: img.width,
                                height: img.height,
                            })),
                            ...(res.missingFonts?.length ? { missingFonts: res.missingFonts } : {}),
                        });
                    }
                }
                if (typeof officeKit.convert === 'function') {
                    const res = await officeKit.convert({ extension: 'pptx', priority: 'foreground', source });
                    if (res.pdf instanceof Uint8Array && res.pdf.length > 0) {
                        return remember({
                            available: true,
                            mode: 'pdf',
                            pdfBase64: Buffer.from(res.pdf).toString('base64'),
                            ...(res.missingFonts?.length ? { missingFonts: res.missingFonts } : {}),
                        });
                    }
                }
                if (typeof officeKit.convertTo === 'function') {
                    const { readFile } = await import('node:fs/promises');
                    const out = await officeKit.convertTo({
                        extension: 'pptx',
                        format: 'pdf',
                        source,
                        output: { owner: `matrix-studio:${workId}`, name: `v${revision}.pdf` },
                    });
                    const pdf = await readFile(out.path);
                    return remember({ available: true, mode: 'pdf', pdfBase64: Buffer.from(pdf).toString('base64') });
                }
                return { available: false };
            }
            catch {
                return { available: false };
            }
        }
        /** Optional paginated PDF preview for a Word work via host `ctx.officeKit`. */
        async renderDocxPdf(workId, revision) {
            const cacheKey = `${workId}:${revision}`;
            const cached = this.docxPdfCache.get(cacheKey);
            if (cached) {
                this.docxPdfCache.delete(cacheKey);
                this.docxPdfCache.set(cacheKey, cached);
                return cached;
            }
            const officeKit = this.ctx.get('officeKit', false);
            if (!officeKit || (typeof officeKit.convert !== 'function' && typeof officeKit.convertTo !== 'function')) {
                return { available: false };
            }
            const { bytes } = await this.store.docs.readDocxBytes(workId, revision);
            const version = `rev-${revision}-${bytes.length}`;
            const source = {
                key: `matrix-studio:docx:${workId}`,
                version,
                bytes: bytes.length,
                read: async (_signal, maxBytes) => {
                    if (bytes.length > maxBytes)
                        throw new Error('input-too-large');
                    return { bytes, version };
                },
            };
            const remember = (result) => {
                if (result.available) {
                    this.docxPdfCache.delete(cacheKey);
                    this.docxPdfCache.set(cacheKey, result);
                    while (this.docxPdfCache.size > 8) {
                        const oldest = this.docxPdfCache.keys().next().value;
                        if (oldest !== undefined)
                            this.docxPdfCache.delete(oldest);
                    }
                }
                return result;
            };
            try {
                if (typeof officeKit.convert === 'function') {
                    const res = await officeKit.convert({ extension: 'docx', priority: 'foreground', source });
                    if (res.pdf instanceof Uint8Array && res.pdf.length > 0) {
                        return remember({
                            available: true,
                            pdfBase64: Buffer.from(res.pdf).toString('base64'),
                            ...(res.missingFonts?.length ? { missingFonts: res.missingFonts } : {}),
                        });
                    }
                }
                if (typeof officeKit.convertTo === 'function') {
                    const { readFile } = await import('node:fs/promises');
                    const out = await officeKit.convertTo({
                        extension: 'docx',
                        format: 'pdf',
                        source,
                        output: { owner: `matrix-studio:${workId}`, name: `v${revision}.pdf` },
                    });
                    const pdf = await readFile(out.path);
                    return remember({ available: true, pdfBase64: Buffer.from(pdf).toString('base64') });
                }
                return { available: false };
            }
            catch {
                return { available: false };
            }
        }
        async readDoc(workId, knownRevision) {
            return knownRevision > 0
                ? this.store.docs.readDoc(workId, knownRevision)
                : this.store.docs.readDoc(workId);
        }
        async saveDocBlocks(workId, edit) {
            return this.store.docs.saveDocBlocks(workId, edit);
        }
        async saveDocStructure(workId, opId, epoch, baseDocRevision, blocks) {
            return this.store.docs.saveDocStructure(workId, opId, epoch, baseDocRevision, blocks);
        }
        async prepareDocTurn(turn) {
            const result = await this.store.docs.prepareDocTurn(turn);
            return this.hasDocContext ? { ...result, hostInjected: true } : result;
        }
        async cancelDocTurn(workId, requestId) {
            if (requestId)
                this.transfers.cancel(workId, requestId);
            return this.store.docs.cancelDocTurn(workId, requestId);
        }
        async uploadDocChunk(workId, handle, chunk) {
            if (!handle)
                await this.store.docs.readDoc(workId);
            return this.transfers.upload(workId, handle, chunk);
        }
        async importDocImage(workId, uploadHandle) {
            return this.store.docs.importDocImage(workId, this.transfers.take(workId, uploadHandle));
        }
        async getDocThumbnail(workId, assetId) {
            return this.store.docs.getDocThumbnail(workId, assetId);
        }
        async prepareDocImages(workId, requestId) {
            return this.transfers.publish(workId, requestId, await this.store.docs.prepareDocImages(workId, requestId));
        }
        async takeDocImage(workId, requestId, handle) {
            if (!requestId)
                throw new WorkStoreError('invalid');
            await this.store.docs.checkDocTurn(workId, requestId);
            return this.transfers.take(workId, handle, requestId);
        }
        async applyDocPatch(workId, opId, requestId, proposal) {
            return this.store.docs.applyDocPatch(workId, opId, requestId, proposal);
        }
        async adoptDoc(workId, opId, requestId, proposal) {
            return this.store.docs.adoptDoc(workId, opId, requestId, proposal);
        }
        /**
         * Write one assistant answer into the body.
         *
         * The document column sends blocks it already sanitized — either parsed from
         * the proposal's HTML or converted from the answer's Markdown — together with
         * the revision it wrote them against. Nothing is written when the document
         * moved on in the meantime, so a chat answer never overwrites typing it did
         * not see.
         */
        async writeDocBodies(workId, opId, expectedRevision, bodies, replace) {
            const input = Array.isArray(bodies) ? bodies : [];
            if (input.length === 0)
                return { status: 'invalid', ids: [] };
            return this.store.docs.writeAnswer(workId, opId, expectedRevision, input, replace === true);
        }
        async listDocVersions(workId, cursor) {
            return this.store.docs.listDocVersions(workId, cursor);
        }
        async getDocVersion(workId, n) {
            return this.store.docs.getDocVersion(workId, n);
        }
        async restoreDocVersion(workId, n, baseDocRevision, opId) {
            return this.store.docs.restoreDocVersion(workId, n, baseDocRevision, opId);
        }
        async exportDoc(workId, revision) {
            return this.store.docs.exportDoc(workId, revision);
        }
        async listWorks() {
            const roster = await this.prepareAccounts();
            const listed = await this.store.list();
            if (roster === undefined || !roster.worksMigrated)
                return listed;
            const known = new Set(roster.accounts.map(account => account.id));
            const works = [];
            const errors = [...listed.errors];
            for (const work of listed.works) {
                if (work.channel === 'wx' && (work.accountId === undefined || !known.has(work.accountId))) {
                    errors.push({ id: work.id, message: 'invalid account' });
                    continue;
                }
                works.push(work);
            }
            return { works, errors };
        }
        async createWork(channel, accountId, sessionId) {
            if (channel === 'doc')
                throw new WorkStoreError('invalid channel');
            // The typert gateway parses the source signature, so these parameters cannot
            // carry defaults. The client sends '' when no account or session is chosen.
            const id = typeof accountId === 'string' ? accountId.trim() : '';
            const account = id.length > 0 ? id : undefined;
            if (channel === 'wx' && this.profileDir !== undefined) {
                const roster = await this.prepareAccounts();
                const known = roster?.accounts.some(item => item.id === account) === true;
                if (account !== undefined && !known)
                    throw new WorkStoreError('invalid account');
                if (account === undefined && roster !== undefined && roster.worksMigrated && roster.accounts.length > 0) {
                    throw new WorkStoreError('invalid account');
                }
            }
            const given = usableSessionId(sessionId);
            const work = await this.store.create(asChannel(channel), channel === 'wx' ? account : undefined, given);
            if (given !== undefined)
                return work;
            // Hosts that still mint a blank session from the store get one; a session
            // the Client already created arrives above. Neither failing leaves the
            // saved work behind — the page binds a conversation when one is in hand.
            const minted = tryOpenSession(this.ctx);
            if (minted === undefined)
                return work;
            return this.store.attachSession(work.id, minted).catch(() => work);
        }
        /** Migrate a version 1 official-account pair before the roster is read. */
        async prepareAccounts() {
            if (this.profileDir === undefined)
                return undefined;
            return migrateWxAccounts(this.profileDir, this.store.worksDir);
        }
        /**
         * Bind a session onto a work that was saved before binding existed.
         * The Client names the conversation it minted; older hosts still mint one
         * from the store. A work that already has an id is returned unchanged, so a
         * restart does not mint a replacement log.
         */
        async ensureSession(workId, sessionId) {
            if (this.store.worksDir === undefined)
                throw new WorkStoreError('no-profile');
            const current = await readWork(this.store.worksDir, workId);
            if (current.sessionId !== undefined)
                return current;
            const given = usableSessionId(sessionId) ?? tryOpenSession(this.ctx);
            if (given === undefined)
                throw new WorkStoreError('no-session');
            return this.store.attachSession(workId, given);
        }
        async addEvidence(workId, evidence) {
            return this.store.addEvidence(workId, evidence);
        }
        /**
         * Store the topic card's content. Only the topic is required; omitted fields
         * are dropped. Blocks, status, and account ownership stay as stored.
         */
        async saveBrief(workId, brief) {
            return this.store.saveBrief(workId, brief);
        }
        /**
         * Adopt one assistant answer as the work's body.
         *
         * The Markdown is split into blocks and stored, and the same blocks are
         * appended as a version so the previous body can be restored. The status
         * moves from 创作中 to 待确认; a delivered work is not rewritten.
         */
        async adoptVersion(workId, markdown, label) {
            const dir = this.store.worksDir;
            if (dir === undefined)
                throw new WorkStoreError('no-profile');
            const current = await readWork(dir, workId);
            if (current.channel === 'doc')
                throw new WorkStoreError('invalid channel');
            if (current.status === '已交付')
                throw new WorkStoreError('work already delivered');
            // Same gateway rule as createWork: the signature cannot carry a default,
            // so an empty label arrives as ''.
            const chosen = typeof label === 'string' ? label.trim() : '';
            const text = chosen.length > 0 ? label : markdown;
            if (text.trim().length === 0)
                throw new WorkStoreError('empty version');
            // The existing title block is already the one the user accepted, so the
            // split keeps it instead of promoting the answer's first line.
            const keptTitle = current.blocks.filter(block => block.kind === 'title');
            const split = markdownToBlocks(markdown, { idPrefix: `v${Date.now().toString(36)}-`, keepTitle: keptTitle.length > 0 });
            if (split.length === 0)
                throw new WorkStoreError('empty version');
            const next = current.status === '创作中' ? withStatus(current, '待确认') : current;
            const body = withBlocks(next, [...keptTitle.map(block => ({ ...block })), ...split]);
            const saved = await saveWork(dir, body);
            const receiptVersion = saved.receipt?.version;
            const version = await appendVersion(this.versionsRoot, {
                workId: saved.id,
                title: saved.blocks.find(block => block.kind === 'title')?.text ?? saved.title,
                blocks: split,
                origin: 'turn',
                // A version a delivered work points at must survive this prune, so it is
                // handed to appendVersion rather than pinned afterwards (by then it is gone).
                ...(receiptVersion === undefined ? {} : { keep: receiptVersion }),
            });
            return {
                work: saved,
                version: { n: version.n, createdAt: version.createdAt, origin: version.origin, title: version.title, chars: version.blocks.reduce((sum, block) => sum + [...block.text].length, 0) },
            };
        }
        /** Every stored version of one work, newest first. */
        async listVersions(workId) {
            return listVersions(this.versionsRoot, workId);
        }
        /**
         * Fetch one material, store its snapshot, and attach the reference.
         * A failure writes nothing, so the work never points at a missing snapshot.
         */
        async addMaterial(workId, request) {
            return this.materials().add(workId, request);
        }
        /** Drop one source reference and its snapshot. Blocks stay as stored. */
        async removeMaterial(workId, materialId) {
            return this.materials().remove(workId, materialId);
        }
        /**
         * The snapshot bodies of one work, in the order the work lists them.
         * Read at send time so the page never holds material text longer than needed.
         */
        async listMaterials(workId) {
            if (this.profileDir === undefined)
                throw new WorkStoreError('no-profile');
            const work = await readWork(this.worksDir(), workId);
            const stored = await listMaterials(materialsDirectory(this.profileDir), workId);
            const byId = new Map(stored.map(item => [item.id, item]));
            return (work.sources ?? [])
                .map(ref => byId.get(ref.id))
                .filter((item) => item !== undefined);
        }
        worksDir() {
            const dir = this.store.worksDir;
            if (dir === undefined)
                throw new WorkStoreError('no-profile');
            return dir;
        }
        /** Name the provider a link would use, without fetching it. */
        resolveLink(url) {
            const recognized = recognizeLink(url);
            if (recognized === undefined)
                return { unsupported: true };
            if (recognized.provider === 'web' || recognized.provider === 'wechat')
                return { unsupported: true };
            return { provider: recognized.provider };
        }
        /**
         * Detect the material tools and cache the answer. A cached report is drawn
         * first on the next visit, then refreshed in the background.
         */
        async toolStatus() {
            // Each service is looked up at call time: a profile may load the Office kit
            // or the MCP manager after this plugin, and a missing one is not an error.
            const officeKit = this.ctx.get('officeKit', false);
            const mcpManager = this.ctx.get('mcpManager', false);
            const wpsToken = this.profileDir === undefined ? undefined : await readWpsMcpToken(this.profileDir);
            const profileDir = this.profileDir;
            const report = await detectTools({
                hasOffice: async () => officeKit !== undefined,
                has: command => defaultHas(command),
                wpsMcpConfigured: async () => wpsToken !== undefined,
                tencentConnected: async () => hasMcpServer(mcpManager, 'tencent-docs'),
                officeEngine: async () => profileDir === undefined ? 'host' : readOfficeEngine(profileDir),
                tencentConfigured: async () => {
                    if (profileDir === undefined)
                        return false;
                    return await readTencentParserSecret(profileDir) !== undefined;
                },
                // The CLI keeps its own session. A present binary that is signed out is
                // needs-auth, which is the state the login button is for.
                wpsAuth: async () => {
                    const probe = await defaultRun('kdocs-cli', ['auth', 'status'], 4_000);
                    return classifyWpsAuth(probe.stdout, probe.stderr, probe.code);
                },
                feishuSignedIn: async () => {
                    const probe = await defaultRun('lark-cli', ['auth', 'status'], 4_000);
                    if (probe.code !== 0)
                        return false;
                    const text = `${probe.stdout}\n${probe.stderr}`;
                    return !/not logged in|unauthor|expired|no token/i.test(text);
                },
                now: () => new Date().toISOString(),
            });
            if (this.profileDir !== undefined) {
                // Await so a reader right after this call sees the same report. A failed
                // write only loses the cache, never the answer.
                await writeToolState(this.profileDir, report).catch(() => undefined);
            }
            return report;
        }
        /** The last style probe for one account, or nothing when it has never been run. */
        async styleCertificate(accountId) {
            if (this.profileDir === undefined)
                return undefined;
            return readStyleCertificate(this.profileDir, accountId);
        }
        /**
         * Write the style fixture into this account's draft box and remember what survived.
         * Saving credentials does not call this. The fixture draft is not deleted.
         */
        async verifyStyle(accountId) {
            if (this.profileDir === undefined)
                throw new WorkStoreError('no-profile');
            const credentials = await accountDirectoryFor(this.profileDir, this.store.worksDir).read(accountId);
            if (credentials === undefined)
                return { ok: false, reason: 'unconfigured' };
            const result = await runStyleProbe(createFetchHttp(), credentials, accountId);
            if (result.certificate !== undefined)
                await writeStyleCertificate(this.profileDir, result.certificate);
            return result;
        }
        /** The engine choice and whether a Tencent secret exists. The secret itself stays in the file. */
        async officeSettings() {
            return this.readOfficeSettings();
        }
        /** Remember which local Office parser this profile uses. */
        async setOfficeEngine(engine) {
            if (this.profileDir === undefined)
                throw new WorkStoreError('no-profile');
            if (!isOfficeEngine(engine))
                throw new WorkStoreError('invalid office engine');
            await writeOfficeEngine(this.profileDir, engine);
            return this.readOfficeSettings();
        }
        /**
         * Store the Tencent parser secret beside the other profile secrets.
         * The answer reports that it was saved, not the key.
         */
        async saveTencentParser(input) {
            if (this.profileDir === undefined)
                throw new WorkStoreError('no-profile');
            const secretId = input.secretId.trim();
            const secretKey = input.secretKey.trim();
            if (secretId.length === 0 || secretKey.length === 0 || /\s/.test(secretId) || /\s/.test(secretKey)) {
                throw new WorkStoreError('invalid tencent secret');
            }
            if (!isTencentRegion(input.region))
                throw new WorkStoreError('invalid tencent region');
            await writeTencentParserSecret(this.profileDir, { secretId, secretKey, region: input.region });
            return this.readOfficeSettings();
        }
        /** Start the Kingsoft browser login and return whatever code is already printed. */
        beginWpsAuth(action) {
            if (action !== 'bind' && action !== 'login')
                throw new WorkStoreError('invalid auth action');
            return this.wpsAuth.start(action);
        }
        /** The login the page is showing, including a code that arrived after it opened. */
        wpsAuthState() {
            return this.wpsAuth.current();
        }
        async readOfficeSettings() {
            if (this.profileDir === undefined)
                return { engine: 'host', tencentConfigured: false };
            const engine = await readOfficeEngine(this.profileDir);
            const secret = await readTencentParserSecret(this.profileDir);
            return {
                engine,
                tencentConfigured: secret !== undefined,
                ...(secret === undefined ? {} : { region: secret.region }),
            };
        }
        /** The material service for this profile. Built once per remote. */
        materialService;
        materials() {
            if (this.materialService !== undefined)
                return this.materialService;
            if (this.profileDir === undefined)
                throw new WorkStoreError('no-profile');
            const profileDir = this.profileDir;
            const officeKit = this.ctx.get('officeKit', false);
            const mcp = mcpCaller(this.ctx.get('mcpManager', false));
            this.materialService = new MaterialService({
                worksDir: this.store.worksDir,
                materialsRoot: materialsDirectory(profileDir),
                ...(officeKit === undefined ? {} : { officeKit }),
                ...(mcp === undefined ? {} : { mcpCall: mcp }),
                officeEngine: () => readOfficeEngine(profileDir),
                tencentSecret: () => readTencentParserSecret(profileDir),
                tencentHttp: { post: defaultTencentPost, get: defaultTencentGet },
                wpsPut: defaultPut,
                // The host may not compose a web fetch; this fallback reads the response
                // and drops markup, enough for a link pasted as reference material.
                fetchWeb: (url) => fetchPage(url),
                run: defaultRun,
                has: defaultHas,
            });
            // The WPS MCP pair is read once per remote; a token changed later needs a
            // new host or a reopened profile, and the Sources page reports it as such.
            void readWpsMcpToken(profileDir).then(pair => {
                if (pair !== undefined)
                    this.materialService?.useWpsMcp(pair);
            }).catch(() => undefined);
            return this.materialService;
        }
        /**
         * Restore one stored version. This appends a new version rather than
         * rewriting history, so the version a user came from stays selectable.
         */
        async restoreVersion(workId, n) {
            const dir = this.store.worksDir;
            if (dir === undefined)
                throw new WorkStoreError('no-profile');
            const stored = await readVersion(this.versionsRoot, workId, n);
            if (stored === undefined)
                throw new WorkStoreError('missing version');
            const current = await readWork(dir, workId);
            if (current.channel === 'doc')
                throw new WorkStoreError('invalid channel');
            const htmlBlock = stored.blocks.find(b => b.id === 'wx-html-snapshot');
            if (current.channel === 'wx' && (htmlBlock !== undefined || current.articleHtml !== undefined)) {
                const restoredTitle = (stored.title || current.title).slice(0, 80);
                const restoredHtml = htmlBlock !== undefined
                    ? htmlBlock.text
                    : workToWechatHtml({ ...current, articleHtml: undefined, blocks: stored.blocks }, current.articleThemeId);
                const digestBlock = stored.blocks.find(b => b.id === 'wx-digest-snapshot');
                const restoredDigest = digestBlock?.text.trim()
                    || generateArticleDigest(restoredTitle, restoredHtml);
                const next = withArticleContent(current, {
                    title: restoredTitle,
                    articleHtml: restoredHtml,
                    articleDigest: restoredDigest,
                });
                const saved = await saveWork(dir, next);
                const receiptVersion = saved.receipt?.version;
                const snapshotBlocks = [
                    { id: 'wx-html-snapshot', kind: 'paragraph', revision: 1, text: restoredHtml },
                    ...(restoredDigest.length > 0 ? [{ id: 'wx-digest-snapshot', kind: 'digest', revision: 1, text: restoredDigest }] : []),
                ];
                const version = await appendVersion(this.versionsRoot, {
                    workId: saved.id,
                    title: saved.title,
                    blocks: snapshotBlocks,
                    origin: 'restore',
                    ...(receiptVersion === undefined ? {} : { keep: receiptVersion }),
                });
                return {
                    work: saved,
                    version: {
                        n: version.n,
                        createdAt: version.createdAt,
                        origin: version.origin,
                        title: version.title,
                        chars: [...extractPlainTextFromHtml(restoredHtml)].length,
                    },
                };
            }
            if (current.status === '已交付')
                throw new WorkStoreError('work already delivered');
            const saved = await saveWork(dir, withBlocks(current, stored.blocks));
            const receiptVersion = saved.receipt?.version;
            const version = await appendVersion(this.versionsRoot, {
                workId: saved.id,
                title: stored.title,
                blocks: stored.blocks,
                origin: 'restore',
                ...(receiptVersion === undefined ? {} : { keep: receiptVersion }),
            });
            return {
                work: saved,
                version: { n: version.n, createdAt: version.createdAt, origin: version.origin, title: version.title, chars: version.blocks.reduce((sum, block) => sum + [...block.text].length, 0) },
            };
        }
        async renameWork(workId, title) {
            return this.store.rename(workId, title);
        }
        async deleteWork(workId) {
            await this.store.remove(workId);
            this.transfers.cancel(workId);
            // Snapshots and versions are keyed by work id and are useless without it.
            // A failure here is logged and does not undo the delete.
            if (this.profileDir !== undefined) {
                const profileDir = this.profileDir;
                await Promise.all([
                    removeMaterials(materialsDirectory(profileDir), workId).catch(() => undefined),
                    removeVersions(versionsDirectory(profileDir), workId).catch(() => undefined),
                ]);
            }
            return workId;
        }
        /**
         * Copy a work into a new one so a delivered article can be revised without
         * touching its receipt. Blocks and material references come along; the
         * status returns to 创作中 and no session or receipt is carried over.
         */
        async copyWork(workId, sessionId) {
            const dir = this.store.worksDir;
            if (dir === undefined)
                throw new WorkStoreError('no-profile');
            const current = await readWork(dir, workId);
            if (current.channel === 'doc')
                return this.store.docs.copyDocWork(workId, usableSessionId(sessionId));
            const copy = newWork(current.channel, createWorkId(), current.title);
            const withBody = withBlocks(copy, current.blocks);
            const withSourcesCopy = current.sources === undefined ? withBody : withSources(withBody, current.sources);
            const withBriefCopy = current.brief === undefined ? withSourcesCopy : withBrief(withSourcesCopy, current.brief);
            const withAccountCopy = current.accountId === undefined ? withBriefCopy : withAccount(withBriefCopy, current.accountId);
            // Materials live under the source work's directory; give the copy its own
            // snapshots so deleting either work leaves the other intact.
            if (current.sources !== undefined && this.profileDir !== undefined) {
                await this.duplicateSnapshots(current.id, copy.id);
            }
            // Same rule as createWork: a conversation the Client minted, an older
            // host's mint, or none — the copy is saved either way.
            const given = usableSessionId(sessionId) ?? tryOpenSession(this.ctx);
            return saveWork(dir, given === undefined ? withAccountCopy : withSession(withAccountCopy, given));
        }
        /** Copy every snapshot body of one work into another work's directory. */
        async duplicateSnapshots(fromId, toId) {
            if (this.profileDir === undefined)
                return;
            const root = materialsDirectory(this.profileDir);
            const stored = await listMaterials(root, fromId).catch(() => []);
            for (const snapshot of stored) {
                await storeMaterial(root, {
                    id: snapshot.id,
                    workId: toId,
                    kind: snapshot.kind,
                    provider: snapshot.provider,
                    title: snapshot.title,
                    origin: snapshot.origin,
                    markdown: snapshot.markdown,
                    ...(snapshot.truncated ? { truncated: true } : {}),
                    now: snapshot.capturedAt,
                }).catch(() => undefined);
            }
        }
        /**
         * One stored version, read-only. The canvas shows it without touching the
         * body; restoring it is a separate call.
         */
        async getVersion(workId, n) {
            const stored = await readVersion(this.versionsRoot, workId, n);
            if (stored === undefined)
                throw new WorkStoreError('missing version');
            return {
                n: stored.n,
                createdAt: stored.createdAt,
                origin: stored.origin,
                title: stored.title,
                blocks: stored.blocks,
            };
        }
        /** The cached tool report, so the Sources page paints before it rechecks. */
        async cachedToolStatus() {
            if (this.profileDir === undefined)
                return undefined;
            return readToolState(this.profileDir).catch(() => undefined);
        }
        async acceptPatch(workId, patch) {
            return this.store.accept(workId, patch);
        }
        /**
         * The host can open an empty session log, but this package has no path that
         * submits a turn on a work's own session. The draft is left untouched.
         */
        async completeTurn(workId, text, selection) {
            void workId;
            void text;
            void selection;
            return unavailableTurn();
        }
        /**
         * Parse a patch payload that was already produced.
         * This is the path used when no tool registry was present. It does not submit a turn.
         */
        async interpretTurn(payload) {
            return turnFromPayload(decodePayload(payload));
        }
        async callAdapter(channel, method, input) {
            if (channel === 'xhs' && method === 'deliver')
                return publishXhs(this.store, input);
            if (channel === 'wx')
                return invokeAdapter(wxAdapterFor(this.profileDir, this.store), method, input);
            return dispatchAdapter(channel, method, input);
        }
        /** Create a new WeChat Article or Tietu work (works even before AppID/AppSecret are configured). */
        async createWxWork(wxType, title, accountId, sessionId, optionsJson) {
            const dir = this.worksDir();
            const kind = wxType === 'tietu' ? 'tietu' : 'article';
            const opts = decodePayload(optionsJson);
            const rec = opts !== null && typeof opts === 'object' && !Array.isArray(opts) ? opts : {};
            const cleanTitle = title.trim().slice(0, 80);
            let work = withWxType(newWork('wx', createWorkId(), cleanTitle), kind);
            if (accountId.trim().length > 0)
                work = withAccount(work, accountId.trim());
            const bound = usableSessionId(sessionId) ?? tryOpenSession(this.ctx);
            if (bound !== undefined)
                work = withSession(work, bound);
            if (rec.brief && typeof rec.brief === 'object' && !Array.isArray(rec.brief)) {
                const b = rec.brief;
                if (typeof b.topic === 'string' && b.topic.trim().length > 0) {
                    work = withBrief(work, {
                        topic: b.topic.trim(),
                        ...(typeof b.requirements === 'string' ? { requirements: b.requirements } : {}),
                    });
                }
            }
            if (typeof rec.derivedFromWorkId === 'string' && rec.derivedFromWorkId.trim().length > 0) {
                work = withDerivedFrom(work, rec.derivedFromWorkId.trim());
            }
            if (kind === 'article') {
                const themeId = typeof rec.themeId === 'string' && rec.themeId.trim().length > 0 ? rec.themeId.trim() : 'editorial-sage';
                work = withArticleContent(work, {
                    title: cleanTitle,
                    articleHtml: '',
                    articleThemeId: themeId,
                    articleDigest: '',
                });
                work = { ...work, dirtySinceSync: false };
            }
            else {
                const skinId = rec.skinId === 'dark' || rec.skinId === 'warm' ? rec.skinId : 'sage';
                const spec = defaultTietuSpec(cleanTitle, skinId);
                work = withTietu(work, spec);
                const renderedCards = await renderWorkTietuCards(dir, work);
                work = withTietu(work, { ...work.tietu, cards: renderedCards });
                work = { ...work, dirtySinceSync: false };
            }
            return saveWork(dir, work);
        }
        /** Save WeChat article title, canonical WeChat-compatible HTML, template id, digest, or cover. */
        async saveWxArticle(workId, patchJson) {
            const dir = this.worksDir();
            const current = await readWork(dir, workId);
            const raw = decodePayload(patchJson);
            const rec = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
            const themeId = typeof rec.articleThemeId === 'string' && rec.articleThemeId.length > 0
                ? rec.articleThemeId
                : (current.articleThemeId ?? 'editorial-sage');
            const sanitizedHtml = typeof rec.articleHtml === 'string'
                ? sanitizeWechatHtml(rec.articleHtml, themeId)
                : undefined;
            const nextTitle = typeof rec.title === 'string' ? rec.title : current.title;
            const explicitDigest = typeof rec.articleDigest === 'string' ? rec.articleDigest : undefined;
            const autoDigest = explicitDigest === undefined && (!current.articleDigest || current.articleDigest.trim().length === 0) && sanitizedHtml !== undefined
                ? generateArticleDigest(nextTitle, sanitizedHtml)
                : undefined;
            const next = withArticleContent(current, {
                ...(typeof rec.title === 'string' ? { title: rec.title } : {}),
                ...(sanitizedHtml !== undefined ? { articleHtml: sanitizedHtml } : {}),
                ...(typeof rec.articleThemeId === 'string' ? { articleThemeId: themeId } : {}),
                ...(explicitDigest !== undefined ? { articleDigest: explicitDigest } : autoDigest ? { articleDigest: autoDigest } : {}),
                ...(rec.coverCrop && typeof rec.coverCrop === 'object' && !Array.isArray(rec.coverCrop)
                    ? { coverCrop: rec.coverCrop } : {}),
            });
            const saved = await saveWork(dir, next);
            const contentChanged = (sanitizedHtml !== undefined && sanitizedHtml !== current.articleHtml)
                || nextTitle !== current.title
                || (explicitDigest !== undefined && explicitDigest !== current.articleDigest);
            if (sanitizedHtml !== undefined && contentChanged && this.versionsRoot.length > 0) {
                const receiptVersion = saved.receipt?.version;
                await appendVersion(this.versionsRoot, {
                    workId: saved.id,
                    title: saved.title,
                    blocks: [
                        { id: 'wx-html-snapshot', kind: 'paragraph', revision: 1, text: sanitizedHtml },
                        ...(saved.articleDigest ? [{ id: 'wx-digest-snapshot', kind: 'digest', revision: 1, text: saved.articleDigest }] : []),
                    ],
                    origin: 'turn',
                    ...(receiptVersion === undefined ? {} : { keep: receiptVersion }),
                }).catch(() => undefined);
            }
            return saved;
        }
        /** Save WeChat cover image bytes into work assets and persist cover metadata + crops on the work. */
        async saveWxCover(workId, filename, mime, base64) {
            const dir = this.worksDir();
            const current = await readWork(dir, workId);
            const validMime = mime === 'image/png' ? 'image/png' : 'image/jpeg';
            const bytes = new Uint8Array(Buffer.from(base64, 'base64'));
            const stored = await saveWxCoverAsset(dir, workId, filename, validMime, bytes);
            const dataUrl = `data:${validMime};base64,${base64}`;
            const next = withArticleContent(current, {
                coverCrop: {
                    ...(current.coverCrop ?? {}),
                    filename,
                    mime: validMime,
                    assetPath: stored.assetPath,
                    dataUrl,
                    ratio235: stored.ratio235,
                    ratio11: stored.ratio11,
                },
            });
            return saveWork(dir, next);
        }
        /** Generate a standalone 1175×500 (2.35:1 + centered 1:1 safe zone) PNG cover for a WeChat article. */
        async generateWxCover(workId, subtitle) {
            const dir = this.worksDir();
            const current = await readWork(dir, workId);
            const cleanSubtitle = typeof subtitle === 'string' && subtitle.trim().length > 0
                ? subtitle.trim()
                : (current.articleDigest ?? '').slice(0, 36);
            const generated = await generateArticleCoverPng(dir, workId, {
                title: current.title || '公众号原创深度好文',
                subtitle: cleanSubtitle,
                templateId: current.articleThemeId ?? 'editorial-sage',
            });
            const next = withArticleContent(current, {
                coverCrop: {
                    ...(current.coverCrop ?? {}),
                    filename: generated.filename,
                    mime: generated.mime,
                    assetPath: generated.assetPath,
                    dataUrl: generated.dataUrl,
                    ratio235: generated.ratio235,
                    ratio11: generated.ratio11,
                },
            });
            return saveWork(dir, next);
        }
        /** Save WeChat Tietu spec with strict plain-text description sanitization. */
        async saveWxTietu(workId, tietuJson) {
            const dir = this.worksDir();
            const current = await readWork(dir, workId);
            const raw = decodePayload(tietuJson);
            if (raw === null || typeof raw !== 'object' || Array.isArray(raw))
                throw new WorkStoreError('invalid tietu');
            const spec = raw;
            const cleanDesc = sanitizeTietuPlainText(spec.description ?? '');
            const normalized = {
                ...spec,
                description: cleanDesc,
                tags: extractHashtags(cleanDesc),
            };
            const next = withTietu(current, normalized);
            return saveWork(dir, next);
        }
        /** Render template cards of a Tietu work into 1080×1440 PNGs on disk. */
        async renderTietuCards(workId, cardIdsJson) {
            const dir = this.worksDir();
            const current = await readWork(dir, workId);
            const parsed = decodePayload(cardIdsJson);
            const ids = Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : undefined;
            const rendered = await renderWorkTietuCards(dir, current, ids);
            const next = withTietu(current, { ...(current.tietu ?? defaultTietuSpec(current.title)), cards: rendered });
            return saveWork(dir, next);
        }
        /** Import a local JPG/PNG image (≤10MB) into a Tietu work's card sequence. */
        async importTietuImage(workId, filename, mime, base64) {
            const dir = this.worksDir();
            const current = await readWork(dir, workId);
            const bytes = new Uint8Array(Buffer.from(base64, 'base64'));
            const imported = await importTietuLocalImage(dir, workId, filename, mime, bytes);
            const spec = current.tietu ?? defaultTietuSpec(current.title);
            if (spec.cards.length >= 20)
                throw new WorkStoreError('tietu-cards-limit');
            const card = {
                id: `upload-${Date.now().toString(36)}`,
                order: spec.cards.length,
                source: 'upload',
                aspectRatio: spec.aspectRatio,
                assetPath: imported.assetPath,
                wxMediaHash: imported.sha256,
                payload: { heading: filename.replace(/\.[^.]+$/, '') },
            };
            const next = withTietu(current, { ...spec, cards: [...spec.cards, card] });
            return saveWork(dir, next);
        }
        /** Read a saved work asset (e.g. rendered 1080×1440 card PNG or uploaded image) as a data URL. */
        async readWxAsset(workId, assetPath) {
            const dir = this.worksDir();
            return (await readWxAssetDataUrl(dir, workId, assetPath)) ?? '';
        }
        /** One-click Article <-> Tietu cross-format conversion, creating a new derived work. */
        async convertWxWork(workId, targetType, sessionId) {
            const dir = this.worksDir();
            const target = targetType === 'tietu' ? 'tietu' : 'article';
            const bound = usableSessionId(sessionId) ?? tryOpenSession(this.ctx);
            return convertWxWorkOnDisk(dir, workId, target, bound);
        }
        /** Read the latest persisted snapshot of a single WeChat work from disk (for live AI sync). */
        async readWxWork(workId) {
            return readWork(this.worksDir(), workId);
        }
        /** Read the bundled `wechat-mp-writer` skill status (enabled by default). */
        async wxSkillState() {
            return getWxSkillState(this.profileDir);
        }
        /** Toggle the bundled `wechat-mp-writer` built-in skill on or off. */
        async setWxSkillEnabled(enabled) {
            return persistWxSkillEnabled(this.profileDir, enabled === true);
        }
        /** Stage quoted blocks/tables/text/images for the next WeChat turn. */
        async prepareWxQuotes(workId, sessionId, quotesJson) {
            const parsed = decodePayload(quotesJson);
            const quotes = normalizeWxQuotes(parsed);
            setPendingWxQuotes(workId, usableSessionId(sessionId) ?? sessionId, quotes);
            return { hostInjected: this.hasWxContext };
        }
        /** Clear any staged WeChat quotes for a work. */
        async clearWxQuotes(workId) {
            clearPendingWxQuotes(workId);
            return true;
        }
    };
})();
export { StudioRemote };
//# sourceMappingURL=remote.js.map