/**
 * Which engine turns a local Office file into Markdown.
 *
 * `host` is the engine the desktop already injected. The other two are chosen
 * on the Sources page and apply to the whole profile, not to one account.
 */

export const OFFICE_ENGINES = ['host', 'wps-cli', 'tencent-lke'] as const

export type OfficeEngine = (typeof OFFICE_ENGINES)[number]

export function isOfficeEngine(value: string): value is OfficeEngine {
  return (OFFICE_ENGINES as readonly string[]).includes(value)
}

/** Regions the Tencent parser accepts. Anything else is refused before a request. */
export const TENCENT_REGIONS = ['ap-guangzhou', 'ap-beijing'] as const

export type TencentRegion = (typeof TENCENT_REGIONS)[number]

export function isTencentRegion(value: string): value is TencentRegion {
  return (TENCENT_REGIONS as readonly string[]).includes(value)
}

/** What the Sources page is allowed to see. The secret key never crosses this type. */
export interface OfficeSettings {
  engine: OfficeEngine
  tencentConfigured: boolean
  region?: TencentRegion
}

/** Written once from the form, then only the host reads it back. */
export interface TencentParserInput {
  secretId: string
  secretKey: string
  region: TencentRegion
}

/**
 * A Kingsoft login the page can draw.
 * The device code is short-lived and shown once; the access token stays in the CLI keychain.
 */
export interface WpsAuthView {
  phase: 'idle' | 'waiting' | 'success' | 'failed'
  action?: 'bind' | 'login'
  userCode?: string
  verifyUrl?: string
  reason?: 'expired' | 'failed'
}
