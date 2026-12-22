// Isolated DeepSeek Harness host for `pnpm run e2e:office`.
// Reads daily credentials only to copy them into the temporary DSH_HOME.
// Never writes the developer's daily profile.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { access, copyFile, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { homedir, tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const statePath = join(root, '.e2e-office-state.json')

export function defaultUserHome() {
  return process.env.DSH_HOME_USER || join(homedir(), '.dsh')
}

export async function resolveDshBin() {
  if (process.env.DSH_BIN) return process.env.DSH_BIN
  const pathDirs = (process.env.PATH ?? '').split(delimiter)
  for (const dir of pathDirs) {
    const candidate = join(dir, 'dsh')
    try {
      await access(candidate)
      return candidate
    } catch {
      // Continue searching PATH.
    }
  }
  const bundled = '/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh'
  try {
    await access(bundled)
    return bundled
  } catch {
    throw new Error('找不到 dsh。请安装 DeepSeek Harness，或设置 DSH_BIN。')
  }
}

async function freePort() {
  return await new Promise((resolve, reject) => {
    const server = createServer()
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : 0
      server.close(error => error ? reject(error) : resolve(port))
    })
    server.on('error', reject)
  })
}

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd ?? root,
      env: options.env ?? process.env,
      stdio: options.stdio ?? 'inherit',
    })
    if (options.filterPeerWarn) {
      const skipPeer = chunk => !/peerDependencies|peer dependencies|pnpm linked|linked in dependency|file:" protocol|might cause issues/.test(String(chunk))
      child.stdout?.on('data', chunk => { if (skipPeer(chunk)) process.stdout.write(chunk) })
      child.stderr?.on('data', chunk => { if (skipPeer(chunk)) process.stderr.write(chunk) })
    }
    child.on('error', reject)
    child.on('exit', (code, signal) => {
      if (code === 0) resolve()
      else reject(new Error(`${command} ${args.join(' ')} exited ${code ?? signal}`))
    })
  })
}

async function hashPath(path) {
  try {
    const info = await stat(path)
    if (info.isFile()) {
      const bytes = await readFile(path)
      return createHash('sha256').update(bytes).digest('hex')
    }
    if (!info.isDirectory()) return 'other'
    const names = (await readdir(path)).sort()
    const parts = []
    for (const name of names) {
      parts.push(`${name}:${await hashPath(join(path, name))}`)
    }
    return createHash('sha256').update(parts.join('\n')).digest('hex')
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') return 'missing'
    throw error
  }
}

export async function snapshotUserProfile(userHome = defaultUserHome()) {
  const profile = join(userHome, 'profiles', 'web')
  return {
    userHome,
    packageJson: await hashPath(join(profile, 'package.json')),
    cordis: await hashPath(join(profile, 'cordis.yml')),
    studioData: await hashPath(join(profile, 'dsh-matrix-studio')),
    credentials: await hashPath(join(userHome, '.credentials.yaml')),
    llm: await hashPath(join(userHome, 'llm-deepseek')),
  }
}

async function copyIfExists(from, to) {
  try {
    await access(from)
  } catch {
    return false
  }
  const info = await stat(from)
  if (info.isDirectory()) {
    await mkdir(to, { recursive: true })
    for (const name of await readdir(from)) await copyIfExists(join(from, name), join(to, name))
    return true
  }
  await mkdir(dirname(to), { recursive: true })
  await copyFile(from, to)
  return true
}

async function seedIsolatedCredentials(home) {
  const userHome = defaultUserHome()
  const copied = await copyIfExists(join(userHome, '.credentials.yaml'), join(home, '.credentials.yaml'))
  await copyIfExists(join(userHome, 'llm-deepseek'), join(home, 'llm-deepseek'))
  if (!copied) throw new Error('日常 DSH_HOME 没有 .credentials.yaml，无法跑真机对话改文档。')
}

async function waitForUrl(child, port, logFile) {
  const started = Date.now()
  let output = ''
  child.stdout?.on('data', chunk => {
    output += String(chunk)
    createWriteStream(logFile, { flags: 'a' }).end(chunk)
  })
  child.stderr?.on('data', chunk => {
    output += String(chunk)
    createWriteStream(logFile, { flags: 'a' }).end(chunk)
  })
  while (Date.now() - started < 60_000) {
    const match = output.match(/https?:\/\/127\.0\.0\.1:\d+\/?\?token=\S+/)
    if (match) return match[0].replace(/[)\].,]+$/, '')
    if (child.exitCode !== null) {
      throw new Error(`dsh web exited before becoming ready. See ${logFile}\n${output}`)
    }
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`)
      if (response.ok || response.status === 404 || response.status === 302) {
        return `http://127.0.0.1:${port}/`
      }
    } catch {
      // Host is still booting.
    }
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  throw new Error(`dsh web did not become ready. See ${logFile}\n${output}`)
}

export async function startOfficeHost() {
  const dsh = await resolveDshBin()
  const userSnapshot = await snapshotUserProfile()
  const home = await mkdtemp(join(tmpdir(), 'dsh-e2e-office-'))
  const artifacts = join(root, 'e2e-artifacts')
  await mkdir(artifacts, { recursive: true })
  const logFile = join(artifacts, 'dsh-web.log')
  await writeFile(logFile, '')

  await run('pnpm', ['run', 'build'])
  await seedIsolatedCredentials(home)
  const env = {
    ...process.env,
    DSH_HOME: home,
    PATH: `${join(root, 'node_modules', '.bin')}${delimiter}${process.env.PATH ?? ''}`,
  }
  await run(dsh, ['plugin', '--profile', 'web', 'add', root], {
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    filterPeerWarn: true,
  })

  const port = await freePort()
  const child = spawn(dsh, ['web', '--host', '127.0.0.1', '--port', String(port), '--no-open'], {
    cwd: root,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const url = await waitForUrl(child, port, logFile)
  const state = {
    url,
    home,
    pid: child.pid,
    logFile,
    artifacts,
    userSnapshot,
  }
  await writeFile(statePath, JSON.stringify(state, null, 2))
  return { ...state, child }
}

export async function stopOfficeHost() {
  let state
  try {
    state = JSON.parse(await readFile(statePath, 'utf8'))
  } catch {
    return
  }
  if (state.pid) {
    try { process.kill(state.pid, 'SIGTERM') } catch { /* already gone */ }
    await new Promise(resolve => setTimeout(resolve, 500))
    try { process.kill(state.pid, 'SIGKILL') } catch { /* already gone */ }
  }
  if (state.home) await rm(state.home, { recursive: true, force: true })
  await rm(statePath, { force: true })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--stop')) {
    await stopOfficeHost()
  } else {
    const started = await startOfficeHost()
    console.log(started.url)
  }
}
