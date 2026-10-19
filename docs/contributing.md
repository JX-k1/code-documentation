---
title: 补充资料与新增模块
description: 模块、来源、页面元数据和校验约定，供后续按统一方式扩充知识库。
type: doc
module: knowledge-base
kind: standard
---

## 三份信息一起维护

| 文件 | 职责 |
| --- | --- |
| `modules/<id>.json` | 模块名称、说明和侧栏；站点自动加载 |
| `sources/<id>.json` | 来源 ID、仓库、固定提交、路径或本地文件摘要 |
| `docs/<id>/**/*.md` | 正文、适用范围、引用和源码索引 |

新增模块不需要改写 MCP 服务。站点读取相同的内容类型与 facets。首页的模块入口按当前收录内容维护。

## 在现有模块增加页面

从仓库的 `templates/knowledge.md` 复制模板到对应模块，填写元数据和正文。页面使用以下共同字段：

| 字段 | 约定 |
| --- | --- |
| `title` / `description` | 页面用途与摘要 |
| `type` | 模块资料为 `knowledge`；站点说明为 `doc` |
| `module` | 注册 ID，与目录一致 |
| `chip` | 小写标识；通用系列可用 `esp32-family` |
| `framework` | 如 `esp-idf`；多框架为 `mixed`，未知为 `unconfirmed` |
| `sdkVersion` | 如 `v5.5.4`；多版本为 `mixed`，未知为 `unconfirmed` |
| `kind` | `overview` / `source-map` / `guide` / `board` / `troubleshooting` / `example-index` / `standard` |
| `provenance` | `curated` / `local-note` / `official-excerpt` |
| `sources` | 当前模块来源清单中的 ID 数组 |
| `reviewStatus` | `needs-review` 或 `source-checked` |

页面正文说明适用条件、操作方法、关联源码、来源及验证边界。新页面加入模块侧栏；索引页链接到相关内容。内部链接使用 `/esp32/...` 这样的站点路由，源码路径使用仓库标识和相对路径，外部链接优先固定到提交。

## 记录来源

Git 来源填写 `kind: git`、`repository`、`localPath`、40 位 `ref` 和实际引用的 `paths`，可以补充 `version` 和 `note`。本地文件使用 `kind: local`、`localPath`、`sha256` 与来源说明 `note`。

新模块暂时没有资料时，脚手架生成 `kind: pending` 条目。页面依赖待补充来源时必须保持 `needs-review`；不要只修改审核标签来让模板看起来完成。

`localPath` 相对于 `REFERENCE_CODE_ROOT`。`git.ref` 校验本地 HEAD，`paths` 校验存在性；本地记录的 SHA-256 校验文件内容。Git 工作区的修改仍需维护者审查，当前检查不会把 HEAD 一致视为文件内容全部一致。

## 新增芯片模块

在项目根目录执行，以下 `sample-chip` 仅为示例：

```bash
npm run new:module -- --id sample-chip --title "示例芯片" --description "待补充的开发资料"
```

会生成模块清单、来源清单，以及概览、版本页、入门指南。ID 使用小写字母、数字和连字符，以字母开头；任何目标已存在时拒绝覆盖。保留的 `index`、`mcp` 和与已有站点页面重名的模块会被拒绝。新增或修改模块清单后重启开发服务，发布前重新构建。随后：

1. 替换 pending 来源，记录实际版本、路径与适用范围。
2. 补充三篇骨架页面，按需要增加 `official/`、`boards/`、`examples/` 等目录。
3. 维护模块侧栏和知识库首页入口。
4. 静态核对资料后逐页更新 `reviewStatus`，记录构建或硬件验证的实际结果。
5. 运行校验、测试和构建，再用 MCP 确认 `module` 筛选结果。

## 日常检查

```bash
npm run check
npm test
npm run build
```

`check` 验证 Blume 内容与内部链接，以及模块/来源/元数据的一致性。只要资料清单完整就能在没有代码仓库的环境运行。

有本地参考仓库时再执行：

```bash
REFERENCE_CODE_ROOT=/path/to/reference-code npm run check:local
```

升级上游时先核对差异和相关页面，再更新 `ref`、引用链接及正文中的版本。板卡记录变化时先审查文件，再更新 SHA-256。官方内容导入需保留来源、版本和授权信息，批量 RST 转换及自动同步作为后续扩展。
