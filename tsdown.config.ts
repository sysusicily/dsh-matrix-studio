/// <reference types="node" />
/**
 * Web client artifact. The host loads `exports["./client"]` as a classic script
 * and only accepts a `window.__ModuleLoader__.load` factory. `tsc` stays the
 * host and type build; this bundle is the browser entry. The two steps run
 * together from `scripts/build.mjs`.
 *
 * `checks.legacyCjs` stays off. tsdown warns whenever a CJS build targets
 * modern Node, assuming the package is a published library that should be ESM.
 * This file is the host factory (`require` in, `module.exports` out), so CJS
 * is the loader contract.
 */
import { readFileSync } from 'node:fs'
import { defineConfig } from 'tsdown'

const manifest = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { name: string }
const id = manifest.name

export default defineConfig({
  entry: { index: 'src/shell/index.ts' },
  outDir: 'lib/client',
  format: 'cjs',
  platform: 'browser',
  dts: false,
  minify: true,
  sourcemap: true,
  clean: false,
  checks: { legacyCjs: false },
  deps: {
    alwaysBundle: ['parse5', 'entities'],
    neverBundle: ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'],
  },
  outputOptions: {
    entryFileNames: 'index.js',
    banner(chunk) {
      const chunkName = chunk.isEntry ? '' : `chunk: ${JSON.stringify(chunk.fileName)}, `
      return `window.__ModuleLoader__.load({ id: ${JSON.stringify(id)}, ${chunkName}factory: (require) => {`
    },
    intro: 'var module = { exports: {} }; var exports = module.exports;',
    footer: 'return module.exports; } });',
  },
})
