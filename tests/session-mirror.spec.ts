import { describe, expect, it } from 'vitest'
import { mirrorAvailability, mirrorFrom, type MirrorEntry, type MirrorEvent } from '../src/shell/session-mirror.ts'

function event(type: string, data: unknown, seq = 1): MirrorEntry {
  const value: MirrorEvent = { type, seq, data }
  return { type: 'event', event: value }
}

function user(text: string, id = 'm1'): MirrorEntry {
  return event('user/message', { id, role: 'user', content: [{ type: 'text', text }], source: { kind: 'user' } })
}

function assistant(text: string, id = 'm2'): MirrorEntry {
  return event('assistant/message', { turn: 1, step: 1, message: { id, role: 'assistant', content: [{ type: 'text', text }], source: { kind: 'model' } }, stream: [] })
}

describe('mirrorFrom', () => {
  it('renders one user row and one assistant row for a whole turn', () => {
    const model = mirrorFrom([
      event('turn/start', { turn: 1 }),
      user('第一段太虚'),
      assistant('改好了，v2。'),
      event('turn/end', { turn: 1, reason: { kind: 'completed' } }),
    ])
    expect(model.rows.map(row => row.kind)).toEqual(['user', 'assistant'])
    expect(model.rows[0]?.text).toBe('第一段太虚')
    expect(model.rows[1]?.text).toBe('改好了，v2。')
    expect(model.state.ended).toBe(true)
    expect(model.state.endedWith).toBe('completed')
  })

  it('keeps turn order across several turns', () => {
    const model = mirrorFrom([
      event('turn/start', { turn: 1 }),
      user('一', 'a1'),
      assistant('答一', 'b1'),
      event('turn/end', { turn: 1, reason: { kind: 'completed' } }),
      event('turn/start', { turn: 2 }),
      user('二', 'a2'),
      assistant('答二', 'b2'),
      event('turn/end', { turn: 2, reason: { kind: 'completed' } }),
    ])
    expect(model.rows.map(row => row.text)).toEqual(['一', '答一', '二', '答二'])
    expect(model.state.turn).toBe(2)
  })

  it('ignores event types the mirror does not understand', () => {
    const model = mirrorFrom([
      event('request/header', { config: {} }),
      event('step/start', { turn: 1, step: 1 }),
      event('assistant/live-chunk', { attemptId: 'x', turn: 1, step: 1, chunk: { type: 'text', text: '流' } }),
      user('要改'),
    ])
    expect(model.rows).toHaveLength(1)
    expect(model.rows[0]?.kind).toBe('user')
  })

  it('skips a message with no readable text', () => {
    const model = mirrorFrom([
      event('user/message', { id: 'm1', role: 'user', content: [{ type: 'image', mediaType: 'image/png', data: 'x' }], source: { kind: 'user' } }),
    ])
    expect(model.rows).toHaveLength(0)
  })

  it('does not throw on malformed event data', () => {
    expect(() => mirrorFrom([
      { type: 'event', event: { type: 'user/message' } },
      { type: 'event', event: { type: 'assistant/message', data: null } },
      { type: 'event', event: { type: 'tool/result', data: { message: 'not-an-object' } } },
    ])).not.toThrow()
  })

  it('joins multiple text blocks of one message', () => {
    const model = mirrorFrom([
      event('assistant/message', {
        turn: 1,
        step: 1,
        message: {
          id: 'm2',
          role: 'assistant',
          content: [{ type: 'text', text: '第一句。' }, { type: 'reasoning', text: '想一下' }, { type: 'text', text: '第二句。' }],
          source: { kind: 'model' },
        },
        stream: [],
      }),
    ])
    expect(model.rows[0]?.text).toBe('第一句。第二句。')
  })

  it('marks an interrupted assistant message as stopped', () => {
    const model = mirrorFrom([
      event('assistant/message', {
        turn: 1,
        step: 1,
        message: { id: 'm3', role: 'assistant', content: [{ type: 'text', text: '写到一半' }], source: { kind: 'model' } },
        stream: [],
        interrupted: true,
      }),
    ])
    expect(model.rows[0]?.stopped).toBe(true)
  })

  it('collapses a tool result into one short row', () => {
    const model = mirrorFrom([
      event('tool/result', {
        turn: 1,
        step: 1,
        message: {
          id: 't1',
          role: 'tool',
          content: [{ type: 'text', text: '读取完成，共 8421 字' }],
          source: { kind: 'tool', toolName: 'read' },
        },
      }, 7),
    ])
    expect(model.rows).toHaveLength(1)
    expect(model.rows[0]?.tool).toBe('read')
    expect(model.rows[0]?.text).toContain('8421')
  })

  it('marks a failed tool result', () => {
    const model = mirrorFrom([
      event('tool/result', {
        turn: 1,
        step: 1,
        message: { id: 't2', role: 'tool', content: [], source: { kind: 'tool', toolName: 'read' }, isError: true },
      }, 8),
    ])
    expect(model.rows[0]?.text).toBe('工具调用失败')
  })

  it('uses the message id as the row key so a re-render keeps identity', () => {
    const model = mirrorFrom([user('一', 'stable-id')])
    expect(model.rows[0]?.key).toBe('stable-id')
  })

  it('reports an unclosed turn as not ended', () => {
    const model = mirrorFrom([event('turn/start', { turn: 3 }), user('生成中')])
    expect(model.state).toEqual({ turn: 3, ended: false })
  })

  it('records a non-completion end reason', () => {
    const model = mirrorFrom([
      event('turn/start', { turn: 1 }),
      event('turn/end', { turn: 1, reason: { kind: 'interrupted' } }),
    ])
    expect(model.state.endedWith).toBe('interrupted')
  })

  it('clamps a very long message instead of freezing the page', () => {
    const model = mirrorFrom([assistant('甲'.repeat(30_000))])
    expect(model.rows[0]?.text.length).toBeLessThanOrEqual(20_001)
    expect(model.rows[0]?.text.endsWith('…')).toBe(true)
  })
})

describe('mirrorAvailability', () => {
  it('is unavailable when the work has no session id', () => {
    expect(mirrorAvailability({ sessionId: undefined, hasSessionService: true }))
      .toEqual({ available: false, reason: 'no-session-id' })
  })

  it('is unavailable when the host has no session service', () => {
    expect(mirrorAvailability({ sessionId: 's1', hasSessionService: false }))
      .toEqual({ available: false, reason: 'no-session-service' })
  })

  it('reports a missing session rather than pretending it exists', () => {
    expect(mirrorAvailability({ sessionId: 's1', hasSessionService: true, sessionExists: false }))
      .toEqual({ available: false, reason: 'missing-session' })
  })

  it('is available when the session is bound', () => {
    expect(mirrorAvailability({ sessionId: 's1', hasSessionService: true, sessionExists: true }))
      .toEqual({ available: true })
  })
})
