/**
 * Which engine turns a local Office file into Markdown.
 *
 * `host` is the engine the desktop already injected. The other two are chosen
 * on the Sources page and apply to the whole profile, not to one account.
 */
export const OFFICE_ENGINES = ['host', 'wps-cli', 'tencent-lke'];
export function isOfficeEngine(value) {
    return OFFICE_ENGINES.includes(value);
}
/** Regions the Tencent parser accepts. Anything else is refused before a request. */
export const TENCENT_REGIONS = ['ap-guangzhou', 'ap-beijing'];
export function isTencentRegion(value) {
    return TENCENT_REGIONS.includes(value);
}
//# sourceMappingURL=office.js.map