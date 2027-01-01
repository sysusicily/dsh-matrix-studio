<div align="center">
  <img src="./icon.svg" alt="Matrix Studio Logo" width="72" height="72" />
  <h1>Matrix Studio (<code>dsh-matrix-studio</code>)</h1>
  <p><strong>Chat on the left, surgically edit real HTML, Word (<code>.docx</code>), PowerPoint (<code>.pptx</code>), and WeChat Official Account articles &amp; image-posts on the right — 100% local, persistent across sessions, with 1-click WeChat Draft Box sync.</strong></p>

  <p>
    <a href="#-quick-start"><strong>Quick Start</strong></a> ·
    <a href="./README_CN.md">简体中文</a> ·
    <a href="https://github.com/sysusicily/dsh-matrix-studio/releases/latest">Latest Release</a> ·
    <a href="https://github.com/sysusicily/dsh-matrix-studio/issues">Report Bug</a> ·
    <a href="https://github.com/sysusicily/dsh-matrix-studio/discussions">Discussions</a>
  </p>

  <p>
    <a href="https://github.com/sysusicily/dsh-matrix-studio/stargazers"><img src="https://img.shields.io/github/stars/sysusicily/dsh-matrix-studio?style=flat-square" alt="Stars" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=flat-square" alt="License: Apache-2.0" /></a>
    <a href="https://www.npmjs.com/package/@sysusicily/dsh-matrix-studio"><img src="https://img.shields.io/npm/v/@sysusicily/dsh-matrix-studio?style=flat-square&color=0f8a6c" alt="npm version" /></a>
    <img src="https://img.shields.io/badge/DSH-%3E%3D0.2.2--rc.5%20%3C0.3.0-4D6BFE?style=flat-square" alt="DeepSeek Harness" />
    <img src="https://img.shields.io/badge/TypeScript-7.1-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 7.1" />
  </p>
</div>

<div align="center">
  <img src="./assets/demo.gif" alt="Matrix Studio 15s Demo — Select text on the right, quote-edit in chat on the left" width="100%" />
</div>

---

## ✨ Why Matrix Studio?

