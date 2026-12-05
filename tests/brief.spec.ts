import { describe, expect, it } from 'vitest'
import {
  BRIEF_LIMITS,
  createBlock,
  newWork,
  normalizeBrief,
  parseWork,
  SOURCE_LIMIT,
  withBrief,
  withSources,
  WorkStoreError,
  type SourceRef,
  type Work,
} from '../src/shared/work.ts'

const now = '2026-12-04T15:02:11.000Z'

function wx(): Work {
  const work = newWork('wx', 'wx1', '作品')
  work.blocks = [createBlock('title', 'title', '标题')]
  return work
}

function roundTrip(work: Work): Work {
  return parseWork(JSON.parse(JSON.stringify(work)) as unknown)
}

function source(overrides: Partial<SourceRef> = {}): SourceRef {
  return {
    id: 'mat_1',
    kind: 'local-doc',
    title: '说明.docx',
    origin: 'file:///tmp/说明.docx',
    digest: `sha256:${'a'.repeat(64)}`,
    chars: 1200,
    truncated: false,
    capturedAt: now,
    provider: 'office-kit',
    ...overrides,
  }
}

describe('brief', () => {
  it('requires a topic', () => {
    expect(() => normalizeBrief({ topic: '   ' }, now)).toThrow(WorkStoreError)
  })

  it('accepts a topic only and omits the optional fields', () => {
    const brief = normalizeBrief({ topic: '  春季上新  ' }, now)
    expect(brief).toEqual({ topic: '春季上新', updatedAt: now })
  })

  it('trims optional fields and drops blanks', () => {
    const brief = normalizeBrief({ topic: '主题', requirements: '   ', audience: ' 老客 ' }, now)
    expect(brief.requirements).toBeUndefined()
    expect(brief.audience).toBe('老客')
  })

  it('rejects a topic over 200 characters', () => {
    expect(() => normalizeBrief({ topic: '甲'.repeat(BRIEF_LIMITS.topic + 1) }, now)).toThrow('invalid brief topic')
  })

  it('rejects requirements over 2000 characters', () => {
    expect(() => normalizeBrief({ topic: '主题', requirements: '甲'.repeat(BRIEF_LIMITS.requirements + 1) }, now))
      .toThrow('invalid brief requirements')
  })

  it('rejects an audience over 80 characters', () => {
    expect(() => normalizeBrief({ topic: '主题', audience: '甲'.repeat(BRIEF_LIMITS.audience + 1) }, now))
      .toThrow('invalid brief audience')
  })

  it('rejects a length over 40 characters', () => {
    expect(() => normalizeBrief({ topic: '主题', length: '甲'.repeat(BRIEF_LIMITS.length + 1) }, now))
      .toThrow('invalid brief length')
  })

  it('counts by reader-visible characters, not UTF-16 units', () => {
    expect(() => normalizeBrief({ topic: '😀'.repeat(BRIEF_LIMITS.topic) }, now)).not.toThrow()
  })
})

describe('brief on the work', () => {
  it('saves a brief without touching blocks', () => {
    const work = wx()
    const next = withBrief(work, { topic: '春季上新' }, now)
    expect(next.brief?.topic).toBe('春季上新')
    expect(next.blocks).toEqual(work.blocks)
    expect(work.brief).toBeUndefined()
  })

  it('keeps a brief through a round trip', () => {
    const work = withBrief(wx(), { topic: '主题', tone: '克制可信' }, now)
    expect(roundTrip(work).brief).toEqual({ topic: '主题', tone: '克制可信', updatedAt: now })
  })

  it('parses a work that has no brief and leaves it absent', () => {
    expect(roundTrip(wx()).brief).toBeUndefined()
  })

  it('rejects a stored brief without an update time', () => {
    const raw = JSON.parse(JSON.stringify(withBrief(wx(), { topic: '主题' }, now))) as Record<string, unknown>
    raw.brief = { topic: '主题' }
    expect(() => parseWork(raw)).toThrow('invalid brief')
  })

  it('rejects a stored brief with an empty topic', () => {
    const raw = JSON.parse(JSON.stringify(withBrief(wx(), { topic: '主题' }, now))) as Record<string, unknown>
    raw.brief = { topic: '', updatedAt: now }
    expect(() => parseWork(raw)).toThrow('invalid brief topic')
  })

  it('changes only the brief when the same work is saved twice', () => {
    const first = withBrief(wx(), { topic: '一' }, now)
    const second = withBrief(first, { topic: '二' }, '2026-12-04T16:00:00.000Z')
    expect(second.blocks).toEqual(first.blocks)
    expect(second.brief?.topic).toBe('二')
  })
})

describe('sources', () => {
  it('stores material references without a body', () => {
    const work = withSources(wx(), [source()])
    const parsed = roundTrip(work)
    expect(parsed.sources).toHaveLength(1)
    expect(JSON.stringify(parsed)).not.toContain('正文不应出现在作品里')
  })

  it('keeps blocks untouched', () => {
    const work = wx()
    expect(withSources(work, [source()]).blocks).toEqual(work.blocks)
  })

  it('refuses more than the limit', () => {
    const many = Array.from({ length: SOURCE_LIMIT + 1 }, (_, index) => source({ id: `mat_${index}` }))
    expect(() => withSources(wx(), many)).toThrow('too many sources')
  })

  it('accepts exactly the limit', () => {
    const many = Array.from({ length: SOURCE_LIMIT }, (_, index) => source({ id: `mat_${index}` }))
    expect(roundTrip(withSources(wx(), many)).sources).toHaveLength(SOURCE_LIMIT)
  })

  it('rejects a digest that is not a sha256', () => {
    const work = withSources(wx(), [source()])
    const raw = JSON.parse(JSON.stringify(work)) as { sources: Array<Record<string, unknown>> }
    raw.sources[0].digest = 'md5:abc'
    expect(() => parseWork(raw)).toThrow('invalid source digest')
  })

  it('rejects an unknown provider', () => {
    const work = withSources(wx(), [source()])
    const raw = JSON.parse(JSON.stringify(work)) as { sources: Array<Record<string, unknown>> }
    raw.sources[0].provider = 'dropbox'
    expect(() => parseWork(raw)).toThrow('invalid source provider')
  })

  it('rejects a duplicate source id', () => {
    const work = withSources(wx(), [source(), source()])
    expect(() => roundTrip(work)).toThrow('duplicate source id')
  })

  it('parses a work with no sources', () => {
    expect(roundTrip(wx()).sources).toBeUndefined()
  })

  it('rejects a stored source list that is not a list', () => {
    const work = withSources(wx(), [source()])
    const raw = JSON.parse(JSON.stringify(work)) as Record<string, unknown>
    raw.sources = { mat_1: source() }
    expect(() => parseWork(raw)).toThrow('sources must be a list')
  })
})
