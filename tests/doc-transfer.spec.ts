import { expect, it, vi } from 'vitest'
import { DocTransfer } from '../src/host/doc-transfer.ts'

it('assembles a bounded upload, separating work, request and direction', () => {
  const transfers = new DocTransfer()
  const url = 'data:image/png;base64,'
  const key = transfers.upload('first', '', url)
  expect(transfers.upload('first', key, 'YQ==')).toBe(key)
  expect(() => transfers.take('second', key)).toThrow('missing')
  expect(() => transfers.take('first', key, 'req')).toThrow('missing')
  expect(transfers.take('first', key)).toBe(`${url}YQ==`)
  expect(() => transfers.take('first', key)).toThrow('missing')
  const [image] = transfers.publish('first', 'req', [{ refId: 'ref', ordinal: 1, handle: 'bytes' }])
  expect(() => transfers.take('first', image.handle)).toThrow('missing')
  expect(() => transfers.take('first', image.handle, 'wrong')).toThrow('missing')
  expect(transfers.take('first', image.handle, 'req')).toBe('bytes')
  expect(() => transfers.take('first', image.handle, 'req')).toThrow('missing')
})

it('expires abandoned handles and clears cancelled requests', () => {
  vi.useFakeTimers()
  try {
    const transfers = new DocTransfer()
    const key = transfers.upload('work', '', 'data:image/jpeg;base64,YQ==')
    const [image] = transfers.publish('work', 'req', [{ refId: 'ref', ordinal: 1, handle: 'bytes' }])
    transfers.cancel('work', 'req')
    expect(() => transfers.take('work', image.handle, 'req')).toThrow('missing')
    vi.advanceTimersByTime(60_000)
    expect(() => transfers.take('work', key)).toThrow('missing')
  } finally { vi.useRealTimers() }
})
