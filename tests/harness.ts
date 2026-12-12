import { Context, Service } from '@deepseek-ai/cordis'

/** In-memory stand-in for the host `sessions` service. Ids look like `session-1`. */
export class MemorySessions extends Service {
  readonly created: { id: string }[] = []
  private readonly live = new Map<string, { id: string }>()

  constructor(ctx: Context) {
    super(ctx, 'sessions')
  }

  create(): { id: string } {
    const session = { id: `session-${this.created.length + 1}` }
    this.created.push(session)
    this.live.set(session.id, session)
    return session
  }

  get(id: string): { id: string } | undefined {
    return this.live.get(id)
  }
}

/**
 * In-memory tool registry. It keeps the definition it was given, the way the
 * host's registry does, so a test can call the tool the model would call.
 */
export class PatchTools extends Service {
  readonly handlers = new Map<string, { execute: (input: unknown, exec: unknown) => Promise<unknown> }>()

  constructor(ctx: Context) {
    super(ctx, 'tools')
  }

  register(tool: { name: string; execute: (input: unknown, exec: unknown) => Promise<unknown> }): void {
    this.handlers.set(tool.name, tool)
  }
}
