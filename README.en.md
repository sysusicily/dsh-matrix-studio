# Matrix Studio

<p align="center">
  <a href="./README.md">中文</a> · <strong>English</strong>
</p>

<p align="center">
  <strong>A local document &amp; self-media creation workbench for <a href="https://www.deepseek.com/download/">DeepSeek Harness</a></strong>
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

**Matrix Studio (`dsh-matrix-studio`)** is a center-column plugin for [DeepSeek Harness](https://www.deepseek.com/download/). Chat on the left, edit your work on the right. Every work lives locally on this computer, so you can pick up right where you left off in any session.

Available today: **Workbench (HTML, Word `.docx`, PowerPoint `.pptx`)** and **Self-media / WeChat Official Account (Articles &amp; Image-Posts, syncing directly to the WeChat Draft Box)**.

## Features

### Workbench · HTML / Word / PowerPoint

- **HTML**: Generate a laid-out page in chat or open a local HTML file / web URL. Select a sentence, image, table, or card to revise only that part. Supports direct editing, source view, interactive preview, and single-file export.
- **Word (`.docx`)**: Start from a Chinese template or import an existing `.docx`. Revise locally while preserving charts, equations, and complex objects, then export a `.docx` that opens cleanly in Word or WPS.
- **PowerPoint (`.pptx`)**: Start from a 16:9 template or import an existing `.pptx`. Edit titles, bullets, tables, and images slide by slide, reorder slides, and export `.pptx`.
- **Shared**: Document list tracks generating, pending, and unread states, with undo, redo, and one-click version restore.

> Paginated preview, slide preview, and opening legacy `.doc` / `.ppt` files require the host Office engine. Editing and export still work without it.

### Self-media · WeChat Official Account (Articles &amp; Image-Posts)

- **WeChat Articles (`news`)**:
  - Reuses Workbench's host native conversation slot, surgical quote-to-chat editing, inline editing, and version rollback.
  - **Strict WeChat-compatible HTML**: Generated, edited, previewed, and pushed as inline-style whitelisted HTML (no `<style>`, `class`, or CSS variables left behind) for 1:1 draft fidelity.
  - **4 mobile reading typography templates**: Editorial Sage (default), Warm Paper, Minimalist Ink, and Tech Slate, with dual-ratio cover (`2.35:1` / `1:1`) support and automatic inline image upload.
  - **Built-in editorial &amp; compliance checks**: 80–150 char opening lead check, mobile paragraph guidance, and real-time Advertising Law extreme-word detection with one-click objective replacement.
- **WeChat Image-Posts / Tietu (`newspic`)**:
  - **1:1 official WeChat image-post editor layout**: horizontal 3:4 drag-sortable image strip + dashed upload dropzone, borderless title with live `x/20` counter (32-char hard guard), plain-text description with `#topic` chips, bottom 4-row native settings card (location / reward / comments / links), and live phone swipe preview.
  - **HTML/CSS card template engine + local image mixing**: 6 card archetypes × 3 visual skins rendered locally into crisp `1080×1440` PNGs via `sharp`, freely mixable with local JPG/PNG images (1–20 total).
  - **Strict plain-text description**: Automatically strips HTML and Markdown syntax, preserving plain text, newlines, Emoji, and `#hashtags` (≤1000 chars).
- **Multi-account &amp; in-place draft sync**:
  - Top-bar **Account Switcher Pill** and **`WeChat Settings`** 4-tab slide-over drawer (Accounts &amp; Credentials, Draft &amp; Typography Defaults, Editorial &amp; Compliance Rules, Material Sources). Works can be created offline before binding credentials.
  - Account-scoped Works Library with 4-state sync filtering (All / Drafting / Synced / Pending Update), search, and **one-click Article ↔ Image-Post conversion**.
  - Unified Preflight Push Gate: first push calls `draft/add`, subsequent updates call `draft/update` in place (with per-account `sha256` image caching and one-click recovery if the remote draft was deleted).

## Module status

| Domain | Status | Notes |
| --- | --- | --- |
| **Workbench** | Available | HTML / Word / PPT document creation |
| **Self-media** | Available | WeChat Official Account (Articles &amp; Image-Posts, Draft Box sync); Xiaohongshu placeholder coming soon |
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
2. Enter the direct `.tgz` link to the latest GitHub Release (**no local Git required**, works out of the box on Windows and macOS):
   ```text
   https://github.com/sysusicily/dsh-matrix-studio/releases/latest/download/dsh-matrix-studio.tgz
   ```
3. Click **Install** and wait for the download and load to finish.
4. After it succeeds, **Matrix Studio** appears in the left sidebar. Open it to use the center-column workbench.

> - Leave the install source on the default **official npm registry**; the direct `.tgz` link is fetched from GitHub by this machine.
> - For offline installation or slow GitHub downloads, download the `.tgz` package from [GitHub Releases](https://github.com/sysusicily/dsh-matrix-studio/releases/latest) and enter the local file path in **Add plugin**.
> - If Git is installed and on your system `PATH`, you can also install from the repository URL `https://github.com/sysusicily/dsh-matrix-studio`. On Windows machines without Git, repository URLs fail with `ERR_PNPM_GIT_RESOLVE_FAILED` — use the `.tgz` link or local `.tgz` file above instead.

#### Option B: Install from the command line

With a global `dsh` installed (the Web profile defaults to `web`; Desktop is fixed as `desktop`. Quit the desktop app completely before installing a Desktop plugin):

```bash
# From the latest GitHub Release direct link (recommended, no Git required)
dsh plugin --profile <profile> add https://github.com/sysusicily/dsh-matrix-studio/releases/latest/download/dsh-matrix-studio.tgz

# From a local tarball or source tree
dsh plugin --profile <profile> add ./dsh-matrix-studio.tgz
dsh plugin --profile <profile> add /path/to/dsh-matrix-studio

# From the GitHub repository (requires local Git)
dsh plugin --profile <profile> add github:sysusicily/dsh-matrix-studio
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
pnpm test           # Full Vitest: workbench plus Self-media (WeChat Articles & Image-Posts)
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
