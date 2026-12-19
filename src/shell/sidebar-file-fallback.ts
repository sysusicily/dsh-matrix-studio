/**
 * Fallback file-open bridge for embedded chats inside the Matrix Studio panel.
 *
 * When a plugin panel (`dsh-matrix-studio`) is active in the centre column,
 * `ui-sidebar-right` unmounts its session surface (`activePanelId !== null`).
 * Clicking a file card or file mention in the embedded conversation then calls
 * `sidebarRight.openResource("dsh-resource://file/session/<id>/<path>")` which
 * throws `sidebarRight: no session surface is mounted`.
 *
 * This bridge intercepts ONLY that exact error while Matrix Studio is active
 * and opens the file via the host's native `desktopFiles.open({ path })` RPC
 * (WPS / Word / default desktop app), restoring the original method on unload.
 */
import type { Context } from '@deepseek-ai/cordis'

interface SidebarRightLike {
  openResource(address: string, options?: unknown): void
}

interface LayoutLike {
  panelInfo?: { getSnapshot?(): { activePanelId?: string | null } }
}

interface DesktopFilesLike {
  open?(request: { path: string; action?: 'open' | 'reveal' }): Promise<{ ok?: boolean }>
}

/** Decode a host file path from a `dsh-resource://file/session/<sid>/<path>` URI. */
export function parseResourceFilePath(address: string): string | undefined {
  const prefix = 'dsh-resource://file/session/'
  if (!address.startsWith(prefix)) return undefined
  const rest = address.slice(prefix.length)
  const slash = rest.indexOf('/')
  if (slash < 0) return undefined
  const rawPath = rest.slice(slash + 1)
  if (!rawPath) return undefined
  try {
    const decoded = decodeURIComponent(rawPath)
    return decoded.length > 0 ? decoded : undefined
  } catch {
    return rawPath
  }
}

export function installSidebarFileFallback(ctx: Context, panelId: string): void {
  const attach = (scopedCtx: Context) => {
    const sidebarRight = scopedCtx.get('sidebarRight', false) as SidebarRightLike | undefined
    if (!sidebarRight || typeof sidebarRight.openResource !== 'function') return false
    const original = sidebarRight.openResource.bind(sidebarRight)
    const wrapped = (address: string, options?: unknown): void => {
      try {
        original(address, options)
        return
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        if (!/no session surface is mounted/i.test(message)) throw err
        const layout = scopedCtx.get('layout', false) as LayoutLike | undefined
        const activePanel = layout?.panelInfo?.getSnapshot?.()?.activePanelId
        if (activePanel !== undefined && activePanel !== panelId) throw err
        const filePath = parseResourceFilePath(address)
        if (!filePath) return
        const remote = scopedCtx.get('remote', false) as { desktopFiles?: DesktopFilesLike } | undefined
        const opener = remote?.desktopFiles?.open
        if (typeof opener === 'function') {
          void opener.call(remote!.desktopFiles, { path: filePath }).catch(() => undefined)
        }
      }
    }
    scopedCtx.effect(() => {
      sidebarRight.openResource = wrapped
      return () => {
        if (sidebarRight.openResource === wrapped) {
          sidebarRight.openResource = original
        }
      }
    }, 'dsh-matrix-studio: sidebarRight file-open fallback')
    return true
  }

  if (!attach(ctx)) {
    ctx.inject(['sidebarRight'], (scopedCtx) => {
      attach(scopedCtx)
    })
  }
}
