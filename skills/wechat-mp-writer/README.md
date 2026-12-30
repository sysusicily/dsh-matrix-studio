# wechat-article-tietu（公众号文章与贴图写作 Skill）

一个遵循开放 **Agent Skills** 规范（`SKILL.md` + 渐进式披露资源文件）的微信公众号写作技能包，同时支持 **Cursor、Google Antigravity、WorkBuddy、Claude Code、Codex** 等兼容该规范的智能体。

本技能**只聚焦两个功能**：

1. **写作公众号文章**：
   - 开头固定 **80–150 字导语**（说明解决什么问题），篇幅按主题突出核心、不啰嗦不冗长；
   - **广告法极限词零容忍**（`最、第一、顶级、国家级、唯一、首选、绝对、100%` 一律禁用），**正文零外链**（统一放文末）；
   - 自动生成/拼接 **上 2.35:1 横图 + 下 1:1 方图** 双图封面；
   - 交付**自包含 HTML 文档**，手机端阅读排版规范舒适，内置**标题 / 不超过 200 汉字摘要 / 正文**三个一键复制按钮，点击即可直接粘贴到微信公众号草稿箱且不丢失格式与样式。
2. **写作公众号贴图**（图片消息 / 小绿书：标题候选、逐页大字与构图、配图文案、话题标签）。

同时内置整合自多个开源项目的**中文去 AI 味写作与打磨指南**，以及自动化体检、封面拼接与 HTML 渲染脚本。

## 目录结构

```text
wechat-article-tietu/
├── SKILL.md                        # 主入口：触发描述、功能边界、输入契约、工作流与交付格式
├── references/
│   ├── article-playbook.md         # 公众号文章写作、合规、封面与 HTML 排版规范
│   ├── tietu-playbook.md           # 公众号贴图写作规则与自检清单
│   └── de-ai-guide.md              # 中文公众号去 AI 味指南与五维内审（整合开源最佳实践）
├── scripts/
│   ├── lint_draft.py               # 文章/贴图草稿与 HTML 客观体检脚本（仅 Python 标准库）
│   ├── compose_cover.py            # 双图封面拼接/生成脚本（上 2.35:1 横图 + 下 1:1 方图）
│   └── render_article_html.py      # 公众号自包含 HTML 渲染器（内联样式 + 一键无损复制按钮）
├── package.sh                      # 一键校验、版本号自增并打包发布 zip（支持 --bump / --install）
├── VERSION                         # 当前语义化版本号（每次打包自动自增）
└── README.md                       # 本说明文件
```

## 各平台放置位置（由你自己复制，不自动安装）

> 整个文件夹复制即可，必须保持 `SKILL.md` 与 `references/`、`scripts/` 的相对位置不变；文件夹名保持 `wechat-article-tietu`（部分平台要求 `name` 与文件夹名一致）。
> 如果使用 zip 包，先解压，再把里面的 `wechat-article-tietu/` 整个目录放到下表对应位置。

| 智能体 | 项目级路径（仅当前项目可用） | 用户级路径（所有项目可用） |
|---|---|---|
| Cursor | `<项目>/.agents/skills/wechat-article-tietu/` 或 `<项目>/.cursor/skills/wechat-article-tietu/` | `~/.agents/skills/wechat-article-tietu/` 或 `~/.cursor/skills/wechat-article-tietu/` |
| Google Antigravity（App / IDE / CLI） | `<项目>/.agents/skills/wechat-article-tietu/`（放在 `skills/` 直接下一层，不要再多套子目录） | `~/.gemini/config/skills/wechat-article-tietu/`（三端通用） |
| WorkBuddy | `<项目>/.workbuddy/skills/wechat-article-tietu/` | `~/.workbuddy/skills/wechat-article-tietu/` |
| Claude Code（兼容参考） | `<项目>/.claude/skills/wechat-article-tietu/` | `~/.claude/skills/wechat-article-tietu/` |
| Codex（兼容参考） | `<项目>/.agents/skills/wechat-article-tietu/` | `~/.agents/skills/wechat-article-tietu/` |