AI chat is great for first drafts, but painful when you need a real `.docx`, `.pptx`, or formatted WeChat Official Account post. **Matrix Studio (`dsh-matrix-studio`)** adds a persistent center-column workbench to **[DeepSeek Harness](https://www.deepseek.com/download/)**:

- 🎯 **Surgical Quote-to-Chat Edits**: Highlight a sentence, table row, card, or image on the right to revise *only* that piece in chat on the left—untouched content stays intact, with undo/redo and 1-click version restore.
- 📄 **Lossless HTML / Word / PowerPoint Round-Trip**: Create from templates or import existing `.docx` and `.pptx` files while preserving charts, equations, and complex objects; export clean Office files that open natively in Word and WPS.
- 📱 **WeChat Official Account Studio (`news` & `newspic`)**: Generates strict inline-style WeChat HTML (4 mobile skins, dual covers `2.35:1`/`1:1`, Advertising Law extreme-word checks) and renders `1080×1440` PNG image-post cards offline via `sharp` (6 card archetypes × 3 skins), with multi-account in-place Draft Box sync (`draft/add` → `draft/update` + `sha256` dedupe).
- 💾 **100% Local-First & Session-Independent**: Every work lives on your disk by domain—switch or start a new chat session anytime and pick up right where you left off.

```mermaid
flowchart LR
    L["Left: DSH Native Chat<br/>Prompt or Quote Selected Text / Table / Image"] <--> C["Center: Matrix Studio Workbench<br/>Local Persistent Works · Undo/Redo · Version History"]
    C --> W1["Office & Web<br/>HTML · Word (.docx) · PPT (.pptx)"]
    C --> W2["WeChat Articles (news)<br/>4 Mobile Skins · Compliance Check · Inline HTML"]
    C --> W3["WeChat Image-Posts (newspic)<br/>6 Card Archetypes × 3 Skins -> 1080×1440 PNG"]
    W2 & W3 --> WX["WeChat Official Account Draft Box<br/>Preflight Gate · In-Place draft/update · sha256 Dedupe"]
```

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/screenshots/en/02-workbench-editor.png" alt="Split Workbench — Quote-to-Chat Editing" width="100%" />
      <p align="center"><sub><strong>Split Workbench &amp; Quote-to-Chat Editing</strong> — highlight any block on the right, revise surgically on the left with version history (v4) &amp; export</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/screenshots/en/01-workbench-home.png" alt="Local Works Library" width="100%" />
      <p align="center"><sub><strong>Local Works Library</strong> — works persist locally across chat sessions with open/create controls</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/screenshots/en/03-wechat-studio.png" alt="WeChat Official Account Article Studio" width="100%" />
      <p align="center"><sub><strong>WeChat Article Studio</strong> — multi-account switcher, 4-state Draft Box sync filters &amp; 1-click Article ↔ Image-Post conversion</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/screenshots/en/05-wechat-settings-drawer.png" alt="WeChat 4-Tab Settings Drawer" width="100%" />
      <p align="center"><sub><strong>4-Tab WeChat Settings Drawer</strong> — Accounts &amp; Credentials, Draft &amp; Typography Defaults, Editorial Compliance &amp; Material Sources</sub></p>
    </td>
  </tr>
</table>

---

## 📊 Comparison

| Capability | Matrix Studio | Standard AI Chat (Copy-Paste) | Cloud Doc / WeChat Editors |
| :--- | :---: | :---: | :---: |
| **Surgical Quote-to-Chat Edits** | ✅ Highlight text, table, block, or image | ❌ Rewrites whole draft | ⚠️ Basic inline rewrites |
| **Native `.docx` & `.pptx` (Keep Charts/Equations)** | ✅ Real Office import & export | ❌ Markdown only | ⚠️ Lossy conversion |
| **100% Local Persistence Across Sessions** | ✅ Stored locally by domain | ❌ Buried in old chats | ❌ Cloud vendor lock-in |
| **WeChat Inline HTML + Compliance Check** | ✅ Zero `<style>`/`class` + 1-click fixes | ❌ Breaks formatting | ⚠️ Split across tools |
| **WeChat Image-Post (`1080×1440` PNG) Engine** | ✅ 6 templates × 3 skins offline (`sharp`) | ❌ Manual Canva/Figma | ❌ Extra paid SaaS |
| **Multi-Account In-Place Draft Sync** | ✅ `draft/add` → `draft/update` + `sha256` | ❌ Manual copy-paste | ⚠️ Creates duplicate drafts |

---

## 🚀 Quick Start

> **First time using DeepSeek Harness?** Download the official app from [deepseek.com/download](https://www.deepseek.com/download/) (macOS Apple Silicon `dsh-latest-macos-arm64.dmg` or 64-bit Windows `dsh-latest-windows-x64.exe`), or run a zero-install Web workbench with `npx @deepseek-ai/dsh web` (Node.js 24+).

### Option 1: Install from npm (Recommended — supports version list & updates in DSH UI)
```bash
# 1. Install by package name into DeepSeek Harness (unscoped `dsh-matrix-studio` also works)
dsh plugin --profile web add @sysusicily/dsh-matrix-studio

# 2. Launch DSH Web (for Desktop, quit the app completely first and use --profile desktop)
dsh web
```

### Option 2: Zero-CLI Install via DSH UI
1. In the DSH left sidebar, open **Plugins → Add plugin**.
2. Search/enter `@sysusicily/dsh-matrix-studio` (or `dsh-matrix-studio`, or the latest GitHub Release `.tgz` URL `https://github.com/sysusicily/dsh-matrix-studio/releases/latest/download/dsh-matrix-studio.tgz`) and click **Install**.
3. Open **Matrix Studio** from the left sidebar.

### Option 3: Direct GitHub Release `.tgz` Install (zero Git required)
```bash
dsh plugin --profile web add https://github.com/sysusicily/dsh-matrix-studio/releases/latest/download/dsh-matrix-studio.tgz
```

### Option 4: From Source (Local Development)
```bash
git clone https://github.com/sysusicily/dsh-matrix-studio.git
cd dsh-matrix-studio
pnpm install && pnpm run build
dsh plugin --profile web add "$(pwd)"
```

---

## ✨ Features

### Workbench · HTML / Word / PowerPoint
- **HTML**: Generate laid-out pages or open local HTML / web URLs; quote-edit any element, direct-edit inline, inspect source, preview interactively, and export a single file.
- **Word (`.docx`)**: Start from a Chinese template or import existing `.docx`; preserve charts, equations, and complex objects; export clean `.docx` for Word & WPS.
- **PowerPoint (`.pptx`)**: Start from a 16:9 template or import `.pptx`; refine titles, bullets, tables, and visuals slide by slide; reorder and export `.pptx`.
- **Shared**: Generating / pending / unread status tracking, undo/redo, and 1-click version restore. *(Paginated/slide preview and legacy `.doc`/`.ppt` opening require the host Office engine; editing & export work without it.)*

### Self-Media · WeChat Official Account (`news` & `newspic`)
- **WeChat Articles (`news`)**: Whitelisted inline-style HTML (zero `<style>`/`class`/CSS vars), 4 mobile skins (*Editorial Sage*, *Warm Paper*, *Minimalist Ink*, *Tech Slate*), dual covers (`2.35:1` / `1:1`), auto inline image upload, 80–150 char lead check, mobile paragraph hints, and Advertising Law extreme-word detection with 1-click objective replacement.
- **WeChat Image-Posts / Tietu (`newspic`)**: 1:1 official WeChat editor layout (drag-sortable 3:4 strip, borderless title with `x/20` counter & 32-char guard, strict plain-text description with `#topic` pills ≤1000 chars, 4-row settings card, phone swipe preview) + 6 HTML/CSS card archetypes × 3 skins rendered locally to `1080×1440` PNG via `sharp`, freely mixable with local JPG/PNG (1–20 images).
- **Multi-Account & In-Place Draft Sync**: Top-bar **Account Switcher Pill**, 4-tab **WeChat Settings** drawer (create offline before binding AppSecret), 4-state Works Library, **1-click Article ↔ Image-Post conversion**, and Preflight Push Gate (`draft/add` → `draft/update`, per-account `sha256` image dedupe, and deleted-draft rebuild).

---

## 🗺️ Roadmap

- [x] **Workbench**: HTML / Word (`.docx`) / PowerPoint (`.pptx`) creation, quote editing & version restore
- [x] **Self-Media (WeChat)**: Articles (`news`) & Image-Posts (`newspic`) with multi-account in-place Draft Box sync
- [ ] **Self-Media (Xiaohongshu)**: First-class channel support (placeholder registered)
- [ ] **Stocks & Commerce**: Dedicated domain workspaces (catalog entries registered)

See the [open issues](https://github.com/sysusicily/dsh-matrix-studio/issues) for a full list of proposed features and known issues.

<details>
<summary><strong>🛠️ Requirements, Uninstall, Acceptance Tests & Publishing</strong></summary>

Requirements: DeepSeek Harness `>=0.2.2-rc.5 <0.3.0` · Node.js `^24.22.3 || >=26.13.1` · pnpm `>=11` (pinned `11.28.5`).

```bash
# One-command dev loop (copy .env.example to .env and set DSH_REPO_DIR first)
cp .env.example .env
pnpm run start:web   # Build this plugin + launch local DSH Web directly
pnpm run dev:web     # Build this plugin + rebuild & launch local DSH Web

# Acceptance & testing
pnpm run accept      # Build -> check:lib -> test:office (HTML/Word/PPT regression)
pnpm test            # Full Vitest suite (Workbench + WeChat Articles & Image-Posts)
pnpm run e2e:office  # Chromium click-through on isolated DSH_HOME (E2E_OFFICE_HEADLESS=1 for headless)
pnpm pack            # Build local .tgz tarball

# Uninstall (data stays safe at $DSH_HOME/profiles/<profile>/dsh-matrix-studio/)
dsh plugin --profile <profile> remove @sysusicily/dsh-matrix-studio

# Publish to npm (auto-bumps patch version, typechecks, tests, builds, and dual-publishes scoped + unscoped)
./scripts/publish-npm.sh

# Submit to dsh-market (requires gh auth login & committed lib/)
./scripts/submit-market.sh --dry-run
./scripts/submit-market.sh
```

> Shared-surface changes (storage, reader, selection, versions, materials) must pass `pnpm run test:office` and `pnpm run accept`. Follow [AGENT.md](./AGENT.md) when modifying catalog switches or adding modules.

</details>

---

## 🤝 Contributing

Contributions are welcome and greatly appreciated!

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/amazing-feature`)
3. Keep `pnpm run accept` and `pnpm test` green (follow [AGENT.md](./AGENT.md) for new modules)
4. Commit your changes (`git commit -m 'feat: add amazing feature'`)
5. Push to the branch (`git push origin feat/amazing-feature`) and open a Pull Request

---

## 📄 License

Distributed under the [Apache License 2.0](./LICENSE).

---

<div align="center">
  If <strong>Matrix Studio</strong> saves you time, please consider giving it a ⭐️ on GitHub!
</div>
