<div align="center">
  <img src="./icon.svg" alt="矩阵工坊 Logo" width="72" height="72" />
  <h1>矩阵工坊 (<code>dsh-matrix-studio</code>)</h1>
  <p><strong>左边对话、右边改稿的 DeepSeek Harness 本地创作工作台 —— 划词精修 HTML、Word (<code>.docx</code>)、PPT (<code>.pptx</code>) 与微信公众号文章/贴图，作品落盘本机、跨会话续写，一键直推微信草稿箱。</strong></p>

  <p>
    <a href="#-快速开始"><strong>快速开始</strong></a> ·
    <a href="./README.md">English</a> ·
    <a href="https://github.com/sysusicily/dsh-matrix-studio/releases/latest">最新 Release</a> ·
    <a href="https://github.com/sysusicily/dsh-matrix-studio/issues">反馈 Bug</a> ·
    <a href="https://github.com/sysusicily/dsh-matrix-studio/discussions">社区讨论</a>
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
  <img src="./assets/demo.gif" alt="矩阵工坊 15 秒核心演示：右边划词选中，左边对话精准局改" width="100%" />
</div>

---

## ✨ 为什么选择矩阵工坊？

AI 聊天适合起草，但真要改出可交付的 Word、PPT 或排版精致的公众号图文，反复复制粘贴非常折磨。**矩阵工坊 (`dsh-matrix-studio`)** 为 **[DeepSeek Harness](https://www.deepseek.com/download/)** 装上常驻中栏工作台：

- 🎯 **划词精准局部改稿（指哪改哪）**：右边选中一段文字、一行表格、一个区块或一张图，左边只改选中的那一块，未点名原文纹丝不动；支持撤销、重做与历史版本一键回滚。
- 📄 **原生 HTML / Word / PPT 双向无损编辑**：从模板新建或导入 `.docx` / `.pptx`，保留图表公式等复杂对象，导出仍为原生 Office 文件，Word / WPS 直接打开。
- 📱 **公众号文章 + 贴图专业创作室**：文章全程微信兼容内联 HTML（4 套手机皮肤、双封面 `2.35:1`/`1:1`、广告法极限词体检一键替换）；贴图内置 6 类卡片 × 3 套皮肤本地 `sharp` 渲染 `1080×1440` 高清 PNG，支持多账号草稿箱原地更新（`draft/add` → `draft/update` + `sha256` 图片去重）。
- 💾 **100% 本地优先，跨会话续写**：作品按领域存在本机，换一场新会话也能接着改，彻底告别云端绑定。

```mermaid
flowchart LR
    L["左栏：DSH 原生对话<br/>输入需求或划词引用段落 / 表格 / 图片"] <--> C["中栏：矩阵工坊本地工作台<br/>作品跨会话持久化 · 撤销重做 · 历史版本"]
    C --> W1["工作台文档<br/>HTML · Word (.docx) · PPT (.pptx)"]
    C --> W2["公众号文章 (news)<br/>4 套排版皮肤 · 广告法体检 · 微信内联 HTML"]
    C --> W3["公众号贴图 (newspic)<br/>6 类卡片 × 3 套皮肤 → 1080×1440 PNG"]
    W2 & W3 --> WX["微信公众号草稿箱<br/>Preflight 预检 · 原地 draft/update · sha256 去重"]
```

---

## 📸 界面预览

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/screenshots/zh/02-workbench-editor.png" alt="左聊右改与划词精准引用" width="100%" />
      <p align="center"><sub><strong>左聊右改与划词精准引用</strong> —— 右边选中局部区块，左边对话只改选中部分，支持版本历史（v4）与一键导出</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/screenshots/zh/01-workbench-home.png" alt="本地工作台文档库" width="100%" />
      <p align="center"><sub><strong>本地工作台文档库</strong> —— 作品落盘本机、跨会话续写，支持打开本地文件或模板新建</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/screenshots/zh/03-wechat-studio.png" alt="微信公众号文章创作室" width="100%" />
      <p align="center"><sub><strong>公众号文章创作</strong> —— 多账号切换、4 态草稿箱筛选与一键「文章 ↔ 贴图」互转</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/screenshots/zh/04-wechat-config.png" alt="微信公众号贴图创作" width="100%" />
      <p align="center"><sub><strong>公众号贴图创作（<code>newspic</code>）</strong> —— 无需绑定 AppSecret 即可离线起草卡片与图文混排</sub></p>
    </td>
  </tr>
</table>

<div align="center">
  <img src="./assets/screenshots/zh/05-wechat-settings-drawer.png" alt="公众号 4-Tab 设置抽屉" width="100%" />
  <p><sub><strong>公众号 4-Tab 设置抽屉</strong> —— 统一管理多账号凭据、草稿排版默认、写作合规规则与素材源状态</sub></p>
</div>

---

## 📊 方案对比

| 能力维度 | 矩阵工坊 | 普通 AI 对话框（复制粘贴） | 在线排版 / 云端编辑器 |
| :--- | :---: | :---: | :---: |
| **划词精准局部改稿（指哪改哪）** | ✅ 选中文字/表格/区块/图片单独改 | ❌ 整篇重写极易改坏其他段落 | ⚠️ 仅基础局部润色 |
| **原生 `.docx` / `.pptx` 导入导出** | ✅ 保留图表公式，Word/WPS 无缝打开 | ❌ 仅输出 Markdown | ⚠️ 格式转换易错位 |
| **100% 本地持久化，换会话接着改** | ✅ 按领域存本机，不绑定单一对话 | ❌ 作品埋没在旧对话 | ❌ 强绑定云端账号 |
| **微信内联 HTML + 广告法体检** | ✅ 零 `<style>`/`class` + 一键客观替换 | ❌ 粘贴进微信后台样式全乱 | ⚠️ 排版与合规割裂 |
| **公众号贴图 (`1080×1440` PNG) 引擎** | ✅ 6 类卡片 × 3 套皮肤本地 `sharp` 渲染 | ❌ 手动做图再拼接 | ❌ 额外付费 SaaS |
| **多账号草稿箱原地更新** | ✅ 首推 `draft/add`、再推 `draft/update` + `sha256` | ❌ 每次修改重贴一份 | ⚠️ 生成大量重复草稿 |

---

## 🚀 快速开始

> **还没装 DeepSeek Harness？** 前往官网 <https://www.deepseek.com/download/> 下载（macOS Apple Silicon 选 `dsh-latest-macos-arm64.dmg`，64 位 Windows 选 `dsh-latest-windows-x64.exe`），或在 Node.js 24+ 下运行 `npx @deepseek-ai/dsh web` 免安装启动 Web 版。

### 方式 1：npm 包名直装（推荐，支持在 DSH 插件页查看版本与更新）
```bash
# 1. 按包名安装到 DeepSeek Harness（也支持不带 scope 的 dsh-matrix-studio）
dsh plugin --profile web add @sysusicily/dsh-matrix-studio

# 2. 启动 DSH Web（Desktop 用户请先完全退出桌面端，再使用 --profile desktop 安装）
dsh web
```

### 方式 2：DSH 图形界面零命令行安装
1. 在 DeepSeek Harness 左侧栏点击 **插件 → 添加插件**。
2. 输入 `@sysusicily/dsh-matrix-studio`（或 `dsh-matrix-studio`，或粘贴最新 GitHub Release `.tgz` 直链 `https://github.com/sysusicily/dsh-matrix-studio/releases/latest/download/dsh-matrix-studio.tgz`）并点击 **安装**。
3. 完成后在左侧栏点击 **矩阵工坊** 即可开始创作。

### 方式 3：GitHub Release `.tgz` 直装（免 Git）
```bash
dsh plugin --profile web add https://github.com/sysusicily/dsh-matrix-studio/releases/latest/download/dsh-matrix-studio.tgz
```

### 方式 4：从源码本地构建安装
```bash
git clone https://github.com/sysusicily/dsh-matrix-studio.git
cd dsh-matrix-studio
pnpm install && pnpm run build
dsh plugin --profile web add "$(pwd)"
```

---

## ✨ 核心特性

### 工作台 · HTML / Word / PPT
- **HTML**：对话生成排版页面或打开本地 HTML / 网页链接；选中任意元素局部改稿，支持人工直改、源码查看、交互预览与单文件导出。
- **Word（`.docx`）**：从中文模板新建或导入已有 `.docx`，保留图表公式等复杂对象，导出仍为 `.docx`。
- **PPT（`.pptx`）**：从 16:9 中文模板新建或导入 `.pptx`，按页精修标题、要点、表格与配图，支持增删调序并导出 `.pptx`。
- **共通能力**：文档列表展示生成中 / 待确认 / 待查看状态，支持撤销、重做与历史版本一键恢复。*（分页/幻灯片预览及旧版 `.doc`/`.ppt` 打开需要宿主 Office 引擎；无引擎时编辑与导出仍正常可用。）*

### 自媒体 · 公众号（文章创作 & 贴图创作）
- **公众号文章（`news`）**：全程微信兼容内联样式 HTML（零 `<style>`/`class`/CSS 变量残留），4 套手机排版皮肤（清雅森绿 / 暖纸人文 / 杂志黑白 / 科技蓝调），双封面（`2.35:1` / `1:1`）与正文内联图自动上传，导语 80–150 字校验、短段提示及广告法极限词实时体检与一键客观化替换。
- **公众号贴图（`newspic`）**：1:1 对齐微信官方贴图布局（3:4 拖拽排序图条、无框标题 `x/20` 提醒与 32 字硬上限、自动剥离 Markdown/HTML 的纯文本描述与 `#话题` ≤1000 字、底部四行设置卡与手机滑屏预览），内置 6 类卡片模板 × 3 套视觉皮肤本地 `sharp` 渲染 `1080×1440` PNG，可与本地 JPG/PNG 自由混排（1–20 张）。
- **多账号与草稿箱原地更新**：顶栏账号切换胶囊 + 4-Tab 公众号设置抽屉（未绑 AppSecret 也可离线创作），4 态作品库、**文章 ↔ 贴图一键互转**，统一 Preflight 预检门（`draft/add` → `draft/update` 原地更新、按账号 `sha256` 图片去重、远端草稿已删一键重建）。

---

## 🗺️ 路线图

- [x] **工作台**：HTML / Word (`.docx`) / PPT (`.pptx`) 本地文档创作、划词局改与版本回滚
- [x] **自媒体（公众号）**：文章（`news`）与贴图（`newspic`）创作，多账号草稿箱原地同步
- [ ] **自媒体（小红书）**：渠道接入上线（一级占位已就绪）
- [ ] **股票 / 电商领域**：独立领域工作台（目录入口已登记）

查看 [open issues](https://github.com/sysusicily/dsh-matrix-studio/issues) 了解完整需求列表与讨论。

<details>
<summary><strong>🛠️ 环境要求、卸载、验收测试与发布</strong></summary>

环境要求：DeepSeek Harness `>=0.2.2-rc.5 <0.3.0` · Node.js `^24.22.3 || >=26.13.1` · pnpm `>=11`（锁定 `11.28.5`）。

```bash
# 一键编译本插件并拉起本地 DSH Web（先配好 .env 中的 DSH_REPO_DIR）
cp .env.example .env
pnpm run start:web   # 编译本插件 + 直接启动本地 DSH Web
pnpm run dev:web     # 编译本插件 + 重新编译并启动本地 DSH Web

# 验收与测试
pnpm run accept      # 构建 → check:lib → 工作台文档回归 (test:office)
pnpm test            # 全量 Vitest（工作台 + 公众号文章/贴图）
pnpm run e2e:office  # 隔离 DSH_HOME 真机 Chromium 验收（E2E_OFFICE_HEADLESS=1 可无头运行）
pnpm pack            # 打本地 .tgz 安装包

# 卸载（本地作品保留在 $DSH_HOME/profiles/<profile>/dsh-matrix-studio/）
dsh plugin --profile <profile> remove @sysusicily/dsh-matrix-studio

# 一键发布到 npm（自动递增 patch 版本、类型检查、测试、构建，并同步推送带/不带 scope 双包）
./scripts/publish-npm.sh

# 推送到 dsh-market（前置 gh auth login 并提交 lib/）
./scripts/submit-market.sh --dry-run
./scripts/submit-market.sh
```

> 共享面（存储、阅读器、选区、版本、素材）改动须先通过 `pnpm run test:office` 与 `pnpm run accept`；修改目录开关或新增模块时请遵循 [AGENT.md](./AGENT.md)。

</details>

---

## 🤝 参与贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feat/amazing-feature`)
3. 保证 `pnpm run accept` 与 `pnpm test` 全绿（新增模块请遵循 [AGENT.md](./AGENT.md)）
4. 提交改动 (`git commit -m 'feat: add amazing feature'`)
5. 推送分支 (`git push origin feat/amazing-feature`) 并提 PR

---

## 📄 开源协议

本项目基于 [Apache License 2.0](./LICENSE) 开源。

---

<div align="center">
  如果 <strong>矩阵工坊</strong> 让你的文档与公众号创作效率翻倍，欢迎点一颗 ⭐️ Star 支持一下！
</div>
