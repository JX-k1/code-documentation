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
| `chip` | 小写标识；通用系列可用 `esp32-family`；不绑定芯片的软件/平台页用 `none` |
| `framework` | 如 `esp-idf`；多框架为 `mixed`，未知为 `unconfirmed`；不绑定框架用 `n/a`，硬件生成页用 `kicad` |
| `sdkVersion` | 如 `v5.5.4`；多版本为 `mixed`，未知为 `unconfirmed`；不绑定 SDK 用 `n/a` |
| `kind` | `overview` / `source-map` / `guide` / `board` / `troubleshooting` / `example-index` / `standard` |
| `provenance` | `curated` / `local-note` / `official-excerpt` |
| `sources` | 当前模块来源清单中的 ID 数组 |
| `reviewStatus` | `needs-review` 或 `source-checked` |

页面正文说明适用条件、操作方法、关联源码、来源及验证边界。新页面加入模块侧栏；索引页链接到相关内容。内部链接使用 `/<module>/...` 这样的站点路由，源码路径使用仓库标识和相对路径，外部链接优先固定到提交。

页面标题由 frontmatter 的 `title` 自动显示；正文从导语或 `##` 小节开始，不再重复添加 `#` 一级标题。

## 记录来源

Git 来源填写 `kind: git`、`repository`、`localPath`、40 位 `ref` 和实际引用的 `paths`，可以补充 `version` 和 `note`。本地文件使用 `kind: local`、`localPath`、`sha256` 与来源说明 `note`。

新模块暂时没有资料时，脚手架生成 `kind: pending` 条目。页面依赖待补充来源时必须保持 `needs-review`；不要只修改审核标签来让模板看起来完成。

`localPath` 相对于 `REFERENCE_CODE_ROOT`。`git.ref` 校验本地 HEAD，`paths` 校验存在性；本地记录的 SHA-256 校验文件内容。Git 工作区的修改仍需维护者审查，当前检查不会把 HEAD 一致视为文件内容全部一致。

## 新增模块

当前模块包括 `software`、`platform`、`hardware`、`examples`、`aimachip`、`esp32`、`stm32`；模块不限于芯片，叙述型知识同样按 `modules/<id>.json` + `sources/<id>.json` + `docs/<id>/` 注册。示例产品使用独立 `examples` 模块，默认 `reviewStatus: needs-review`。

在项目根目录执行，以下 `sample-chip` 仅为示例：

```bash
npm run new:module -- --id sample-chip --title "Sample Chip" --description "待补充的开发资料"
```

会生成模块清单、来源清单，以及概览、版本页、入门指南。ID 使用小写字母、数字和连字符，以字母开头；任何目标已存在时拒绝覆盖。保留的 `index`、`mcp`、`changelog` 和与已有站点页面重名的模块会被拒绝；公共页 `/releases` 也会阻止 `releases` 作为模块名。新增或修改模块清单后重启开发服务，发布前重新构建。随后：

1. 替换 pending 来源，记录实际版本、路径与适用范围。
2. 补充三篇骨架页面，按需要增加 `official/`、`boards/`、`examples/` 等目录。
3. 维护模块侧栏和知识库首页入口。
4. 静态核对资料后逐页更新 `reviewStatus`，记录构建或硬件验证的实际结果。
5. 运行校验、测试和构建，再用 MCP 确认 `module` 筛选结果。

## 发布记录与当前知识资料

