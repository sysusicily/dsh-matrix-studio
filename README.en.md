# Matrix Studio

<p align="center">
  <a href="./README.md">中文</a> · <strong>English</strong>
</p>

<p align="center">
  <strong>A local document workbench for <a href="https://www.deepseek.com/download/">DeepSeek Harness</a></strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue.svg" alt="License: Apache-2.0"></a>
  <img src="https://img.shields.io/badge/version-0.2.1-4D6BFE" alt="Version 0.2.1">
  <img src="https://img.shields.io/badge/Node.js-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/pnpm-%3E%3D11-F69220?logo=pnpm&logoColor=white" alt="pnpm">
  <img src="https://img.shields.io/badge/dsh-%3E%3D0.2.2--rc.5%20%3C0.3.0-4D6BFE" alt="DeepSeek Harness">
  <img src="https://img.shields.io/badge/TypeScript-7.1-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
</p>

---

**Matrix Studio (`dsh-matrix-studio`)** is a center-column plugin for [DeepSeek Harness](https://www.deepseek.com/download/). Chat on the left, edit the document on the right. Documents stay on this computer, so you can keep going in a new session.

You can write **HTML, Word (`.docx`), and PowerPoint (`.pptx`)**.

## Features

### HTML

- Generate a laid-out page in chat, or open a local HTML file or a web URL.
- Select a sentence, image, table, or card, and ask the model to change only that part.
- Edit text, replace images, view source, and export a single HTML file. Pages with scripts can be previewed and picked interactively.

### Word

- Start from a Chinese template, or import an existing `.docx`.
- Select content in the reader and revise it locally. Charts, equations, and similar objects stay as they are.
- Export a `.docx` that still opens in Word or WPS.

### PowerPoint

- Start from a 16:9 Chinese template, or import an existing `.pptx`.
- Revise titles, bullets, tables, and images slide by slide. Add, remove, or reorder slides.
- Export a `.pptx` that still opens in PowerPoint or WPS.

### Shared

- The document list shows which pieces are generating, waiting for confirmation, or ready to review.
- Undo, redo, and restore earlier versions.

Paginated preview, slide preview, and opening legacy `.doc` / `.ppt` files need the host Office engine. Editing and export still work without it.

## Module status

| Domain | Status | Notes |
| --- | --- | --- |
| **Workbench** | Available | HTML / Word / PPT documents |
| **Self-media** | Planned | WeChat Official Account, Xiaohongshu |
| **Stocks** | Planned | Catalog entry is registered |
| **Commerce** | Planned | Catalog entry is registered |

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

```text
dsh-matrix-studio/
├── modules.config.ts           # Level-1 catalog switches (keep in sync with src/shell/modules.config.ts)
├── src/
│   ├── shared/                 # Shared models and pure functions
│   ├── modules/                # Domain registration and channel adapters
│   │   ├── office/             # Workbench: HTML / Word / PPT
│   │   ├── media/              # Self-media: WeChat, Xiaohongshu
│   │   ├── stock/              # Stocks
│   │   ├── commerce/           # Commerce
│   │   └── index.ts
│   ├── host/                   # Host: storage, tools, versions, materials
│   │   ├── docx/               # Word read/write
│   │   └── pptx/               # PPT read/write
│   └── shell/                  # UI
├── locale/                     # Copy
├── tests/                      # Tests
├── lib/                        # Build output
├── scripts/                    # Build checks and market submission
└── docs/                       # Local design notes (not committed)
```

See [AGENT.md](AGENT.md) for how to add a module. That document is in Chinese.

## Local development

```bash
pnpm install
pnpm run build
pnpm test
pnpm run check:lib
pnpm pack
```

## Acceptance

Run these from the repository root:

```bash
pnpm run accept     # Build, check lib/, then run the workbench document suite
pnpm test           # Full Vitest: workbench plus implemented media that is hidden by default
pnpm run e2e:office # Default workbench click-through on an isolated host: HTML / Word / PPT
```

`pnpm run accept` runs `pnpm run build`, `pnpm run check:lib`, and `pnpm run test:office` in order, and fails if any step fails. `test:office` covers HTML, Word, and PPT storage, tools, reading, selection, versions, and export. It does not include `tests/office-parse.spec.ts`, which belongs to WeChat source parsing. `pnpm run e2e:office` starts the host with an isolated `DSH_HOME`, opens a Chromium window, and clicks through the default workbench: create, import, text selection, table/block/image quotes, manual edit, undo, version restore, and export. Agent document edits wait until the turn finishes, then check that the requested content changed and untouched text stayed, including selection chrome, quote chips, and quote marks on the sent bubble. CI, or `E2E_OFFICE_HEADLESS=1`, runs headless.

Shared-surface changes (storage, reader, selection, versions, materials) must pass `pnpm run test:office` and `pnpm run accept` first. If functional checks are red, `doc-perf-bench` timings cannot be used as a pass.

## Submit to dsh-market

The catalog comes from [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin). After the PR merges, it is usually listed within a day.

```bash
./scripts/submit-market.sh --dry-run   # Check only
./scripts/submit-market.sh             # Open a PR
./scripts/submit-market.sh -y          # Skip confirmation
```

Prerequisites: `gh auth login`, then build and commit `lib/`. The default category is `docs`.

## Contributing

1. Fork the repository and branch from the main branch.
2. Add or update tests, and keep `pnpm test` and `pnpm run build` green.
3. If you change catalog switches or add a module, follow [AGENT.md](AGENT.md).

## License

Released under the [Apache-2.0](LICENSE) license.
