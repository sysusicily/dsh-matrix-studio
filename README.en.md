# Matrix Studio

<p align="center">
  <a href="./README.md">中文</a> · <strong>English</strong>
</p>

<p align="center">
  <strong>A local-first AI writing and document collaboration workbench plugin for <a href="https://www.deepseek.com/download/">DeepSeek Harness</a></strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue.svg" alt="License: Apache-2.0"></a>
  <img src="https://img.shields.io/badge/Node.js-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/pnpm-%3E%3D11-F69220?logo=pnpm&logoColor=white" alt="pnpm">
  <img src="https://img.shields.io/badge/dsh-%3E%3D0.2.2--rc.5%20%3C0.3.0-4D6BFE" alt="DeepSeek Harness">
  <img src="https://img.shields.io/badge/TypeScript-7.1-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
</p>

---

**Matrix Studio (`dsh-matrix-studio`)** is a center-column workbench plugin for [DeepSeek Harness](https://www.deepseek.com/download/). It keeps a work and its AI conversation in the same view. Works are stored by domain under the current profile and outlive any single session — switch chats or start a new one, and you can keep iterating on the same piece, roll back versions, and finish multi-channel delivery.

## Features

### Workbench · Write documents (HTML)

- **Conversational writing and layout.** Describe what you want in natural language and get a structured, fully styled HTML document: covers, cards, metrics, callouts, tables, custom CSS, and inline SVG.
- **Precise local edits, in the page.** In the reader on the right, box-select text, click an image, a table (cell, row, column, or the whole table), or any visual block and add it to the conversation. The model replaces only the cited target. **Everything outside the selection is locked by the system and is not rewritten or dropped.**
- **In-place updates that do not jump.** Local rewrites, manual edits, and undo/redo update the reader as block-level DOM patches. Untouched nodes and the current scroll anchor stay put — no flash, no snap back to the top.
- **Direct edits and version history.** Change text on the page, host and replace images, view source, undo/redo at any time, or restore a past version. Export a self-contained single-file HTML when you are done.

## Module status

| Domain | Channel / capability | Status | Notes |
| --- | --- | --- | --- |
| **Workbench** | HTML document collaboration | Available | Drafting, cited local rewrites, manual edits, version history, standalone HTML export |
| **Workbench** | Word / PPT online editing | Planned | Not open yet |
| **Self-media** | WeChat Official Account / Xiaohongshu | Planned | Not open yet. Planned: multi-account management, material import, layout preview, and draft delivery |
| **Stocks** | — | Planned | Catalog entry is registered; the feature opens later |
| **Commerce** | — | Planned | Catalog entry is registered; the feature opens later |

## Typical uses

- **Long documents and illustrated proposals.** For proposals, manuals, product pages, or briefings, let the model produce the HTML layout first, then tune details by hand — or hand a paragraph, table column, card, or image to the model for a targeted revision. Export a standalone HTML file to share or print.
- **Many rounds, with a way back.** A work lives in the local profile, independent of one chat. Switch sessions and keep polishing the same document, and undo, redo, or restore any snapshot from version history.

## Requirements

| Dependency | Version |
| --- | --- |
| **DeepSeek Harness (`dsh`)** | `>=0.2.2-rc.5 <0.3.0` |
| **Node.js** | `^24.22.3` (24.x) or `>=26.13.1` |
| **pnpm** | `>=11` (this repo pins `11.28.5`) |

## Install

### Step 1: Install DeepSeek Harness

Download the official package for your platform from <https://www.deepseek.com/download/> (confirm the download host is `download.deepseek.com`):

| Platform | Package | Requirements |
| --- | --- | --- |
| **macOS** | `dsh-latest-macos-arm64.dmg` | Apple Silicon, macOS 13 or later |
| **Windows** | `dsh-latest-windows-x64.exe` | 64-bit Windows |

On first launch, follow the guide to set a DeepSeek API key (you can also fill it in later under **Settings → Models**) and choose a workspace.

> Prefer a CLI or web setup? On Node.js 24+, `npx @deepseek-ai/dsh web` starts the same workbench.

### Step 2: Install the Matrix Studio plugin

#### Option A: Install from the UI (recommended)

1. In the DeepSeek Harness left sidebar, open **Plugins**, then **Add plugin** at the top right.
2. Enter this repository:
   ```text
   https://github.com/sysusicily/dsh-matrix-studio
   ```
3. Click **Install** and wait for the download and load to finish.
4. After it succeeds, **Matrix Studio** appears in the left sidebar. Open it to use the center-column workbench.

> Leave the install source on the default **official npm registry**. GitHub URLs and direct `.tgz` links are fetched from this machine. If GitHub is unreachable, enter the package name `dsh-matrix-studio` instead.

#### Option B: Install from the command line

With a global `dsh` installed (the Web profile defaults to `web`; Desktop is fixed as `desktop`. Quit the desktop app completely before installing a Desktop plugin):

```bash
# From npm
dsh plugin --profile <profile> add dsh-matrix-studio

# From the GitHub repository
dsh plugin --profile <profile> add github:sysusicily/dsh-matrix-studio

# From a local source tree or a packed tarball
dsh plugin --profile <profile> add /path/to/dsh-matrix-studio
dsh plugin --profile <profile> add ./dsh-matrix-studio-<version>.tgz
```

From inside the host source tree (no global `dsh`):

```bash
pnpm dsh plugin --profile <profile> add /path/to/dsh-matrix-studio
```

## Uninstall and data directory

Quit the running Desktop app before uninstalling (on Web, refresh the page after uninstall):

```bash
dsh plugin --profile <profile> remove dsh-matrix-studio
# or, from the host source root:
pnpm dsh plugin --profile <profile> remove dsh-matrix-studio
```

Uninstalling the plugin does **not** delete saved works or local data. Data is stored by default at:

```text
$DSH_HOME/profiles/<profile>/dsh-matrix-studio/
```

To remove every work and setting, delete that directory yourself.

> **Security.** DeepSeek Harness plugins run locally with the current user's permissions. Confirm you trust the source before installing any third-party plugin.

## Architecture

The plugin is split into four layers, with a hard boundary between the host (Node.js) and the client shell (React / browser):

```text
dsh-matrix-studio/
├── modules.config.ts           # Level-1 catalog visibility (keep in sync with src/shell/modules.config.ts)
├── src/
│   ├── shared/                 # Cross-runtime models, contracts, and pure functions (domains, works, patches, HTML sanitize and render)
│   ├── modules/                # Domain registration and channel adapters
│   │   ├── office/             # Workbench and the document channel (channels/doc)
│   │   ├── media/              # Self-media and its channels (channels/wx, channels/xhs)
│   │   ├── stock/              # Stocks registration
│   │   ├── commerce/           # Commerce registration
│   │   └── index.ts            # Domain module index
│   ├── host/                   # Host services: work storage, tool registration, version transactions, materials, channel dispatch
│   └── shell/                  # Workbench UI: catalog, document reader, chat bridge, preview, settings
├── locale/                     # UI copy
├── tests/                      # Vitest unit and integration tests (Node + happy-dom)
├── lib/                        # Build output (host entry lib/host/index.js, client bundle lib/client/index.js)
├── scripts/                    # lib check and dsh-market submission script
└── docs/                       # Product and technical design notes
```

See [AGENT.md](AGENT.md) for how to add a module. That document is in Chinese.

## Local development

```bash
# 1. Install dependencies
pnpm install

# 2. Compile the host and the client bundle (output in lib/)
pnpm run build

# 3. Run the full test suite
pnpm test

# 4. Build and check that lib/ matches the expected layout
pnpm run check:lib

# 5. Pack a distributable .tgz (runs build first)
pnpm pack
```

## Submit to dsh-market

dsh-market does not take entries itself. The catalog comes from [awesome-dsh-plugin/awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin): one YAML file per plugin (`data/plugins/sysusicily__dsh-matrix-studio.yml`). After the PR merges, the site, `index.json`, and dsh-market usually pick it up within a day. Publishing to npm first is not required.

```bash
./scripts/submit-market.sh --dry-run   # Check the manifest and print the entry; do not touch remotes
./scripts/submit-market.sh             # fork → write the entry → push → open a PR
./scripts/submit-market.sh -y          # Skip the confirmation prompt
```

Prerequisites: `gh auth login`; run `pnpm run build`, commit `lib/`, and push. Review reads `main` on GitHub. The script checks `dsh.bundle`, that the repo is at least 1 day old, and the `dsh-plugin` topic, and adds the topic if it is missing. The default category is `docs`.

## Contributing

Issues and pull requests are welcome:

1. Fork the repository and branch from the main branch.
2. Add or update tests for your change, then run `pnpm test` and `pnpm run build` and keep both green.
3. If you touch catalog switches or add a module, follow the layout in [AGENT.md](AGENT.md).

## License

Released under the [Apache-2.0](LICENSE) license.
