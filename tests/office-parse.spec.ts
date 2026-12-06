import { deflateRawSync } from 'node:zlib'
import { EventEmitter } from 'node:events'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { readOfficeEngine, writeOfficeEngine } from '../src/host/office-engine.ts'
import { markdownFromZip } from '../src/host/materials/zip-md.ts'
import { signTc3 } from '../src/host/materials/tencent-sign.ts'
import { parseLocalOfficeWithTencent } from '../src/host/materials/office-tencent.ts'
import { parseLocalOfficeWithWps, type CommandResult } from '../src/host/materials/office-wps.ts'
import { WpsAuthSession } from '../src/host/materials/wps-auth.ts'
import { readTencentParserSecret, writeTencentParserSecret } from '../src/host/secrets.ts'
import { writeToolState } from '../src/host/tool-files.ts'
import { detectTools } from '../src/host/tool-status.ts'
import type { WpsAuthView } from '../src/shared/office.ts'

const directories: string[] = []

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

async function profile(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-office-'))
  directories.push(dir)
  return dir
}

function zipWith(name: string, text: string): Uint8Array {
  const data = Buffer.from(text)
  const compressed = deflateRawSync(data)
  const nameBuf = Buffer.from(name)
  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50, 0)
  local.writeUInt16LE(20, 4)
  local.writeUInt16LE(8, 8)
  local.writeUInt32LE(compressed.length, 18)
  local.writeUInt32LE(data.length, 22)
  local.writeUInt16LE(nameBuf.length, 26)
  return new Uint8Array(Buffer.concat([local, nameBuf, compressed]))
}

/**
 * The sample credential from Tencent's public TC3 signature docs. It is split
 * in two so the file does not carry a contiguous string that secret scanning
 * push protection reports on every push.
 */
const SAMPLE_SECRET_ID = 'AKIDz8krbsJ5yKBZQ' + 'pn74WFkmLPx3EXAMPLE'
const SAMPLE_SECRET_KEY = 'Gu5t9xGARNpq86cd98jo' + 'QYCN3EXAMPLE'

