# 矩阵工坊

`dsh-matrix-studio` 是 deepseek-harness 的插件。左侧栏点「矩阵工坊」，在中栏打开一块工作台：作品和改这篇的对话放在一起。作品按领域存在当前 profile 里，换一场会话还能接着改同一篇。

电商和股票显示为稍后开放。目前可以用的是自媒体和办公。

## 功能

**自媒体 · 公众号。** 从一句「写什么」做到可以交出去的稿。把本地文件、图片、粘贴的正文，或飞书、腾讯文档、金山文档的链接放进同一篇；和模型来回改，采用满意的一版；用手机框预览最终排版，再写入该号的草稿箱。发表仍在公众号后台完成。一个 profile 可以配多个公众号，名称、密钥和草稿设置跟账号走。数据看板看近 7 天的阅读和关注（截止到昨天）。

**自媒体 · 小红书。** 在配置页登录账号，在创作页写笔记。交付时把内容填进发布页，由你确认后再提交。

**办公 · 写文档。** 目前只做 HTML。可以直接在页面上打字、插图，也可以把选中的文字或图片发给对话，让模型只改这一处。写完可以看源码、恢复以前的版本，或导出一份独立 HTML。Word、PPT、金山文档、飞书文档、腾讯文档的在线编辑尚未开放；这些文件现在只作为公众号创作时的素材读入。

## 使用场景

- 一周要发几篇公众号：材料散在 Word、相册和在线文档里，收进同一篇改到满意，预览后写入草稿箱。
- 同时管几个号：每个号分开配置。已经进草稿箱的稿子要再改，就复制成一篇新作品，原稿不动。
- 写一份要反复改的说明或手册：自己打字，或选中一段、一张图让对话改写，满意后导出 HTML。
- 发一条小红书：写好笔记并登录账号，把正文填到发布页，自己再点提交。

## 环境要求

| 项 | 要求 |
| --- | --- |
| Node.js | `^24.22.3`（24.22.3 起的 24.x），或 `>=26.13.1` |
| pnpm | `>=11`（本仓库使用 `11.28.5`） |
| 宿主 dsh | `>=0.2.3-alpha.2 <0.3.0` |

## 编译打包

在本仓库执行：

```bash
pnpm install
pnpm run build    # 生成 lib/
pnpm pack         # 生成 dsh-matrix-studio-<version>.tgz
```

`pnpm pack` 会先再编译一次。安装方拿到的是编好的包，不必在本仓库执行 build。

## 安装

用 `dsh plugin add` 装进指定 profile。已安装全局 `dsh` 时：

```bash
dsh plugin --profile <profile> add dsh-matrix-studio
```

也可以装本地目录或打好的包：

```bash
dsh plugin --profile <profile> add /path/to/dsh-matrix-studio
dsh plugin --profile <profile> add ./dsh-matrix-studio-<version>.tgz
```

只有宿主源码、没有全局 `dsh` 时，在宿主根目录执行：

```bash
pnpm dsh plugin --profile <profile> add /path/to/dsh-matrix-studio
```

Web 常用 profile 是 `web`，Desktop 固定是 `desktop`。Desktop 正在运行时先完全退出，装完再打开。左侧栏出现「矩阵工坊」即安装成功。

## 卸载

```bash
dsh plugin --profile <profile> remove dsh-matrix-studio
```

只有宿主源码时，在宿主根目录执行：

```bash
pnpm dsh plugin --profile <profile> remove dsh-matrix-studio
```

应用正在运行时先退出再卸。卸完后 Web 刷新页面，Desktop 重新打开。

已保存的作品仍在：

```text
$DSH_HOME/profiles/<profile>/dsh-matrix-studio/
```

要连作品一起清掉，手动删除这个目录。

## 协议

[Apache-2.0](LICENSE)