项目 Git 远端为 [JX-t11/code-documentation](https://github.com/JX-t11/code-documentation)。初始发布 `v0.1.0` 的 tag 对应提交 `45d9e37877e476bf3efc6051abfc35f4a835660f`。后续操作按维护者的授权范围执行，普通文档修改不自动创建新 tag 或 Release，也不改写已有发布。

发布记录由 Blume 2.2.4 原生 `githubReleases()` 读取本项目 GitHub Releases（`prefix: changelog`、`owner: JX-t11`、`repo: code-documentation`），默认排除 draft / prerelease，最多读取 100 条，生成标题为 `Changelog` 的[更新日志](/changelog)。顶部导航由 `modules/*.json` 的 `title` 自动生成，`Guides` 侧栏的[发布维护指南](/releases)说明维护流程。保留 filesystem `docs/` 文档源，不在 `docs/changelog/` 再写一份记录，也不把 Blume 上游发布当作本项目发布。

Release 使用内置 `type: changelog`，不填写 `module`、`chip`、`framework`、`sdkVersion`、`kind`、`provenance`、`sources`、`reviewStatus` 等技术资料字段。tag `v0.1.0` 会归一化为 `changelog.version: "0.1.0"`，路由为 `/changelog/v0-1-0`，与 SDK / MCP 归档版本独立。MCP 可用 `contentTypes: ["changelog"]` 查询各 Release，`list_pages` / `search_docs` 不列出自动 `/changelog` 索引，索引用 `get_page` 读取；`llms.txt` 列出 Release 链接，`llms-full.txt` 收录去掉 frontmatter 的正文。技术结论继续读当前 `knowledge` 的 SDK 基线、来源与验证记录。`check:sources` 只扫描本地 `docs/`，远端 Release 不参与该检查，也不能替代资料来源审核或支持 `source-checked`；不要为发布记录伪造 `sources` 条目。

项目版本按改动范围递增：兼容勘误递增 patch，新增模块、资料集合或兼容能力递增 minor，不兼容调整递增 major；`0.x` 阶段的不兼容变更至少递增 minor 并写明影响。项目 tag / Release 与资料 `sdkVersion`、Blume 依赖版本分别管理。当前没有启用 Blume `versions`，日常发布不复制整站；今后确需归档时，先完成仓库 `AGENTS.md` 第 8 节的全部适配要求。

先核对当前内容、来源和验证结果，准备 Release 正文，再在发布授权后固定提交、创建并推送新 tag、创建正式 Release，最后重建站点并做真实内容验收。正文应写真实版本 / 提交、范围、变更、已执行与未执行的验证、风险和升级方法；安全命令与完整模板见[发布维护指南](/releases)。

远端 API 在构建时读取，运行中的新 Release 需重新构建；Compose 使用 `docker compose restart docs` 再 `docker compose up -d --wait --wait-timeout 600`。`GITHUB_TOKEN` 可选，用于提高公开 API 限额。独立 `blume build` 在 API 失败时可能告警后回退 `.blume` 旧缓存，首次无缓存也可能空列表构建成功。当前 Docker 启动先执行 `npm run check`，其中 `blume validate --strict` 会把 source 离线 / 不可用告警视为失败，即使有缓存也会停止启动；保留此严格策略，不能说缓存保证重启成功。必须对照真实 Release 核对日志、条目正文、Markdown / MCP；smoke 设置 `DOCS_EXPECT_RELEASE=v0.1.0`（新发布替换为实际 tag）归一化核对，不能只看容器健康。RSS 在设置实际绝对 `DOCS_SITE_URL` 并重新构建后可用，本地验证可以使用 `http://localhost:4322`，公开部署使用正式地址。

## 日常检查

```bash
npm run check
npm test
npm run build
```

`check` 验证 Blume 内容与内部链接，以及模块/来源/元数据的一致性。来源清单检查只读取本地 `docs/`，只要资料清单完整就能在没有代码参考仓库的环境运行；Blume 校验和构建另有 GitHub Releases API 读取与缓存行为，需要分别核对。

有本地参考仓库时再执行：

```bash
REFERENCE_CODE_ROOT=/path/to/reference-code npm run check:local
```

升级上游时先核对差异和相关页面，再更新 `ref`、引用链接及正文中的版本。板卡记录变化时先审查文件，再更新 SHA-256。官方内容导入需保留来源、版本和授权信息，批量 RST 转换及自动同步作为后续扩展。
