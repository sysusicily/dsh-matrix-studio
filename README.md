# 矩阵工坊 (Matrix Studio)

<p align="center">
  <strong>中文</strong> · <a href="./README.en.md">English</a>
</p>

<p align="center">
  <strong>面向 <a href="https://www.deepseek.com/download/">DeepSeek Harness</a> 的本地优先 AI 内容创作与文档协同工作台插件</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue.svg" alt="License: Apache-2.0"></a>
  <img src="https://img.shields.io/badge/Node.js-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/pnpm-%3E%3D11-F69220?logo=pnpm&logoColor=white" alt="pnpm">
  <img src="https://img.shields.io/badge/dsh-%3E%3D0.2.2--rc.5%20%3C0.3.0-4D6BFE" alt="DeepSeek Harness">
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
</p>

---

**矩阵工坊 (`dsh-matrix-studio`)** 是 [DeepSeek Harness](https://www.deepseek.com/download/) 的中栏工作台插件。它将「作品资产」与「AI 协作对话」置于同一视图中：作品按领域持久化保存在当前 Profile 下，独立于单次会话存在——即使切换或新建会话，仍可围绕同一篇作品持续迭代、回溯版本并完成多渠道交付。

## 核心特性

### 工作台 · 写文档（HTML）

- **对话式创作与排版**：通过自然语言快速生成结构清晰、视觉完整的 HTML 文档，支持封面、卡片、数据指标、提示框、表格、自定义 CSS 与内联 SVG。
- **所见即所得的精准局部修改**：在右侧阅读视图中直接框选文字、点击图片、表格（支持单元格 / 行 / 列 / 整表粒度）或任意视觉区块并「添加到对话」，模型仅对引用目标执行局部替换，**非调整区由系统物理锁定，绝不误改或丢失**。
- **无跳动就地更新**：局部改写、人工编辑与撤销/重做均在阅读视图内进行块级 DOM 增量更新，保留未改动节点与当前滚动锚点，不闪烁、不跳回顶部。
- **人工直改与版本回溯**：支持在页面上直接修改文字、托管与替换图片、查看源码、随时撤销/重做或恢复历史版本，并可导出独立的单文件 HTML。

## 模块状态

| 领域 | 渠道 / 能力 | 状态 | 说明 |
| --- | --- | --- | --- |
| **工作台 (Office)** | HTML 文档协同编辑 | ✅ 已开放 | 支持起草、局部引用改写、人工编辑、版本历史、独立 HTML 导出 |
| **工作台 (Office)** | Word / PPT 在线编辑 | 🚧 规划中 | 尚未开放 |
| **自媒体 (Media)** | 微信公众号 / 小红书 | 🚧 规划中 | 尚未开放，规划支持多账号管理、素材汇入、排版预览与草稿交付 |
| **股票 (Stock)** | — | 🚧 规划中 | 已登记模块入口，功能稍后开放 |
| **电商 (Commerce)** | — | 🚧 规划中 | 已登记模块入口，功能稍后开放 |

## 典型使用场景

- **长文档与图文方案精修**：撰写方案、手册、产品介绍或汇报文档时，先由 AI 生成美观的 HTML 排版，再直接人工微调细节，或选中某一段落、表格列、卡片、配图交给 AI 定点优化，满意后导出独立 HTML 分享或打印。
- **多轮迭代与版本回溯**：作品独立于单次会话保存在本地 Profile 下，可随时切换会话继续打磨同一篇文档，并按版本历史自由撤销、重做或恢复任意历史快照。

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
2. 输入本仓库地址：
   ```text
   https://github.com/sysusicily/dsh-matrix-studio
   ```
3. 点击 **安装**，等待下载与装载完成。
4. 安装成功后，左侧栏会出现 **矩阵工坊** 入口，点击即可打开中栏工作台。

> 安装源保持默认的 **npm 官方源** 即可。GitHub 地址与 `.tgz` 直链由本机直接访问 GitHub；如遇 GitHub 网络不通，可直接输入包名 `dsh-matrix-studio`。

#### 方式 B：通过命令行安装

已安装全局 `dsh` 时（Web 默认 profile 为 `web`，Desktop 固定为 `desktop`；安装 Desktop 插件前请先完全退出桌面端）：

```bash
# 从 npm 安装
dsh plugin --profile <profile> add dsh-matrix-studio

# 从 GitHub 仓库安装
dsh plugin --profile <profile> add github:sysusicily/dsh-matrix-studio

# 从本地源码目录或打包产物安装
dsh plugin --profile <profile> add /path/to/dsh-matrix-studio
dsh plugin --profile <profile> add ./dsh-matrix-studio-<version>.tgz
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

## 项目架构

本插件采用清晰的四层模块化架构，严格分离宿主侧（Node.js）与客户端壳（React / Browser）边界：

```text
dsh-matrix-studio/
├── modules.config.ts           # 一级目录入口显示开关（与 src/shell/modules.config.ts 保持同步）
├── src/
│   ├── shared/                 # 跨端共享的数据模型、契约与纯函数（领域、作品、补丁、HTML 清洗与渲染）
│   ├── modules/                # 领域模块登记与渠道适配器实现
│   │   ├── office/             # 工作台领域及文档渠道 (channels/doc)
│   │   ├── media/              # 多媒体运营领域及渠道 (channels/wx, channels/xhs)
│   │   ├── stock/              # 股票领域登记
│   │   ├── commerce/           # 电商领域登记
│   │   └── index.ts            # 领域模块汇总
│   ├── host/                   # 宿主端服务：作品存储、工具注册、版本事务、素材与渠道调度
│   └── shell/                  # 前端工作台 UI：目录、文档阅读器、对话桥接、预览与配置页
├── locale/                     # 国际化文案
├── tests/                      # Vitest 单元与集成测试（Node + happy-dom）
├── lib/                        # 编译输出目录（主入口 lib/host/index.js，前端包 lib/client/index.js）
├── scripts/                    # 产物核对与 dsh-market 投稿脚本
└── docs/                       # 产品与技术设计文档
```

详细模块扩展规范请参阅 [AGENT.md](AGENT.md)。

## 本地开发与构建

```bash
# 1. 安装依赖
pnpm install

# 2. 编译宿主代码与前端产物（输出至 lib/）
pnpm run build

# 3. 运行全量测试套件
pnpm test

# 4. 构建并校验 lib/ 产物一致性
pnpm run check:lib

# 5. 打包为可分发的 .tgz 文件（会自动触发 build）
pnpm pack
```

## 推送到 dsh-market

dsh-market 本身不收条目，目录来自 [awesome-dsh-plugin/awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)：一个插件一个 YAML（`data/plugins/sysusicily__dsh-matrix-studio.yml`），合并后通常一天内自动收录，不要求先发 npm。

```bash
./scripts/submit-market.sh --dry-run   # 检查清单并打印条目，不碰远端
./scripts/submit-market.sh             # fork → 写条目 → 推送 → 开 PR
./scripts/submit-market.sh -y          # 跳过确认
```

前置：`gh auth login`；先 `pnpm run build`，把 `lib/` 提交并推送，评审看的是 GitHub 上的 `main`。脚本会核对 `dsh.bundle`、仓库创建满 1 天、`dsh-plugin` topic，缺 topic 时自动补。默认分类是 `docs`。

## 贡献指南

欢迎通过 Issue 与 Pull Request 参与改进：

1. Fork 本仓库并从主分支创建特性分支。
2. 修改代码后，请确保新增或更新对应测试用例，并运行 `pnpm test` 与 `pnpm run build` 保证测试与构建全部通过。
3. 涉及目录入口开关或模块扩展时，请遵循 [AGENT.md](AGENT.md) 中的架构约定。

## 开源协议

本项目基于 [Apache-2.0](LICENSE) 协议开源。
