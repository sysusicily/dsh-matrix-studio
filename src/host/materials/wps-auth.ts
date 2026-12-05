/**
 * One Kingsoft device-code login at a time.
 *
 * `auth login --device` and `config init` block until the browser flow finishes.
 * The page reads the code from here while the process is still waiting.
 */
import { spawn } from 'node:child_process'
import type { WpsAuthView } from '../../shared/office.js'
import { parseWpsAuthOutput } from './office-wps.js'

const AUTH_BUDGET_MS = 11 * 60 * 1000

type AuthAction = 'bind' | 'login'

interface AuthChild {
  stdout: NodeJS.EventEmitter
  stderr: NodeJS.EventEmitter
  kill: () => void
  on(event: 'close', listener: (code: number | null) => void): void
  on(event: 'error', listener: (error: Error) => void): void
}

export class WpsAuthSession {
  private child: AuthChild | undefined
  private view: WpsAuthView = { phase: 'idle' }
  private timer: ReturnType<typeof setTimeout> | undefined

  current(): WpsAuthView {
    return { ...this.view }
  }

  /** Replace any login already in progress. The previous process is stopped. */
  start(action: AuthAction, spawnChild: (args: string[]) => AuthChild = defaultSpawn): WpsAuthView {
    this.stop()
    const args = action === 'bind' ? ['config', 'init'] : ['auth', 'login', '--device']
    const child = spawnChild(args)
    this.child = child
    this.view = { phase: 'waiting', action }
    let output = ''
    const take = (chunk: Buffer | string): void => {
      output += typeof chunk === 'string' ? chunk : chunk.toString('utf8')
      if (this.child !== child || this.view.phase !== 'waiting') return
      this.view = { phase: 'waiting', action, ...parseWpsAuthOutput(output) }
    }
    child.stdout.on('data', take)
    child.stderr.on('data', take)
    child.on('close', code => {
      if (this.child !== child) return
      const parsed = parseWpsAuthOutput(output)
      this.view = code === 0
        ? { phase: 'success', action, ...parsed }
        : { phase: 'failed', action, ...parsed, reason: /expir/i.test(output) ? 'expired' : 'failed' }
      this.child = undefined
      this.clearTimer()
    })
    child.on('error', () => {
      if (this.child !== child) return
      this.view = { phase: 'failed', action, reason: 'failed' }
      this.child = undefined
      this.clearTimer()
    })
    this.timer = setTimeout(() => { child.kill() }, AUTH_BUDGET_MS)
    this.timer.unref?.()
    return this.current()
  }

  stop(): void {
    this.clearTimer()
    this.child?.kill()
    this.child = undefined
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer)
    this.timer = undefined
  }
}

function defaultSpawn(args: string[]): AuthChild {
  return spawn('wps365-cli', args, { stdio: ['ignore', 'pipe', 'pipe'] }) as unknown as AuthChild
}