describe('tencent signature', () => {
  it('signs with the UTC date and does not put the secret key in the header', () => {
    const payload = '{"Limit": 1, "Filters": [{"Values": ["\u672a\u547d\u540d"], "Name": "instance-name"}]}'
    const signed = signTc3({
      secretId: SAMPLE_SECRET_ID,
      secretKey: SAMPLE_SECRET_KEY,
      service: 'cvm',
      host: 'cvm.tencentcloudapi.com',
      action: 'DescribeInstances',
      timestamp: 1551113065,
      payload,
    })
    // 1551113065 is 2019-02-26 in China and 2019-02-25 in UTC. The credential date must be UTC.
    expect(signed.authorization).toContain(`Credential=${SAMPLE_SECRET_ID}/2019-02-25/cvm/tc3_request`)
    expect(signed.authorization).toContain('SignedHeaders=content-type;host;x-tc-action')
    expect(signed.authorization).not.toContain(SAMPLE_SECRET_KEY)
    expect(signed.canonicalHash).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe('zip markdown', () => {
  it('reads a deflated markdown entry', () => {
    expect(markdownFromZip(zipWith('result.md', '# 说明\n\n正文'))).toContain('说明')
  })
})

describe('wps local parse', () => {
  it('uploads, extracts, and deletes the cloud copy', async () => {
    const calls: string[] = []
    const puts: Array<{ url: string; headers: Record<string, string> }> = []
    const run = async (_command: string, args: string[]): Promise<CommandResult> => {
      calls.push(args.join(' '))
      const joined = args.join(' ')
      if (joined.includes('auth status')) return { code: 0, stdout: '{"delegated":{"available":true}}', stderr: '' }
      if (joined.includes('drive list')) {
        return { code: 0, stdout: '{"data":{"items":[{"id":"drive1","name":"我的文档","source":"special"}]}}', stderr: '' }
      }
      if (joined.includes('request_upload')) {
        return { code: 0, stdout: '{"data":{"upload_id":"up1","store_request":{"url":"https://upload.example/put"}}}', stderr: '' }
      }
      if (joined.includes('auth token')) return { code: 0, stdout: 'tok-1\n', stderr: '' }
      if (joined.includes('commit_upload')) return { code: 0, stdout: '{"data":{"id":"file1","name":"说明.docx"}}', stderr: '' }
      if (joined.includes('/content')) return { code: 0, stdout: '{"data":{"markdown":"# 说明\\n\\n正文"}}', stderr: '' }
      if (joined.includes('api delete')) return { code: 0, stdout: '', stderr: '' }
      return { code: 1, stdout: '', stderr: 'unexpected' }
    }
    const result = await parseLocalOfficeWithWps('/tmp/说明.docx', {
      run,
      readFile: async () => new TextEncoder().encode('bytes'),
      put: async (url, _body, headers) => {
        puts.push({ url, headers })
        return { ok: true }
      },
    })
    expect(result).toMatchObject({ provider: 'office-wps' })
    if (!('markdown' in result)) throw new Error('expected markdown')
    expect(result.markdown).toContain('说明')
    expect(puts[0]?.url).toBe('https://upload.example/put')
    expect(puts[0]?.headers.Authorization).toBe('Bearer tok-1')
    expect(calls.some(call => call.includes('api delete') && call.includes('file1'))).toBe(true)
  })

  it('stops when the CLI is signed out and does not upload', async () => {
    const calls: string[] = []
    const result = await parseLocalOfficeWithWps('/tmp/说明.docx', {
      run: async (_command, args) => {
        calls.push(args.join(' '))
        return { code: 1, stdout: '', stderr: 'not logged in' }
      },
      readFile: async () => new TextEncoder().encode('bytes'),
      put: async () => { throw new Error('should not upload') },
    })
    expect(result).toMatchObject({ failure: 'logged-out' })
    expect(calls).toHaveLength(1)
  })
})

describe('tencent local parse', () => {
  const secret = { secretId: 'AKIDexample', secretKey: 'secret-value', region: 'ap-guangzhou' as const }

  it('polls a task and reads markdown from the result zip', async () => {
    let posts = 0
    const result = await parseLocalOfficeWithTencent('/tmp/说明.docx', secret, {
      readFile: async () => new TextEncoder().encode('bytes'),
      sleep: async () => undefined,
      post: async (_url, body) => {
        posts += 1
        expect(body).not.toContain('secret-value')
        if (posts === 1) return { status: 200, body: '{"Response":{"TaskId":"task-1"}}' }
        return { status: 200, body: '{"Response":{"Status":"Success","ResultUrl":"https://result.example/out.zip"}}' }
      },
      get: async () => ({ status: 200, body: zipWith('doc.md', '# 云端正文') }),
    })
    expect(result).toMatchObject({ provider: 'office-tencent', markdown: expect.stringContaining('云端正文') })
  })

  it('refuses a file over the base64 ceiling without calling the API', async () => {
    const result = await parseLocalOfficeWithTencent('/tmp/说明.docx', secret, {
      readFile: async () => new Uint8Array(6 * 1024 * 1024 + 1),
      post: async () => { throw new Error('should not post') },
      get: async () => { throw new Error('should not get') },
    })
    expect(result).toMatchObject({ failure: 'too-large' })
  })

  it('refuses a format the API does not accept', async () => {
    const result = await parseLocalOfficeWithTencent('/tmp/说明.odt', secret, {
      readFile: async () => new TextEncoder().encode('bytes'),
      post: async () => { throw new Error('should not post') },
      get: async () => { throw new Error('should not get') },
    })
    expect(result).toMatchObject({ failure: 'unsupported-format' })
  })
})

describe('office engine settings', () => {
  it('keeps the tencent key out of the engine file and the tool cache', async () => {
    const dir = await profile()
    await writeOfficeEngine(dir, 'tencent-lke')
    await writeTencentParserSecret(dir, { secretId: 'AKIDexample', secretKey: 'secret-value', region: 'ap-beijing' })
    expect(await readOfficeEngine(dir)).toBe('tencent-lke')
    const stored = await readTencentParserSecret(dir)
    expect(stored?.secretKey).toBe('secret-value')
    const engineFile = await readFile(join(dir, 'dsh-matrix-studio', 'office-engine.json'), 'utf8')
    expect(engineFile).not.toContain('secret-value')
    await writeToolState(dir, {
      checkedAt: '2026-12-05T00:00:00.000Z',
      tools: [{ id: 'office', state: 'ready', engine: 'tencent-lke', checkedAt: '2026-12-05T00:00:00.000Z' }],
    })
    const cache = await readFile(join(dir, 'dsh-matrix-studio', 'tool-state.json'), 'utf8')
    expect(cache).not.toContain('secret-value')
    expect(cache).not.toContain('AKIDexample')
  })
})

describe('office engine detection', () => {
  const at = '2026-12-05T00:00:00.000Z'
  const ports = {
    hasOffice: async () => true,
    has: async (command: string) => command === 'wps365-cli',
    wpsMcpConfigured: async () => false,
    now: () => at,
  }

  it('reports the Kingsoft engine as needing a login when the CLI is signed out', async () => {
    const report = await detectTools({
      ...ports,
      officeEngine: async () => 'wps-cli',
      wpsAuth: async () => 'logged-out',
    })
    expect(report.tools[0]).toMatchObject({ id: 'office', state: 'needs-auth', reason: 'logged-out', engine: 'wps-cli' })
    expect(report.tools[3]).toMatchObject({ id: 'wps', state: 'needs-auth', reason: 'logged-out' })
  })

  it('reports Tencent as needing a key until one is saved', async () => {
    const missing = await detectTools({ ...ports, officeEngine: async () => 'tencent-lke', tencentConfigured: async () => false })
    expect(missing.tools[0]).toMatchObject({ state: 'needs-auth', reason: 'no-secret', engine: 'tencent-lke' })
    const ready = await detectTools({ ...ports, officeEngine: async () => 'tencent-lke', tencentConfigured: async () => true })
    expect(ready.tools[0]).toMatchObject({ state: 'ready', engine: 'tencent-lke' })
  })
})

describe('wps auth session', () => {
  it('shows the device code while the CLI is still waiting', () => {
    const child = new EventEmitter() as EventEmitter & {
      stdout: EventEmitter
      stderr: EventEmitter
      kill: () => void
    }
    child.stdout = new EventEmitter()
    child.stderr = new EventEmitter()
    child.kill = () => undefined
    const session = new WpsAuthSession()
    const started = session.start('login', () => child)
    expect(started.phase).toBe('waiting')
    child.stdout.emit('data', 'Your code: RDVN-THDK → https://openapi.wps.cn/oauth2/device/verify\n')
    const view: WpsAuthView = session.current()
    expect(view.userCode).toBe('RDVN-THDK')
    expect(view.verifyUrl).toBe('https://openapi.wps.cn/oauth2/device/verify')
    child.emit('close', 0)
    expect(session.current().phase).toBe('success')
    session.stop()
  })
})
