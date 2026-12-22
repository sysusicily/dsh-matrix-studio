/**
 * The write-back tools, checked against the host's **real** tool service.
 *
 * This is the guard that matters. The plugin used to register
 * `registry.register(name, handler)`, which the host rejects before the model
 * ever sees the tool — so a document conversation could never write anything
 * back, and the failure was invisible from inside this package. The first test
 * below reproduces that rejection, so the reason the handwritten definition
 * exists cannot be lost.
 */
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { Context, Service } from '@deepseek-ai/cordis'
import { ToolsService } from '@deepseek-ai/dsh-tools'
import { apply } from '../src/host/index.ts'
import { DOC_TOOL_NAME, docToolName } from '../src/shared/doc.ts'
import { PATCH_TOOL_NAME } from '../src/shared/patch.ts'

const directories: string[] = []

async function tempProfile(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-registry-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

/**
 * `ToolsService` injects `systemPrompt`, which the real host always mounts.
 * This stand-in keeps the constructor satisfied; registration without
 * `guidance` never touches it.
 */
class PromptStandIn extends Service {
  constructor(ctx: Context) {
    super(ctx, 'systemPrompt')
  }

  tools() {
    return () => undefined
  }

  section() {
    return () => undefined
  }

  getSectionOrder() {
    return 0
  }

  context() {
    return () => undefined
  }
}

describe('the host registry accepts the write-back tools', () => {
  it('refuses the bare-handler form this plugin used before', async () => {
    const profile = await tempProfile()
    const ctx = new Context()
    new PromptStandIn(ctx)
    const tools = new ToolsService(ctx)
    // The old call: a name and a function. The host validates the definition and
    // throws, which used to take the whole plugin activation down with it.
    expect(() => (tools.register as unknown as (name: string, run: unknown) => void)(
      DOC_TOOL_NAME, () => ({}),
    )).toThrow(/must declare output/)
    void profile
  })

  it('keeps the workspace alive when a registry refuses a definition', async () => {
    const profile = await tempProfile()
    const ctx = new Context()
    new PromptStandIn(ctx)
    // A registry that rejects everything, like a host whose tool contract moved.
    Object.assign(ctx as unknown as Record<string, unknown>, {
      tools: { register: () => { throw new TypeError('tool "x" must declare output { schema }') } },
    })
    const remote = apply(ctx, { profileDir: profile })
    expect(remote.patchToolRegistered).toBe(false)
    // Hand writing and export still work, which is what the user needs then.
    const { work } = await remote.createDocWork('new', 'html', '标题', '')
    expect((await remote.readDoc(work.id)).workId).toBe(work.id)
  })

  it('registers both tools on the real service', async () => {
    const profile = await tempProfile()
    const ctx = new Context()
    new PromptStandIn(ctx)
    const tools = new ToolsService(ctx)
    const remote = apply(ctx, { profileDir: profile })
    expect(remote.patchToolRegistered).toBe(true)
    // Registration is what puts the name in front of the model, so the plugin
    // recording success is only useful if the service really holds both.
    const registered = (tools as unknown as { ownLayer(): { tools: { keys(): Iterable<string> } } | undefined })
    const names = [...(registered.ownLayer()?.tools.keys() ?? [])]
    expect(names).toContain(DOC_TOOL_NAME)
    expect(names).toContain(docToolName('docx'))
    expect(names).toContain(docToolName('pptx'))
    expect(names).toContain(PATCH_TOOL_NAME)
  })
})
