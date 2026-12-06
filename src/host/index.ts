/**
 * Host plugin. The center panel is not tied to a chat session, so this plugin
 * does not wait on the session services.
 */
import type { Context } from '@deepseek-ai/cordis'
import { StudioRemote } from './remote.js'

export const name = 'dsh-matrix-studio'

export const inject = [] as const

/**
 * Mount the work remote. A missing profile still lets the plugin activate;
 * the shell then shows its empty state.
 */
export function apply(ctx: Context, config?: unknown): StudioRemote {
  return new StudioRemote(ctx, config)
}

export default class StudioPlugin {
  static inject = inject
  private readonly remote: StudioRemote

  constructor(ctx: Context, config?: unknown) {
    this.remote = apply(ctx, config)
  }
}
