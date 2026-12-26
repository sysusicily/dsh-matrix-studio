/**
 * Bind one harness session to a work, and register the tool the model calls to
 * write back into the document.
 *
 * The tool is registered as a full definition — the host registry validates the
 * shape and rejects a bare `(name, handler)` pair, which is what this plugin
 * used to pass. A host without a registry still parses the same object, and the
 * conversation prompt keeps a fenced fallback for those hosts.
 *
 * This module does not submit a turn and does not call a model.
 */
import type { Context } from '@deepseek-ai/cordis'
import { PATCH_TOOL_NAME } from '../shared/patch.js'
import { assertSessionId, WorkStoreError } from '../shared/work.js'
import { turnFromPayload } from './turn.js'
import { createDocToolDefinition, DOC_TOOL_DEFINITION, type HostToolDefinition } from './doc-tool.js'
import { createMarkdownToolDefinition, MARKDOWN_TOOL_DEFINITION } from './markdown-tool.js'
import { createDocxToolDefinition, DOCX_TOOL_DEFINITION } from './docx-tool.js'
import { createPptxToolDefinition, PPTX_TOOL_DEFINITION } from './pptx-tool.js'
import type { DocStore } from './doc-store.js'

/** The subset of `ctx.sessions` this plugin uses. The host owns the transcript. */
export interface HarnessSessions {
  create(id?: string): { id: string } | undefined
  get?(id: string): { id: string } | undefined
}

/** The subset of a host tool registry this plugin uses. */
interface ToolRegistry {
  register(tool: HostToolDefinition): unknown
}

const REGISTRY_NAMES = ['tools', 'toolRegistry', 'agentTools'] as const

/** Read the host session service when it is installed. A missing service is not an error. */
export function harnessSessions(ctx: Context): HarnessSessions | undefined {
  const candidate: unknown = ctx.get('sessions', false)
  if (candidate === null || typeof candidate !== 'object') return undefined
  if (typeof (candidate as HarnessSessions).create !== 'function') return undefined
  return candidate as HarnessSessions
}

/**
 * Open one harness session and return its id.
 * When the host has no session service, this throws and the caller must not invent an id.
 */
export function openSession(ctx: Context): string {
  const sessions = harnessSessions(ctx)
  if (sessions === undefined) throw new WorkStoreError('no-session')
  try {
    return assertSessionId(sessions.create()?.id ?? '')
  } catch {
    throw new WorkStoreError('no-session')
  }
}

/**
 * The same mint, for a host that no longer offers it.
 *
 * Current hosts create a conversation through the Client Session service and
 * hand the id to the work; the store-side `sessions.create()` shortcut is gone
 * from the store service. This asks for that shortcut when it still exists and
 * answers nothing otherwise, so a work is never refused for want of a session.
 */
export function tryOpenSession(ctx: Context): string | undefined {
  try {
    return openSession(ctx)
  } catch {
    return undefined
  }
}

/** The block-patch tool the article channels use. Its answer is plain JSON. */
export const PATCH_TOOL_DEFINITION: HostToolDefinition = {
  name: PATCH_TOOL_NAME,
  environment: 'independent',
  description: '把对当前稿件某一段的改写交给工作台。给出 blockId、baseRevision 和 replacement。',
  parameters: {
    type: 'object',
    properties: {
      prose: { type: 'string', description: '给用户看的说明，可为空。' },
      patches: {
        type: 'array',
        description: '改写列表。',
        items: {
          type: 'object',
          properties: {
            blockId: { type: 'string', description: '段落 ID。' },
            baseRevision: { type: 'integer', description: '该段落版本号。' },
            replacement: { type: 'string', description: '替换后的文本。' },
          },
          required: ['blockId', 'baseRevision', 'replacement'],
          additionalProperties: false,
        },
      },
    },
    additionalProperties: false,
  },
  output: {
    schema: {
      type: 'object',
      properties: {
        prose: { type: 'string' },
        patches: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              blockId: { type: 'string' },
              baseRevision: { type: 'integer' },
              replacement: { type: 'string' },
            },
            required: ['blockId', 'baseRevision', 'replacement'],
            additionalProperties: false,
          },
        },
      },
      additionalProperties: false,
    },
    render: (_args, value) => {
      const patches = (value as { patches?: unknown[] }).patches
      return [{ type: 'text', text: `已准备 ${patches?.length ?? 0} 处改写。` }]
    },
    presentationMeta: (_args, value) => value,
  },
  async execute(args) {
    return turnFromPayload(args)
  },
}

/**
 * Register 提出块编辑 and 提出文档编辑 when a tool registry is already on the context.
 *
 * A registry that rejects a definition must not take the host down with it: the
 * plugin still serves the workspace and hand editing, so a failed registration
 * only loses the write-back path and is reported by the return value.
 * @param ctx - host context.
 * @returns true when the document tool is installed.
 */
export function registerPatchTool(ctx: Context, docs?: DocStore): boolean {
  const registry = findRegistry(ctx)
  if (registry === undefined) return false
  install(registry, PATCH_TOOL_DEFINITION)
  const htmlOk = install(registry, docs ? createDocToolDefinition(docs) : DOC_TOOL_DEFINITION)
  install(registry, docs ? createMarkdownToolDefinition(docs) : MARKDOWN_TOOL_DEFINITION)
  install(registry, docs ? createDocxToolDefinition(docs) : DOCX_TOOL_DEFINITION)
  install(registry, docs ? createPptxToolDefinition(docs) : PPTX_TOOL_DEFINITION)
  return htmlOk
}

/** Register one definition, answering whether the registry kept it. */
function install(registry: ToolRegistry, definition: HostToolDefinition): boolean {
  try {
    registry.register(definition)
    return true
  } catch {
    return false
  }
}

function findRegistry(ctx: Context): ToolRegistry | undefined {
  for (const name of REGISTRY_NAMES) {
    const candidate: unknown = ctx.get(name, false)
    if (candidate === null || typeof candidate !== 'object') continue
    if (typeof (candidate as ToolRegistry).register !== 'function') continue
    return candidate as ToolRegistry
  }
  return undefined
}
