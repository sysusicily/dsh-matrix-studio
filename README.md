# 矩阵工坊 (Matrix Studio)

<p align="center">
  <strong>中文</strong> · <a href="./README.en.md">English</a>
</p>

<p align="center">
  <strong>面向 <a href="https://www.deepseek.com/download/">DeepSeek Harness</a> 的本地文档与自媒体创作工作台</strong>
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

**矩阵工坊 (`dsh-matrix-studio`)** 是 [DeepSeek Harness](https://www.deepseek.com/download/) 的中栏插件。左边对话，右边改稿；作品存在本机，换一场会话也能接着改。

当前已开放 **工作台（HTML、Word `.docx`、PPT `.pptx`）** 与 **自媒体 / 公众号（文章创作、贴图创作，直推微信公众号草稿箱）**。

## 核心特性

### 工作台 · HTML / Word / PPT

- **HTML**：对话生成带排版的页面或打开本地 HTML / 网页链接；选中文字、图片、表格或卡片局部修改；支持人工直改、源码查看、交互预览与单文件导出。
- **Word（`.docx`）**：从中文模板新建或导入已有 `.docx`；阅读页选中内容局部改稿，图表公式等复杂对象保持原样；导出仍为 `.docx`，Word / WPS 无缝打开。
- **PPT（`.pptx`）**：从 16:9 中文模板新建或导入已有 `.pptx`；按页精修标题、要点、表格与配图，支持增删调序；导出仍为 `.pptx`。
- **共通能力**：文档列表展示生成/待确认/待查看状态，支持撤销、重做与历史版本一键恢复。

> 分页预览、幻灯片预览以及打开旧版 `.doc` / `.ppt` 需要宿主提供 Office 引擎；没有该引擎时，编辑与导出仍正常可用。

### 自媒体 · 公众号（文章创作 & 贴图创作）

- **公众号文章（`news`）**：
  - 复用工作台宿主原生对话、划词精准引用（指哪改哪）、双击直改与版本历史一键回滚。
  - **全程微信兼容 HTML**：生成、编辑、预览到推送统一为内联样式 HTML（严格白名单净化，零 `<style>`/`class`/CSS 变量残留），所见即所推。
  - **4 套手机阅读排版模版**：清雅森绿（默认）、暖纸人文、杂志黑白、科技蓝调，一键切换字体、字号、行高、段距与引用风格，支持双封面（`2.35:1` / `1:1`）与正文内联图自动上传。
  - **内置写作规范与广告法体检**：导语 80–150 字校验、手机短段提示、广告法极限词（如 `最`、`第一`、`顶级`、`国家级`、`唯一`、`首选`、`绝对`、`100%` 等）实时检测与一键客观化替换。
- **公众号贴图（`newspic`）**：
  - **1:1 对齐微信官方贴图模版**：顶部 3:4 拖拽排序图片条 + `选择或拖拽图片到此处`、无框标题（`x/20` 实时提醒、32 字硬上限拦截）、纯文本描述与 `#话题` 胶囊、底部「位置 / 赞赏 / 留言 / 链接」四行设置卡及手机滑屏预览。
  - **HTML/CSS 卡片模板引擎 + 本地图混排**：内置 6 类信息卡模板 × 3 套视觉皮肤，离线原生渲染 `1080×1440` 高清 PNG，支持与本地 JPG/PNG 截图自由混排（1–20 张）。
  - **纯文本描述铁律**：自动剥离 HTML / Markdown 标记，仅保留纯文字、换行、Emoji 与 `#话题`（≤1000 字）。
- **多账号管理与草稿箱原地更新**：
  - 顶栏内置 **账号切换胶囊** 与 **`⚙️ 公众号设置`** 4-Tab 抽屉（账号与凭据 / 草稿与排版默认 / 写作与合规规则 / 素材源状态），未绑定 AppSecret 也能先离线创作。
  - 按账号隔离的作品库支持 4 态筛选（全部 / 创作中 / 已推草稿箱 / 有待更新）、搜索以及 **文章 ↔ 贴图一键互转**。
  - 统一 Preflight 推草稿预检门：首次推送调 `draft/add`，修改后再推自动调 `draft/update` 原地更新原草稿（带按账号图片 `sha256` 哈希缓存去重与原草稿已删一键重建兜底）。

## 模块状态

| 领域 | 状态 | 说明 |
| --- | --- | --- |
| **工作台** | ✅ 已开放 | HTML / Word / PPT 文档创作 |
| **自媒体** | ✅ 已开放 | 公众号（文章创作 / 贴图创作，直推草稿箱）；小红书暂留一级占位，即将上线 |
| **股票** | 🚧 规划中 | 入口已登记 |
| **电商** | 🚧 规划中 | 入口已登记 |

## 环境要求

| 依赖项 | 版本要求 |
| --- | --- |
| **DeepSeek Harness (`dsh`)** | `>=0.2.2-rc.5 <0.3.0` |
| **Node.js** | `^24.22.3`（24.x）或 `>=26.13.1` |
| **pnpm** | `>=11`（本仓库锁定 `11.28.5`） |

## 快速安装

### 第一步：安装 DeepSeek Harness

前往官网下载页 <https://www.deepseek.com/download/> 获取对应平台的官方安装包（请确认下载域名为 `download.deepseek.com`）：

| 平台 | 安装包 | 系统要求 |
| --- | --- | --- |
| **macOS** | `dsh-latest-macos-arm64.dmg` | Apple Silicon，macOS 13 及以上 |
| **Windows** | `dsh-latest-windows-x64.exe` | 64 位 Windows |

首次启动按引导配置 DeepSeek API 密钥（也可稍后在 **设置 → 模型** 中填写）并选择工作区。

> 如果倾向命令行/Web 方式，在 Node.js 24+ 环境下执行 `npx @deepseek-ai/dsh web` 即可启动同款工作台。

### 第二步：安装矩阵工坊插件

#### 方式 A：通过图形界面安装（推荐）

1. 在 DeepSeek Harness 左侧栏点击 **插件** → 右上角 **添加插件**。
2. 输入最新 Release 打包产物的 `.tgz` 直链（**无需本机安装 Git**，Windows / macOS 通用）：
   ```text
   https://github.com/sysusicily/dsh-matrix-studio/releases/latest/download/dsh-matrix-studio.tgz
   ```
3. 点击 **安装**，等待下载与装载完成。
4. 安装成功后，左侧栏会出现 **矩阵工坊** 入口，点击即可打开中栏工作台。

> - 安装源保持默认的 **npm 官方源** 即可，`.tgz` 直链由本机直接访问 GitHub 下载。
> - 如需离线安装或直链下载较慢，也可前往 [GitHub Releases](https://github.com/sysusicily/dsh-matrix-studio/releases/latest) 下载 `.tgz` 安装包到本地，在 **添加插件** 中填写本地文件路径安装。
> - 如果本机已安装 Git（且在系统 `PATH` 中），也可以直接输入仓库地址 `https://github.com/sysusicily/dsh-matrix-studio` 安装；未装 Git 的 Windows 机器使用仓库地址会触发 `ERR_PNPM_GIT_RESOLVE_FAILED`，请改用上面的 `.tgz` 直链或本地 `.tgz` 文件。

#### 方式 B：通过命令行安装

已安装全局 `dsh` 时（Web 默认 profile 为 `web`，Desktop 固定为 `desktop`；安装 Desktop 插件前请先完全退出桌面端）：

```bash
# 从最新 GitHub Release 直链安装（推荐，无需本机安装 Git）
dsh plugin --profile <profile> add https://github.com/sysusicily/dsh-matrix-studio/releases/latest/download/dsh-matrix-studio.tgz

# 从本地打包产物或源码目录安装
dsh plugin --profile <profile> add ./dsh-matrix-studio.tgz
dsh plugin --profile <profile> add /path/to/dsh-matrix-studio

# 从 GitHub 仓库安装（需本机已安装 Git）
dsh plugin --profile <profile> add github:sysusicily/dsh-matrix-studio
```

如在宿主源码仓库内运行（无全局 `dsh`）：

```bash
pnpm dsh plugin --profile <profile> add /path/to/dsh-matrix-studio
```

## 卸载与数据目录

卸载插件前请先退出正在运行的 Desktop 应用（Web 端卸载后刷新页面即可）：

```bash
dsh plugin --profile <profile> remove dsh-matrix-studio
# 或在宿主源码根目录执行：
pnpm dsh plugin --profile <profile> remove dsh-matrix-studio
```

卸载插件**不会**自动删除已保存的作品与本地数据。数据默认保存在：

```text
$DSH_HOME/profiles/<profile>/dsh-matrix-studio/
```

如需彻底清除所有作品与配置，请手动删除该目录。

> **安全提示**：DeepSeek Harness 插件在本地以当前用户权限运行，安装任何第三方插件前请确认代码来源可信。

## 本地开发与构建

```bash
pnpm install
pnpm run build
pnpm test
pnpm run check:lib
pnpm pack
```

## 验收

在仓库根目录直接运行：

```bash
pnpm run accept     # 构建、核对 lib/，再跑工作台文档回归
pnpm test           # 全量 Vitest：工作台 + 自媒体（公众号文章/贴图）
pnpm run e2e:office # 隔离宿主上的默认真机点击：工作台 HTML / Word / PPT
```

`pnpm run accept` 依次执行 `pnpm run build`、`pnpm run check:lib` 与 `pnpm run test:office`，任一步失败则整体失败。`test:office` 覆盖 HTML、Word、PPT 的存储、工具、阅读、选区、版本与导出，不含 `tests/office-parse.spec.ts`（公众号来源解析）。`pnpm run e2e:office` 用独立 `DSH_HOME` 启动宿主，并打开 Chromium 窗口，点击矩阵工坊，走默认工作台的新建、导入、划词、表格/区块/图片引用、人工修改、撤销、版本恢复和导出。对话改文档会等待写作助手本轮执行结束，再核对目标内容已改上、未点名原文仍在，并检查选中态、引用块和消息气泡引用。CI 或设置 `E2E_OFFICE_HEADLESS=1` 时改为无头运行。

共享面（存储、阅读器、选区、版本、素材）变更须先让 `pnpm run test:office` 与 `pnpm run accept` 通过。功能红灯时，`doc-perf-bench` 的耗时结果不能作为放行依据。

## 推送到 dsh-market

目录来自 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)。合并后通常一天内自动收录。

```bash
./scripts/submit-market.sh --dry-run   # 只检查，不提交
./scripts/submit-market.sh             # 开 PR
./scripts/submit-market.sh -y          # 跳过确认
```

前置：`gh auth login`，并先构建、提交 `lib/`。默认分类是 `docs`。

## 贡献指南

1. Fork 本仓库，从主分支创建特性分支。
2. 补充或更新测试，并保证 `pnpm test` 与 `pnpm run build` 通过。
3. 改目录开关或新增模块时，遵循 [AGENT.md](AGENT.md)。

## 开源协议

本项目基于 [Apache-2.0](LICENSE) 协议开源。
