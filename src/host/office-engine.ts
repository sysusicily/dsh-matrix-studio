/**
 * The profile's choice of local Office parser.
 *
 * The file holds the engine name only. Tencent keys stay in the secret file.
 */
import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { isOfficeEngine, type OfficeEngine } from '../shared/office.js'
import { officeEngineFile } from './profile.js'

const FILE_MODE = 0o600

/** `host` when the file is missing or does not name an engine. */
export async function readOfficeEngine(profileDir: string): Promise<OfficeEngine> {
  try {
    const text = await readFile(officeEngineFile(profileDir), 'utf8')
    const parsed = JSON.parse(text) as { engine?: unknown }
    if (typeof parsed.engine === 'string' && isOfficeEngine(parsed.engine)) return parsed.engine
  } catch {
    // A missing file is the host engine, which is what profiles had before this choice existed.
  }
  return 'host'
}

export async function writeOfficeEngine(profileDir: string, engine: OfficeEngine): Promise<void> {
  const path = officeEngineFile(profileDir)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, `${JSON.stringify({ engine })}\n`, { mode: FILE_MODE })
  await chmod(path, FILE_MODE)
}
