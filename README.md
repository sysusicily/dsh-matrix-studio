# 矩阵工坊 · dsh-matrix-studio

`dsh-matrix-studio` 是 deepseek-harness 的宿主插件，在中栏提供一个工作台。领域共用同一套壳：作品按领域登记，写在当前 profile 里，不绑定某一场会话。

多媒体运营是第一个启用的领域，不是这个工程的全部。电商、办公和股票只显示稍后开放，不能新建作品。以后的领域接在同一套导航、作品库和渠道适配器上。

左侧栏一行「矩阵工坊」打开中栏。没有打开会话也可以进入。自媒体里可以切换公众号和小红书。公众号有配置、创作、来源、数据看板四页；小红书是配置、创作两页。配置与来源不属于某一篇作品的状态。

公众号的创作是一条流水线：选题 → 和这篇作品自己的会话来回改 → 采用某一版 → 手机预览 / 写入草稿箱。素材可以来自本地办公文档、图片、粘贴的正文和云文档链接；来源页显示这些工具在这台机器上能不能用。

## 环境

版本对齐宿主仓库 `/Users/soso/codes/agent/deepseek-harness` 当前的 `0.2.3-alpha.2`。

| 项 | 要求 |
| --- | --- |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| pnpm | `>=11`（本仓库钉在 `pnpm@11.28.5`） |
| 宿主 dsh | `>=0.2.3-alpha.2 <0.3.0` |
| cordis | `4.2.0-alpha.1` |
| `@deepseek-ai/dsh-*` | `0.2.3-alpha.2` |

宿主包由宿主提供，插件不重复打包。具体范围见 `package.json` 的 `peerDependencies`。

## 编译与打包

```bash
pnpm install
pnpm test
pnpm run build          # tsc 写出 lib/；tsdown 把网页端打成 lib/client/index.js
pnpm run check:lib      # 再 build 一次，并核对 lib/ 是否都已提交
pnpm pack               # 生成 dsh-matrix-studio-<version>.tgz
```

编完应有 `lib/host/index.js`，以及网页端 `lib/client/index.js`。后者是 `window.__ModuleLoader__.load` 工厂，不是 `tsc` 直接吐出的 ESM。`lib/` 随仓库提交，Git 直装用的就是它。包内没有安装期脚本，pnpm 11 不会拦。改完源码要重新 `pnpm run build`，并把 `lib/` 一起提交。

验包：

```bash
pnpm run build && pnpm pack
tar -tzf dsh-matrix-studio-*.tgz | head -40
```

清单里要有 `package/lib/`。

## 安装到 deepseek-harness

装的是已构建的包，安装方不用再 build。`pnpm add dsh-matrix-studio` 只进 `node_modules`，不会启用宿主插件。要用中栏，走 `dsh plugin add`。

已安装全局 `dsh` 时：

```bash
dsh plugin --profile <profile> add dsh-matrix-studio
# 本地目录：dsh plugin --profile web add /path/to/dsh-matrix-studio
# 本地包：  dsh plugin --profile web add ./dsh-matrix-studio-<version>.tgz
# Git 直装：dsh plugin --profile web add github:sysusicily/dsh-matrix-studio

dsh web
```

只有宿主源码、没有全局 `dsh` 时，在宿主根目录用 `pnpm dsh`。不要改宿主仓库本身。

```bash
cd /path/to/deepseek-harness
pnpm dsh plugin --profile web add /path/to/dsh-matrix-studio
pnpm dsh --profile web --dump-config    # 应能看到 dsh-matrix-studio
pnpm dsh web
```

左侧栏出现「矩阵工坊」。点开即是中栏，不需要先选一场会话。

Desktop 的 profile 固定是 `desktop`，应用在跑时 profile 有写锁：先完全退出，再 `plugin add`，然后重开。`DSH_HOME` 要和启动时一致。步骤见 [docs/publish-install.md](docs/publish-install.md)。

## 卸载

卸的是宿主插件层，不是 `pnpm remove`。

```bash
dsh plugin --profile <profile> remove dsh-matrix-studio
```

只有宿主源码时：

```bash
cd /path/to/deepseek-harness
pnpm dsh plugin --profile <profile> remove dsh-matrix-studio
```

应用在跑时先退出再卸。卸完后 Web 刷新或重启，Desktop 重开。`dsh --profile <profile> --dump-config` 里不应再有 `dsh-matrix-studio`。

`remove` 不删除 profile 里已经写过的作品和密钥文件：

```text
$DSH_HOME/profiles/<profile>/dsh-matrix-studio/
```

要连作品一起清掉，再手动删这个目录。

## 收录进 dsh-market