提示：
- **Antigravity CLI** 新增技能后，在交互界面运行 `/skills reload` 或新开对话生效；Antigravity IDE/App 也可在「Customize / 定制」面板确认技能已被识别。
- **Cursor** 可在 Settings → Rules 中查看被发现的项目技能；或直接在对话里输入 `/wechat-article-tietu` 或 `@` 选择它。
- 如果某个不支持技能目录的客户端/旧版本工具想用它：直接把 `SKILL.md` 的内容贴进自定义指令，并把 3 个 `references/*.md` 作为附件/知识库一并上传即可。

## 怎么调用（已设为仅手动调用，不自动触发）

`SKILL.md` 中已开启 `disable-model-invocation: true`（Cursor、Antigravity、WorkBuddy、Claude Code 均支持该字段），技能不会进入模型自主调用列表，只出现在 `/` 菜单中由你显式触发；同时 `description` 里也写入了「仅手动调用」兜底说明，防止个别忽略该字段的旧版本自行加载。

调用方式：

- 在对话框输入 `/wechat-article-tietu`，后面直接接写作需求即可，例如：
  - `/wechat-article-tietu 写一篇公众号文章，主题是「周报总被领导批没重点怎么改」，目标读者是工作 1-3 年的互联网运营`
  - `/wechat-article-tietu 写一篇贴图，主题是给新手爸妈的 6 个哄睡误区，目标读者是 0-1 岁宝宝的新手父母`
- 也可以点名技能名调用：`请使用 wechat-article-tietu 技能，帮我写一篇「租房小厨房收纳清单」的公众号贴图`。

## 配套脚本（Agent 自动调用，也可人工跑）

```bash
# 1. 草稿/HTML 体检（仅 Python 标准库，支持 .md 与 .html）
python3 scripts/lint_draft.py --type article draft.md
python3 scripts/lint_draft.py --type article output.html
python3 scripts/lint_draft.py --type tietu draft.md --cover-title "首图大字"

# 2. 双图拼接封面（上 2.35:1 横图 + 下 1:1 方图，依赖 Pillow）
# 方式 A：拼接两张已生成的图（推荐配合 AI 生图工具）
python3 scripts/compose_cover.py --wide wide.png --square square.png --out cover-composite.png
# 方式 B：杂志风自动生成（无生图工具兜底）
python3 scripts/compose_cover.py --title "周报总被批没重点？3 步改出清晰汇报" --subtitle "结论先行 + 风险前置 + 直接可用模板" --tag "职场效率" --theme blue --out cover-composite.png

# 3. 渲染带一键无损复制按钮与内嵌封面的自包含 HTML 文档（仅 Python 标准库）
python3 scripts/render_article_html.py --input draft.md --cover cover-composite.png --theme blue --out article.html
```

- `lint_draft.py` 退出码：`0` = 无 ERROR（通过），`1` = 有 ERROR（需修改后重跑），`2` = 读取/参数错误。
- 校验覆盖：标题字数（≤32）、文章摘要（≤200 汉字）、文章导语（80–150 字）、广告法极限词零容忍、正文零外链、AI 腔与中文 AI 句式指纹（三件套排比、名词化弱动词、抽象主语、二元对立/假揭示密度、磨损比喻、虚词刷屏、句长单调等）、段落长度与互动信号等客观项。

## 一键打包与分发

仓库根目录提供 `package.sh`，每次执行都会自动校验完整性、自增 `VERSION` 版本号并生成带版本号的 zip 包（自动排除 `.git`、`dist`、`__pycache__` 等开发文件，解压即得 `wechat-article-tietu/`）：

```bash
# 默认 patch 自增打包（如当前 1.0.1 -> 下次生成 dist/wechat-article-tietu-v1.0.2.zip）
./package.sh

# 指定自增 minor 或 major（如 1.0.2 -> 1.1.0 / 2.0.0）
./package.sh --bump minor
./package.sh --bump major

# 手动指定版本号，或使用当前版本打包不自增
./package.sh --version 2.0.0
./package.sh --no-bump

# 打包并以软链方式安装到全局目录（默认 ~/.agents/skills/wechat-article-tietu）
./package.sh --install
```

## 内容边界说明

- 本技能仅负责生成公众号文章（含拼接封面与 HTML 交付页）与贴图草稿，不提供跨形式互改、低阅读诊断、后台发布设置及运营指导，也不代执行任何公众号后台操作。所有成稿均需由真人审核与补充真实信息后发布。
