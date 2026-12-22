// Host emit (`tsc`) and the browser bundle (`tsdown`) do not depend on each
// other: tsdown reads `src/shell` directly and writes `lib/client`. Run them
// together so a full build is bounded by the slower step.
import { spawn } from 'node:child_process'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const env = {
  ...process.env,
  PATH: `${join(root, 'node_modules', '.bin')}${delimiter}${process.env.PATH ?? ''}`,
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      env,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })
    child.on('error', reject)
    child.on('exit', (code, signal) => {
      if (code === 0) {
        resolve()
        return
      }
      reject(new Error(`${command} ${args.join(' ')} exited ${code ?? signal}`))
    })
  })
}

const results = await Promise.allSettled([
  run('tsc', ['-p', 'tsconfig.json']),
  run('tsdown', []),
])

const failed = results.filter(result => result.status === 'rejected')
if (failed.length > 0) {
  for (const result of failed) console.error(result.reason)
  process.exit(1)
}