dsh-market 不收插件条目。目录来自 [awesome-dsh-plugin/awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)。`scripts/submit-market.sh` 会检查清单、fork、写条目、推送并开 PR。

```bash
./scripts/submit-market.sh --dry-run
./scripts/submit-market.sh
./scripts/submit-market.sh -y
```

前置是 `gh auth login`。默认分类是 `workflow`，仓库 owner 是 `sysusicily`。评审看的是 GitHub 上的 `main`：先 `pnpm run build`，把 `lib/` 提交并推送，再跑脚本。

## 目录

```text
src/
├── shared/          领域、作品、块、素材、版本、序列化器、补丁、适配器结果
├── host/            插件入口、作品库、密钥文件、素材摄取、版本、工具检测、Remote
├── modules/         领域登记；公众号与小红书在 media/channels/ 下
└── shell/           中栏壳：目录、作品表、画布、选题卡、版本条、来源页
scripts/
├── check-lib.mjs        核对 lib/ 是否已提交
└── submit-market.sh     向 awesome-dsh-plugin 提交收录 PR
```

## 文档

编译、打包、安装、卸载、Desktop 联调和常见问题：[docs/publish-install.md](docs/publish-install.md)。

界面总图：[docs/technical-design.html](docs/technical-design.html)。

创作流水线（选题 → 对话成稿 → 写入草稿箱 / 手机预览）的设计稿：

- 产品、界面与交互：[docs/wx-pipeline-product.html](docs/wx-pipeline-product.html)
- 技术方案：[docs/wx-pipeline-technical.html](docs/wx-pipeline-technical.html)

公众号多账号：产品见 [docs/wx-accounts-product.html](docs/wx-accounts-product.html)，技术见 [docs/wx-accounts-technical.html](docs/wx-accounts-technical.html)。

办公「写文档」（人机双写：对话 + 可编辑文档、选区入上下文、多格式分期）的产品 / UI / 交互 / 技术设计：[docs/office-write-doc-design.html](docs/office-write-doc-design.html)。

## 创作流水线新增的数据

`$DSH_HOME/profiles/<profile>/dsh-matrix-studio/` 下多了四处。它们都不含密钥，删掉也不会损坏作品文件：

| 路径 | 内容 |
| --- | --- |
| `materials/<workId>/` | 素材快照，一份素材一个 JSON。正文在这里，作品文件里只有引用。 |
| `versions/<workId>/` | 整篇版本快照，`0001.json` 起。采用与回退都只追加。 |
| `source-cache.json` | 预留给「上次取回的摘要」，当前「来源已更新」按作品上的 `sources` 比对得出，该文件尚未写入。 |
| `tool-state.json` | 上次的来源页检测结果，只含状态与时间。 |
| `style-certificates.json` | 每个公众号上次排版核对留下的声明与时间。不含密钥，不含正文。 |

### 回退到旧版本之前

`Work.version` 仍是 `1`，但公众号的块类型新增了 `heading`、`quote`、`list`、`image`。**旧版本的解析器会拒绝含这些块的作品**，把它们记为作品错误（其它作品不受影响）。

要回退，先把用到新块的作品摊平成段落：

1. 在旧版本里打开该作品会看到「无法读取作品」。
2. 用当前版本把正文导出为 Markdown（版本条上的版本可对比，据此手工整理）。
3. 或者干脆新建一篇、只保留段落块，复制正文进去。

作品若已经写入行内记号 `runs`（加粗、斜体、链接），回退到不认识该字段的版本前要先去掉记号，否则旧解析器会把这篇记为无法读取。没有 `runs` 的作品不受影响。

回退后 `materials/`、`versions/`、`source-cache.json`、`tool-state.json`、`style-certificates.json` 会被旧版本忽略。样式档案不含密钥。作品文件本身照常可读。

### 画布上的三处行为

- **手机预览**：画布内的 375 宽设备框，与写入草稿箱共用同一份 HTML。字号与底色只影响这一处预览，不写作品、不进版本、刷新后回到默认。
- **版本条**：点旧版本会以只读方式显示那一版正文（正文不被改动），可「恢复为当前」；恢复会生成新编号，历史不删。两个版本可对比，只标记有差异的段落。被已交付作品引用的那一版不会被淘汰。
- **复制为新作品**：已交付的作品不再重复写入同一篇草稿。要改就复制一份，块、选题说明与素材都继承，新作品回到 `创作中`，原作品与回执保持不动。

删除作品会一并清理它的 `materials/<workId>/` 与 `versions/<workId>/`；清理失败只记日志，不回滚作品删除。

`wx-accounts` 的多账号行为与回退说明不变，见上面的多账号文档。

## 协议

Apache-2.0，见 [LICENSE](LICENSE)。
