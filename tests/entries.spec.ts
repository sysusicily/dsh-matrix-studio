import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { moduleEntries } from '../modules.config.ts'
import { DOMAIN_ORDER, moduleEntries as clientEntries, visibleDomainIds } from '../src/shell/entries.ts'

describe('level-1 entry config', () => {
  it('keeps the shell copy identical to the root table, in catalog order', () => {
    // The build ships whatever the root table says; the shell copy must agree
    // byte for byte, and the catalog draws only the entries that table turns on.
    expect(clientEntries).toEqual(moduleEntries)
    const on = DOMAIN_ORDER.filter(id => moduleEntries[id])
    expect(visibleDomainIds(DOMAIN_ORDER, moduleEntries)).toEqual(on)
  })

  it('opens the workbench and self-media in the product default build', () => {
    expect(moduleEntries).toEqual({
      media: true,
      stock: false,
      office: true,
      commerce: false,
    })
    expect(visibleDomainIds(DOMAIN_ORDER, moduleEntries)).toEqual(['office', 'media'])
  })

  it('draws only the entries a table turns on, in catalog order', () => {
    expect(visibleDomainIds(DOMAIN_ORDER, {
      media: true,
      stock: false,
      office: false,
      commerce: false,
    })).toEqual(['media'])
    expect(visibleDomainIds(DOMAIN_ORDER, {
      media: true,
      stock: false,
      office: true,
      commerce: false,
    })).toEqual(['office', 'media'])
    expect(visibleDomainIds(DOMAIN_ORDER, {
      media: false,
      stock: false,
      office: false,
      commerce: false,
    })).toEqual([])
  })

  it('is not read by the domain registry, channel adapters, or the host', () => {
    const files = [
      ...sourceFiles('src/shared/domain.ts'),
      ...sourceFiles('src/modules'),
      ...sourceFiles('src/host'),
    ]
    expect(files.length).toBeGreaterThan(3)
    for (const file of files) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/modules\.config/)
    }
  })
})

function sourceFiles(path: string): string[] {
  const stat = statSync(path)
  if (stat.isFile()) return path.endsWith('.ts') || path.endsWith('.tsx') ? [path] : []
  return readdirSync(path).flatMap(name => sourceFiles(join(path, name)))
}
