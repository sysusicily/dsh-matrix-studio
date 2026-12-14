import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return path.endsWith('.ts') || path.endsWith('.tsx') ? [readFileSync(path, 'utf8')] : []
  })
}

/** Split a parameter list on top-level commas so generic types stay whole. */
function splitParameters(body: string): string[] {
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let index = 0; index < body.length; index += 1) {
    const char = body[index]
    if ('<({['.includes(char)) depth += 1
    else if ('>)}]'.includes(char)) depth -= 1
    else if (char === ',' && depth === 0) {
      parts.push(body.slice(start, index).trim())
      start = index + 1
    }
  }
  const tail = body.slice(start).trim()
  if (tail.length > 0) parts.push(tail)
  return parts
}

describe('plugin package', () => {
  it('pins the 0.2 host and registers the centre panel without a session', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as {
      engines: { dsh: string }
      dsh: { client: { platform: string } }
      peerDependencies: Record<string, string>
    }
    expect(pkg.engines.dsh).toBe('>=0.2.2-rc.5 <0.3.0')
    for (const name of [
      '@deepseek-ai/dsh-api-gateway',
      '@deepseek-ai/dsh-client-locale',
      '@deepseek-ai/dsh-client-ui-renderer',
      '@deepseek-ai/dsh-client-ui-slots',
      '@deepseek-ai/dsh-typert-protocol',
    ]) {
      expect(pkg.peerDependencies[name]).toContain('>=0.2.2-rc.5')
    }
    expect(pkg.peerDependencies['@deepseek-ai/cordis']).toContain('>=4.1.0 <4.2.0')
    expect(pkg.dsh.client.platform).toBe('web')
    const patch = readFileSync(join(process.cwd(), 'cordis.patch.yml'), 'utf8')
    expect(patch).toContain('id: dsh-matrix-studio')
    expect(patch).not.toContain('client')
    const host = readFileSync(join(process.cwd(), 'src/host/index.ts'), 'utf8')
    expect(host).toContain('export const inject = []')
    expect(host).not.toContain('sessions')
    const entry = readFileSync(join(process.cwd(), 'src/shell/index.ts'), 'utf8')
    expect(entry).toContain("export const inject = ['slots', 'locale', 'remote']")
    expect(entry).toContain("name: 'sidebar.panellist'")
    expect(entry).toContain("name: 'main'")
    expect(entry).toContain('PANEL_ID')
    expect(entry).not.toContain('conversation.view')
    // The panel still mounts with no chat session: a work's conversation is
    // minted on demand, and a host without the Session service only leaves the
    // work unbound instead of failing the create.
    expect(entry).toContain('createSession')
    expect(entry).toContain('MIRROR_SERVICES')
    const client = sources(join(process.cwd(), 'src/shell')).join('\n')
    expect(client).not.toMatch(/from ['"]\.\.\/host/)
    expect(client).not.toMatch(/node:(?:fs|http|https|net|child_process)/)
    const zh = readFileSync(join(process.cwd(), 'locale/zh.json'), 'utf8')
    const en = readFileSync(join(process.cwd(), 'locale/en.json'), 'utf8')
    expect(zh).toContain('矩阵工坊')
    expect(zh).toContain('第一个启用的领域')
    expect(en).toContain('Matrix Studio')
    expect(en).toContain('first enabled domain')
  })

  it('keeps every @Remote signature callable through the typert gateway', () => {
    // The gateway reads each @Remote method's source text and requires plain,
    // unique parameter names. A default, destructuring, or rest parameter makes
    // the method fail at call time with "must use unique identifier parameters",
    // which no direct unit call can observe.
    const host = readFileSync(join(process.cwd(), 'src/host/remote.ts'), 'utf8')
    const signatures = new Map<string, string[]>()
    for (const match of host.matchAll(/@Remote\s+(?:async\s+)?([$A-Z_a-z][$\w]*)\s*\(/gu)) {
      const name = match[1]!
      const open = match.index! + match[0].length - 1
      let depth = 0
      let close = -1
      for (let index = open; index < host.length; index += 1) {
        if (host[index] === '(') depth += 1
        else if (host[index] === ')') {
          depth -= 1
          if (depth === 0) {
            close = index
            break
          }
        }
      }
      expect(close, name).toBeGreaterThan(-1)
      const body = host.slice(open + 1, close)
      const parameters = splitParameters(body).map(part => {
        // Write the rule the way the gateway sees the emitted method: one bare,
        // unique name per slot. Type annotations are allowed in source, but a
        // default, destructuring, or rest parameter is rejected.
        expect(part, `${name} parameter`).not.toContain('=')
        expect(part.startsWith('{') || part.startsWith('...') || part.startsWith('['), `${name} parameter ${part}`).toBe(false)
        const identifier = /^([$A-Z_a-z][$\w]*)\s*(?::|$)/u.exec(part)?.[1]
        expect(identifier, `${name} parameter ${part}`).toBeTruthy()
        return identifier!
      })
      expect(new Set(parameters).size, `${name} unique parameters`).toBe(parameters.length)
      signatures.set(name, parameters)
    }
    expect(signatures.size).toBeGreaterThan(10)

    const wire = readFileSync(join(process.cwd(), 'src/shell/remote.ts'), 'utf8')
    for (const [name, parameters] of signatures) {
      const at = wire.indexOf(`method: '${name}'`)
      expect(at, `${name} descriptor`).toBeGreaterThan(-1)
      const open = wire.indexOf('parameters: [', at)
      const close = wire.indexOf(']', open)
      const declared = wire.slice(open, close).match(/wire: '/g)?.length ?? 0
      expect(declared, `${name} descriptor parameters`).toBe(parameters.length)
    }
  })
})
