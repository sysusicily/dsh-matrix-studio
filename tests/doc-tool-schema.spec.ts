/**
 * The two write-back tools are hand-written definitions, so nothing in this
 * package type-checks them against the host's own contract. These tests ask the
 * host's real validators instead, which is the only thing that proves a real
 * registry will accept the tool and dispatch a model's arguments to it.
 */
import { assertSupportedJsonSchema, validateJsonSchemaValue } from '@deepseek-ai/dsh-tools'
import { describe, expect, it } from 'vitest'
import { DOC_TOOL_DEFINITION, DocProposalError } from '../src/host/doc-tool.ts'
import { PATCH_TOOL_DEFINITION } from '../src/host/session.ts'
import { PATCH_TOOL_NAME } from '../src/shared/patch.ts'

const definitions = [
  { name: 'document', definition: DOC_TOOL_DEFINITION },
  { name: 'patch', definition: PATCH_TOOL_DEFINITION },
] as const

describe('the hand-written tool definitions', () => {
  it('use only the JSON-schema subset the host enforces', () => {
    for (const { definition } of definitions) {
      expect(() => assertSupportedJsonSchema(definition.parameters)).not.toThrow()
      expect(() => assertSupportedJsonSchema(definition.output.schema)).not.toThrow()
    }
  })

  it('declare the fields a registry requires', () => {
    for (const { definition } of definitions) {
      expect(typeof definition.name).toBe('string')
      expect(definition.name.length).toBeGreaterThan(0)
      expect(definition.name).toMatch(/^[a-zA-Z0-9_-]+$/)
      expect(typeof definition.description).toBe('string')
      expect(typeof definition.execute).toBe('function')
      expect(typeof definition.output.render).toBe('function')
      expect(typeof definition.output.presentationMeta).toBe('function')
    }
    expect(DOC_TOOL_DEFINITION.name).toBe('matrix_studio_edit_doc')
    expect(PATCH_TOOL_DEFINITION.name).toBe(PATCH_TOOL_NAME)
  })

  it('take the arguments a real dispatch would validate', () => {
    // A registry hands `parameters` to the model as JSON Schema and the body
    // validates what came back, so the schema is checked as raw JSON Schema.
    const accepts = (schema: Record<string, unknown>, args: unknown) =>
      validateJsonSchemaValue(schema as never, args as never, '')
    expect(accepts(DOC_TOOL_DEFINITION.parameters, {
      mode: 'replace', edits: [{ target: 1, html: '<div class="card">新卡片</div>' }],
    })).toEqual([])
    expect(accepts(DOC_TOOL_DEFINITION.parameters, {
      mode: 'replace',
      prose: '已在文档开头加入封面。',
      edits: [{ target: 1, html: '<header class="hero"><h1>标题</h1></header>' }],
    })).toEqual([])
    expect(accepts(DOC_TOOL_DEFINITION.parameters, {
      mode: 'regenerate', reason: '需要重构双栏布局', html: '<section><h1>新</h1></section>',
    })).toEqual([])
    expect(accepts(DOC_TOOL_DEFINITION.parameters, {
      kind: 'document', requestId: 'req-1', baseDocRevision: 2, html: '<p>x</p>',
    })).toEqual([])
    expect(accepts(DOC_TOOL_DEFINITION.parameters, {
      kind: 'ranges', requestId: 'req-1',
      edits: [{ rangeId: 'r1', baseRevision: 1, replacementText: '白堤' }],
    })).toEqual([])
    // Unknown fields or invalid enum values are refused before any work happens.
    expect(accepts(DOC_TOOL_DEFINITION.parameters, { mode: 'unknown' })).not.toEqual([])
    expect(accepts(DOC_TOOL_DEFINITION.parameters, { extraField: true })).not.toEqual([])
    expect(accepts(PATCH_TOOL_DEFINITION.parameters, {
      prose: '说明', patches: [{ blockId: 'b1', baseRevision: 1, replacement: '新' }],
    })).toEqual([])
  })

  it('answer a value their own output schema accepts', async () => {
    const proposal = { kind: 'document', requestId: 'req-1', baseDocRevision: 2, html: '<p>x</p>' }
    const value = await DOC_TOOL_DEFINITION.execute(proposal, {})
    // The pipeline validates the returned value against `output.schema`; a shape
    // the model could not have produced must not slip through it.
    expect(validateJsonSchemaValue(DOC_TOOL_DEFINITION.output.schema as never, value as never, 'value')).toEqual([])
    const rendered = DOC_TOOL_DEFINITION.output.render({}, value)
    expect(rendered).toHaveLength(1)
    expect(rendered[0]!.text).toContain('整篇写入')
  })

  it('refuse an incomplete proposal with a message the model can act on', async () => {
    await expect(DOC_TOOL_DEFINITION.execute({ kind: 'document', requestId: 'req-1' }, {}))
      .rejects.toBeInstanceOf(DocProposalError)
    await expect(DOC_TOOL_DEFINITION.execute({ kind: 'document', requestId: 'req-1' }, {}))
      .rejects.toThrow(/baseDocRevision/)
  })

  it('accepts optional prose on mode="replace" and strips it from the normalized proposal', async () => {
    const value = await DOC_TOOL_DEFINITION.execute({
      mode: 'replace',
      prose: '已在文档开头加入深蓝-青色渐变背景封面。',
      edits: [{ target: 1, html: '<header class="hero"><h1>标题</h1></header>' }],
    }, {})
    expect(value).toEqual({
      mode: 'replace',
      edits: [{ target: 1, html: '<header class="hero"><h1>标题</h1></header>' }],
    })
    expect(validateJsonSchemaValue(DOC_TOOL_DEFINITION.output.schema as never, value as never, 'value')).toEqual([])
  })

  it('reports the exact offending field when rejecting a malformed proposal', async () => {
    await expect(DOC_TOOL_DEFINITION.execute({
      mode: 'replace',
      unknownKey: 'oops',
      edits: [{ target: 1, html: '<p>新</p>' }],
    }, {})).rejects.toThrow(/unknownKey/)
    await expect(DOC_TOOL_DEFINITION.execute({
      mode: 'replace',
      edits: [{ target: 0, html: '<p>新</p>' }],
    }, {})).rejects.toThrow(/edits\[0\]\.target/)
  })

  it('carry the proposal forward as presentation metadata the canvas can read', async () => {
    const proposal = { kind: 'ranges', requestId: 'req-2', edits: [
      { rangeId: 'r1', baseRevision: 1, replacementText: '白堤' },
    ] }
    const value = await DOC_TOOL_DEFINITION.execute(proposal, {})
    expect(DOC_TOOL_DEFINITION.output.presentationMeta!({}, value)).toEqual(proposal)
  })
})
