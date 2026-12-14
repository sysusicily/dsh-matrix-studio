# 矩阵工坊架构规范

后续改动按这份目录组织。左侧每一个一级目录是一个独立模块。显示哪些入口由构建配置决定，不改模块内部的行为。

## 目录

```
modules.config.ts                 给人改的开关
src/shell/modules.config.ts       同一份开关，供壳的编译读取
src/shell/                        目录、上次停留、作品表
src/modules/
  media/module.ts                 多媒体运营的登记
  media/channels/wx               公众号
  media/channels/xhs              小红书
  stock/module.ts                 股票，目前只有登记
  office/module.ts                工作台登记
  office/channels/doc             写文档格式与能力
  commerce/module.ts              电商，目前只有登记
  index.ts                        汇总四个模块
src/host/                         把请求分给渠道适配器
src/shared/                       领域、作品、补丁、渠道能力这些合同
```

插件对外仍然导出 `./client`。浏览器包由 tsdown 写到 `lib/client`，类型在 `lib/shell`。不要改这个子路径，也不要把壳源码搬回 `src/client`。

## 两个不同的开关

`modules.config.ts` 决定一级入口在左侧出不出现。`module.ts` 里的 `enabled` 决定这个领域能不能建作品。入口可以开着，领域仍然是「稍后开放」。

渠道没有单独开关。一个领域显示时，它登记的渠道或站名全部显示。工作台例外：页面直接挂在领域下，目录里不出现「写文档」。

壳按 `src/shell/entries.ts` 的 `DOMAIN_ORDER` 画树，顺序是工作台、多媒体运营、股票、电商。不要用配置对象的键顺序，也不要用 `src/modules/index.ts` 的汇总顺序代替它。汇总顺序是登记顺序：多媒体运营、电商、工作台、股票。

`src/shell/modules.config.ts` 必须和仓库根上的 `modules.config.ts` 逐字相同。壳的编译不能引用 `src` 外面的文件，所以根上那份是给人改的，壳旁边那份是同一张表。改其中一份时，两份一起改，然后执行现有构建。

`src/modules/`、`src/host/` 和 `src/shared/domain.ts` 不读取这份配置。关掉一个入口只影响目录和工作区是否还停在那个领域上，宿主仍能处理该模块已经实现的渠道。

## 模块怎么放

新的一级目录新增 `src/modules/<id>/module.ts`，并在三处一起登记：

- `src/shared/domain.ts` 的 `DomainId`
- `src/modules/index.ts` 的 `domainModules`
- 两份 `modules.config.ts`，以及 `DOMAIN_ORDER`

`module.ts` 只导出该领域的登记：`id`、`enabled`、`stages`、`channels`。它使用 `import type` 引用 `Domain`，不要在这里引入渠道实现，避免壳通过登记表把渠道代码打进浏览器包。

渠道实现放在所属模块的 `channels/` 下。公众号和小红书属于多媒体运营，路径是 `src/modules/media/channels/wx` 和 `src/modules/media/channels/xhs`。不要恢复顶层的 `src/channels/`。

股票、电商在有真实功能之前保持只有 `module.ts`。站名继续写在该模块的 `stages` 里。

壳可以读取模块登记，用来画目录和作品表。壳不导入渠道适配器，也不导入 `src/host/`。宿主从 `src/modules/<id>/channels/` 引用适配器。领域之间不互相导入。

作品、补丁、适配器结果这些跨模块的类型留在 `src/shared/`。某个渠道自己的密钥、草稿和协议留在该渠道目录里。
