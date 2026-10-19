# SmartPi Code Documentation — Agent 工作约定

本文件面向在本项目中补充文档、维护知识库或修改框架的 AI Agent。开始工作前阅读本文件；`CLAUDE.md` 指向本文件，规则只维护一份。用户当前任务决定工作范围，常规资料整理、编辑和必要验证在授权范围内直接完成。

## 1. 项目目标与边界

- 本项目是**面向开发 Agent / AI 的多芯片文档知识库**，人通过页面抽查内容和来源。默认使用简体中文，保留 API、配置项、命令和原始产品名称。
- 模块按芯片生态组织，如 `esp32`、未来的 `stm32`，不是按业务应用拆分。当前已注册模块以 `modules/*.json` 为准。
- 文档提供适用范围、开发方法、来源地图、板卡记录、排错和源码索引；完整工程、驱动与上游仓库仍放在 `../AutoCode/dev/reference-code/`。
- 保留参考库原貌，包括上游 `docs/` 和子模块版本。不要为写文档而修改参考库、更新子模块、安装其依赖或在其中构建；示例实验使用独立工作副本。
- 沿用单一 Blume 文档 MCP `/mcp`，通过模块、芯片、框架等字段筛选；核对实现继续使用现有代码检索工具或直接只读查看源码。不要为新增模块另建 MCP。
- 不把未来计划写成已有能力；不把静态资料核对写成编译、烧录或硬件实测通过。

## 2. 开始任务时先看什么

按本次任务选读，避免无目的遍历整个参考库：

| 文件 | 作用 |
| --- | --- |
| `README.md` | 项目定位、当前内容、开发与 Docker 入口 |
| `docs/contributing.md` | 面向维护者的内容与来源约定 |
| `templates/knowledge.md` | 新增模块资料的正文和 frontmatter 模板 |
| `modules/<id>.json` | 模块注册、标题和侧栏 |
| `sources/<id>.json` | 当前模块可引用的来源 ID、提交、路径与摘要 |
| `docs/<id>/versions.md` | 该模块的版本基线与兼容性边界 |
| `lib/content-schema.mjs` | 页面字段、枚举和检索 facets 的实际定义 |
| `lib/modules.mjs` | 模块 ID、路由及导航的实际校验规则 |
| `scripts/check-sources.mjs` | 来源清单、页面归属与本地来源的实际校验规则 |
| `docs/agent-access.md` | MCP 调用与筛选语义 |
| `docs/deployment.md` | Docker 启动、内容发布及依赖更新 |
| `docs/releases.md` | 项目版本、Release 正文、发布顺序与真实内容验收 |

执行命令前确认当前目录是本项目根目录，即存在 `package.json` 和 `blume.config.ts` 的目录。文档中的 `llm_train/code-workplace/code-documentation` 是工作区位置，不是在项目内再次拼接的相对路径。

字段与命令应对照实际代码和 `package.json`；发现约定与实现冲突时，在任务范围内一起修正相关说明，不另造一套规则。搜索优先使用 `rg` / `rg --files`，排除 `node_modules/`、`.blume/` 和 `dist/`。

## 3. 内容放在哪里

| 内容 | 位置与规则 |
| --- | --- |
| 知识库使用、贡献、部署等公共说明 | `docs/*.md`，使用 `type: doc`；发布维护指南为 `docs/releases.md`（`/releases`） |
| 项目发布记录 | 本项目 GitHub Releases，经原生 source 生成 `type: changelog`；不在 `docs/changelog/` 复制 |
| 芯片生态资料 | `docs/<module>/...`，使用 `type: knowledge` |
| 模块入口与版本地图 | `docs/<module>/index.md`、`versions.md` |
| 官方资料地图、必要的原文导入 | `official/` |
| 开发步骤与迁移方法 | `guides/` |
| 板卡型号、接线、硬件限制与记录 | `boards/` |
| 代码仓库中的实例入口 | `examples/`，以链接和适用条件为主 |
| 错误现象、排查路径与解决记录 | `troubleshooting/` |

子目录按实际内容增加，不要求每个模块都建齐。先搜索已有页面；同一适用范围的同一主题优先完善原页，需要独立版本或板型时再拆页并相互链接。文件名和路由使用简短、稳定的小写英文与连字符。

`docs/<module>/index.md` 的路由是 `/<module>`；子目录的 `index.md` 同理。站内链接使用 `/esp32/guides/...` 这样的路由，不写 `docs/` 前缀或 `.md` 后缀。改名或移动页面时同步修复侧栏、正文链接、首页及配置中的相关引用。

## 4. 在现有模块新增一篇文档

1. **确定问题和范围**：明确读者要解决的问题、模块、芯片或系列、SDK、版本、板卡和前提条件；先读模块版本页及相关旧文档。
2. **查真实依据**：从已登记来源核对原文、源码、头文件或工程清单；新增来源先登记到 `sources/<module>.json`。不要凭记忆补齐 API、引脚、参数单位或兼容性结论。
3. **复制模板并填写元数据**：从 `templates/knowledge.md` 建页，删除占位内容。初始 `reviewStatus` 为 `needs-review`，完成来源核对后再调整。
4. **写清方法与边界**：页面标题由 frontmatter 的 `title` 自动显示，正文从导语或 `##` 小节开始，不再添加重复的 `#` 一级标题。说明用途、适用条件、步骤或结论、关联源码、来源和实际验证结果。只提供示意片段时说明缺失的初始化、依赖及配置，不能称为完整可运行工程。
5. **建立发现入口**：把页面路由加入 `modules/<module>.json` 的合适侧栏分组，并从相关索引页链接。跨模块链接可以出现在正文；模块侧栏路由必须属于本模块。
6. **按第 10 节验证**：修复本次引入的问题，交付时说明新增或更新的页面、来源与版本、完成的检查和未确认事项。

新增公共说明使用 `type: doc`，放在 `docs/` 根目录；需要显示在公共侧栏时修改 `blume.config.ts`。不要把芯片内容伪装成公共说明来绕过来源检查。

## 5. 页面元数据契约

Blume 使用严格 frontmatter 校验。新增自定义字段前必须先扩展 schema 和相应检查，不能只在 YAML 中自行添加。

模块资料示例，实际使用时替换成该页面的真实值：

```yaml
---
title: "页面标题"
description: "解决的问题与适用条件"
type: knowledge
module: esp32
chip: esp32-family
framework: esp-idf
sdkVersion: v5.5.4
kind: guide
provenance: curated
sources:
  - esp-idf
reviewStatus: needs-review
---
```

| 字段 | 必须遵守的规则 |
| --- | --- |
| `title` / `description` | 非空；标题明确主题，摘要说明用途和关键限制 |
| `type` | 模块资料为 `knowledge`；公共说明为 `doc` |
| `module` | 已注册 ID，与 `docs/<module>/` 目录和来源清单一致 |
| `chip` | 沿用模块已有小写标识；系列资料可用 `esp32-family`，具体芯片如 `esp32-s3` |
| `framework` | 实际框架，如 `esp-idf`；多框架为 `mixed`，未知为 `unconfirmed` |
| `sdkVersion` | 真实资料基线，如 `v5.5.4`；多版本为 `mixed`，未知为 `unconfirmed` |
| `kind` | 仅允许 `overview`、`source-map`、`guide`、`board`、`troubleshooting`、`example-index`、`standard` |
| `provenance` | `curated` 为整理，`local-note` 为本地记录，`official-excerpt` 为保留官方性质的原文摘录或导入 |
| `sources` | 至少一个当前模块来源清单中的 ID；正文写明各来源支持哪些结论 |
| `reviewStatus` | `needs-review` 或 `source-checked`；涉及任何 `pending` 来源时必须为 `needs-review` |

公共说明仅使用以下业务字段，另加 Blume 支持的内置字段：

```yaml
---
title: "公共说明标题"
description: "公共说明摘要"
type: doc
module: knowledge-base
kind: guide
---
```

其中 `kind` 只允许 `overview`、`guide`、`standard`。公共说明必须直接位于 `docs/` 根目录。

发布记录使用 Blume **内置 `type: changelog`**，由 GitHub Releases source 生成标题、日期、版本与正文。不为 Release 扩展知识资料 schema，不附加 `module`、`chip`、`framework`、`sdkVersion`、`kind`、`provenance`、`sources`、`reviewStatus` 等资料字段；不要把 Release 标为 `knowledge` 或伪造来源登记。查询发布记录使用 `contentTypes: ["changelog"]`，技术结论继续读取当前 `knowledge` 的来源、适用范围和验证边界。tag `v0.1.0` 归一化为 `changelog.version: "0.1.0"`，路由为 `/changelog/v0-1-0`；SDK 与 MCP 归档版本仍分别管理。`list_pages` / `search_docs` 返回各 Release，自动 `/changelog` 索引仅由 `get_page` 读取；`llms.txt` 列出 Release 链接，`llms-full.txt` 收录去掉 frontmatter 的正文。

### 检索字段的影响

`module`、`chip`、`framework`、`sdkVersion`、`kind`、`provenance`、`reviewStatus` 是模块资料的 facets。MCP 的 `filters` 区分大小写并精确匹配；多个键需同时满足。

- `chip=esp32-s3` 不会自动返回 `esp32-family`；不要为提高命中率把通用资料标成某个具体芯片。
- `sdkVersion=v5.5.4` 不会自动返回 `mixed`；跨版本页面要在正文列明差异，必要时拆页。
- Blume 工具的 `version` 是站点归档版本；SDK 版本使用 `filters.sdkVersion`。
- `sources` 是追溯信息，不是当前 facet。新增检索字段须同步修改 `lib/content-schema.mjs`、Agent 接入说明及受影响的测试。

## 6. 来源登记与事实核对

来源清单检查只扫描本地 `docs/`，不扫描远端生成的 Release 内容；Release 不能替代来源审核，也不能据此给资料页标记 `source-checked`。

来源清单为 `sources/<module>.json`，顶层必须包含 `schemaVersion: 1`、对应的 `module` 和非空 `sources` 数组。来源 ID 在模块内唯一，已有 ID 保持稳定。只允许当前检查器支持的三种来源：

| `kind` | 必填字段（均含 `id`、`kind`） | 说明 |
| --- | --- | --- |
| `git` | `repository`、`localPath`、`ref`、`paths` | 仓库 URL、参考库内的仓库路径、40 位小写提交 SHA、至少一个仓库内路径；可加 `version`、`note` |
| `local` | `localPath`、`sha256`、`note` | 本地文件相对路径、64 位小写 SHA-256、来源性质及限制 |
| `pending` | `note` | 明确待补证据；不能支持 `source-checked` 页面 |

`localPath` 相对于 `REFERENCE_CODE_ROOT`，Git 来源的 `paths` 相对于该来源仓库；使用 `/`，不写绝对路径、`..` 或反斜杠。默认参考库为 `../AutoCode/dev/reference-code`，可用环境变量指定等价目录。

- Git 原文优先链接到 `blob/<完整提交>/...` 或 `tree/<完整提交>/...`。正文同时提供仓库标识与相对路径；不要把本机绝对路径当作可发布的来源链接。
- 记录 SDK 发布版本与实际提交；不要仅写会变化的 `master`、`main`、`latest`。动态网页需记录明确版本、原始 URL 和本次核对时间，说明是否与源码快照一致。
- 当前没有 `web` 来源类型。只有网页而没有可登记的 Git / 本地证据时，正文保留原始 URL、版本与核对时间，清单用 `pending` 说明缺口，页面保持 `needs-review`；需要正式支持网页来源时，在任务范围内扩展 schema、检查器、测试和约定。不得伪造 `ref` 或 `sha256`。
- Git HEAD 相同不表示工作区干净。引用本地 Git 文件前查看相关文件的只读差异；固定提交链接只能支撑该提交内的内容。本地改动不能冒充上游事实。
- `source-checked` 仅表示逐项静态核对了相关来源、版本与引用。命令通过、清单合法或 HEAD 相同，都不能单独证明正文结论正确。
- 更新来源前先审查差异和受影响页面，再同步修改提交、摘要、固定链接、正文及版本地图。不得只更新摘要或降低校验来消除报错；需要同时保留多个版本时，使用可区分的来源 ID 并明确各页的基线。
- 官方原文导入应保留来源、版本、授权及必要声明，处理图片和链接；翻译或改写明确标注。默认先做资料地图和必要摘录，批量导入或同步属于独立任务。

### 板卡、代码和验证记录

区分芯片能力、官方开发板、第三方板、本地观察与推测。不能从芯片型号推导具体板的 Flash/PSRAM、GPIO、外设、供电或 USB 连接；不能把 BOX 的 BSP 配置套用到第三方板。未确认内容列为待核实。

代码片段和命令须与实际版本匹配，写明目标、依赖、配置、参数单位、执行目录和前提；路径、端口或接线使用占位值时解释如何确定。静态核对、固件编译、烧录和硬件运行分别记录。实测记录至少包含版本或提交、板型、接线、关键配置、执行命令及观察结果；未执行就明确写未执行。

## 7. 新增芯片模块

在项目根目录使用现有脚手架，`sample-chip` 仅为示例，不能为演示而把占位模块加入实际项目：

```bash
npm run new:module -- --id sample-chip --title "Sample Chip" --description "资料范围"
```

脚手架生成五个文件：模块注册、来源清单、概览、版本页和入门指南。模块 ID 使用小写字母、数字和连字符，以字母开头，不含连续或末尾连字符；不能占用保留 ID `index`、`mcp`、`changelog` 或已有公共页面路由；`docs/releases.md` 同样会阻止 `releases` 作为模块名，不能覆盖已有目标。

生成后依次补齐真实来源、三篇骨架页、所需主题、模块侧栏及 `docs/index.md` 的模块入口。清除占位文案；证据尚缺时保留 `pending` / `needs-review` 并明确缺口。模块从 `modules/*.json` 自动加载，通常无需修改 `blume.config.ts` 或 MCP；修改注册清单后重启开发服务，发布前重新构建。

模块侧栏只支持本模块路由字符串和 `{ "label": "分组", "items": [...] }` 递归分组。文件名必须为 `<id>.json`，保持 `schemaVersion: 1`，不要加入未定义字段。

## 8. 文档版本管理

依据 [Blume Versioning](https://useblume.dev/docs/content/versioning)，并已与本项目锁定的 Blume `2.2.4` 随包文档和实现核对。后续升级 Blume 时重新确认行为。

### Git tag、Release、Changelog 与 SDK 的关系

| 对象 | 本项目记录方式 | 用途 |
| --- | --- | --- |
| 项目与文档的修改历史 | Git 提交 | 追踪正文、来源清单、模块注册、schema 与配置的完整变化 |
| 项目发布点 | Git tag `vX.Y.Z` 指向已核对的提交 | 固定该次发布的项目状态；不自动创建可浏览的整站归档 |
| 发布说明 | 本项目 GitHub Release 关联上述 tag | 说明该次范围、真实验证、风险与升级注意事项 |
| 更新日志 | 原生 `githubReleases()` 将 Release 映射为 `type: changelog` | `/changelog` 展示正式发布；不是 SDK 兼容性证据 |
| 资料适用的 SDK / 框架版本 | 页面 `sdkVersion`，以及来源清单的 `version` / `ref` | 判断 API、工程和硬件配置是否适用；各模块可独立演进 |
| 知识库某次发布的整站快照 | Blume `versions`、`docs/<snapshot-id>/` | 保留某次文档发布时的内容，不等同于某个模块的 SDK 版本 |

Git 远端 `origin` 为 `https://github.com/JX-t11/code-documentation.git`。初始发布 `v0.1.0` 的 tag 对应提交 `45d9e37877e476bf3efc6051abfc35f4a835660f`，保持既有 tag / Release 不变。提交、推送、部署和创建新 tag / Release 按用户的授权范围执行；既有会话授权持续有效，不为已授权的步骤重复请求确认。普通内容修改不会自动创建新 tag 或 Release。

当前 `blume.config.ts` **没有启用 `versions`**。日常补充资料或跟进 SDK 版本时，维护当前文档、来源及 `sdkVersion` 即可；不要因为增加一个 SDK 版本就复制整个站点。只有任务需要保留可浏览的知识库历史发布时，才实施整站快照。

### 项目发布规则与顺序

- 项目版本按 `vX.Y.Z` 递增：兼容的勘误、链接或小修订递增 patch；新增资料集合、模块或兼容能力递增 minor；不兼容路由、元数据或接口调整递增 major。`0.x` 阶段的不兼容变更至少递增 minor 并明确迁移影响；版本由本项目变化决定，不跟随 ESP-IDF 等 SDK 或 Blume 版本。
- 发布正文以真实版本、基线提交和变更范围开头，列出新增 / 修复、受影响模块与 SDK 基线、实际执行的验证、未验证项目、风险及升级方法。使用 `/releases` 的模板；不把计划、静态来源审核、健康检查写成固件实测或完整发布验收。
- 顺序是先整理当前文档与来源、核对差异并完成 check / 测试 / build，准备和审阅正文；获得发布授权后再核对提交和远端、创建并推送新 tag、用既有 tag 创建正式 Release；最后重新构建站点并核对实际发布内容。示例命令见 `docs/releases.md`，多行正文使用 `--notes-file`，先查本机 `gh` 帮助，不假定支持 `--verify-tag`。
- 当前保留 `filesystem({ root: "docs" })`，并使用 `githubReleases({ prefix: "changelog", owner: "JX-t11", repo: "code-documentation", drafts: false, prereleases: false })`。它默认最多读取 100 条本项目 Releases，不追踪 Blume 上游；Blume 仍固定 `2.2.4`。`/changelog` 为生成页，标题 `Changelog`。顶部导航使用英文 `Guides / ESP32 / Changelog`：通用指南、各芯片模块与发布记录各自显示对应侧栏；芯片 tab 从 `modules/*.json` 自动生成，模块标题使用芯片英文名称。`Guides` 侧栏提供 `/releases` 维护指南。
- `components.ts` 注册 `components/NavigationLayout.astro`，在更新日志页面把已加载的发布条目补入渲染导航，继续使用 Blume 原生布局和版本分页。显式 `navigation.sidebar` 不会自动发现远程条目；不要手写发布路由，也不要移除包装层后让详情页回退到整站目录。包装层对更新日志禁用预生成导航片段，避免片段中的分组编号与补入条目后的树不一致；其余页面沿用原生导航片段。
- Release API 在构建时读取，运行中的新 Release 需重建。Compose 按第 11 节先 `restart docs` 再 `up -d --wait --wait-timeout 600`，可选 `GITHUB_TOKEN` 提高公开 API 限额；不把令牌写入正文或配置代码。环境变量变化需要重新创建容器。
- 独立 `blume build` 在 API 失败时可能告警后继续，回退 `.blume/cache/` 旧快照；首次无缓存也可能以空 changelog 构建成功。当前 `scripts/docker-start.sh` 先执行 `npm run check`，其中 `blume validate --strict` 会把 source 离线 / 不可用告警（`SOURCE_OFFLINE` / `SOURCE_UNAVAILABLE`）视为失败，因此当前 Docker 启动即使有缓存也会停止，不能把缓存当作重启成功的保证；保留严格策略，不通过修改启动脚本绕过。必须对照 GitHub 的真实 tag、标题、日期和正文检查 `/changelog`、条目页、Markdown 与 MCP；smoke 使用 `DOCS_EXPECT_RELEASE=v0.1.0`（新发布换实际 tag）归一化核对版本，不能只看健康状态。
- `DOCS_SITE_URL` 为实际访问的绝对 URL 并重新构建后，提供 `/changelog/rss.xml`。本地验证可以使用 `http://localhost:4322`，公开部署使用正式地址；未配置时不生成 RSS，不设置虚构域名。验证时区分本地地址与公开部署。

### Blume 快照的实际行为

- 当前内容位于 `docs/`，URL 保持 `/esp32/...` 等无版本前缀形式；`versions.current.label` 是当前树的展示名称，不是 SDK 基线。
- `blume version <id>` 将当前内容树复制到 `docs/<id>/`，排除已有快照，并尝试在 `blume.config.ts` 注册归档版本。`<id>` 同时是目录与 URL 段，须以字母开头，且不能与语言代码或现有模块、页面和路由冲突；例如 `v1.0`。归档列表按新到旧排列。
- 复制会把 Markdown 中指向已复制页面的根绝对链接加上快照前缀；未复制的目标仍指向当前页面。行内代码和代码块保持原样，所以代码示例、JSON 中的 URL 仍需人工核对。若 CLI 无法改写配置，必须按提示完成注册，不能把未注册目录当成成功归档。
- 快照冻结后，日常编辑留在当前树，不覆盖或复用已有快照 ID。旧页默认显示归档提示，并将 canonical 指向存在的当前对应页；无当前对应页时指向自身。特殊发布需求可配置 `canonical: self` 或 `noindex`，无需日常修改。
- 本项目显式侧栏只应用于当前文档；归档侧栏从快照自身文件生成。不能假定 `modules/*.json` 中的分组会自动保留到归档，应在快照文件内保留所需导航元数据并实际检查。
- 每份快照都会增加内容、导航和搜索索引体积。博客、changelog、生成的 API reference 和自定义页面不随文档树归档。

### 在本项目启用前必须完成的适配

官方 CLI 能复制内容，不代表本项目的来源契约已支持归档。当前 `scripts/check-sources.mjs` 递归检查全部 `docs/`：`docs/v1.0/esp32/...` 会违反模块目录归属，快照中的公共说明也会违反“直接位于 docs 根目录”的规则。`sources/`、`modules/`、`lib/` 和根目录 Agent 规则在内容树之外，不会由该 CLI 一并冻结。

在实施快照的同一任务中：

1. 让模块与来源校验按**已配置的快照 ID**识别目录前缀，继续核对快照内页面的真实模块、来源及引用；不能把整个归档目录排除检查来绕过错误。
2. 明确历史来源清单、模块注册与 schema 如何保存和读取，避免用当前来源覆盖历史依据；保留对应的完整 Git 提交或 tag，并记录其与站点快照 ID 的映射。检查来源提交、摘要、固定链接与快照正文一致。
3. 为当前页与归档页、未知或冲突 ID、历史来源和错误路径增加有意义的测试；更新贡献说明与 Agent 接入规则。
4. 适配就绪后用项目锁定的本地 CLI 创建快照，例如 `npm exec -- blume version v1.0`；检查新增目录、配置修改、链接和导航，提交到 Git，并重启开发服务或重新构建发布。查看已配置版本可用 `npm exec -- blume version`。
5. 完成 `npm run check`、`npm test`、`npm run build`，并验证当前与归档页、原始 Markdown、导航、中文搜索、MCP 及 LLM 索引。Docker 启动也执行来源检查，适配未完成的快照不能直接发布。

### 归档后的 Agent 检索规则

当前默认 Orama 搜索支持按站点版本限定。启用归档后：

- `search_docs` / `list_pages` 默认只查当前文档；`version: "v1.0"` 查该归档，`version: "all"` 跨站点版本。SDK 条件仍放在 `filters.sdkVersion`，两者可以同时使用。
- `get_navigation` 可指定归档 `version`；`get_page` 使用检索返回的带快照前缀路由，如 `/v1.0/esp32/versions`。
- `/llms.txt` 在当前内容之后按归档版本分段；`/llms-full.txt` **只包含当前内容**，不能用它证明已覆盖历史资料。各归档页有对应 `.md` URL。
- 默认先读当前文档；任务明确要求历史行为时再指定归档。跨版本结果必须标明站点快照和 SDK 基线，不把冻结旧页当作当前结论。

## 9. 框架维护约定

- 使用项目现有 ESM、Blume、Zod 和原生 MCP 实现。修改字段、导航或来源结构时同步相关文档与受影响的测试，不通过削弱检查器绕过数据问题。
- `package.json` 与 `package-lock.json` 一起维护，依赖按现有固定版本策略管理，保留 `.npmrc` 的安装设置。不要为了普通内容编辑升级依赖。
- 不手工修改 `node_modules/`、`.blume/`、`dist/`；它们是依赖或生成产物。不要引入本机 `.env`、令牌、密钥、私人端口信息或无关大文件。
- 保持中文检索配置和公共检索字段一致。MCP、页面、Markdown 与 LLM 索引都依赖构建内容；不要只验证首页就声称全部功能可用。
- 有效的流程约定更新后同步 `README.md`、相关站点说明和本文件中的受影响部分。`CLAUDE.md` 继续指向本文件，不复制第二份规则。

## 10. 验证与交付

本地环境以 `package.json` 的 Node 要求为准（当前为 `>=22.19.0`），使用项目 npm 配置。未安装依赖时先 `npm ci`；已有可用依赖时不必重复安装。

| 改动范围 | 验证要求 |
| --- | --- |
| 仅 `AGENTS.md`、`CLAUDE.md` 或其他非站点说明文字 | 核对命令、路径、规则一致性；修改链接时检查目标。不为纯文字改动新增测试或重建站点 |
| `docs/` 内容、模块注册或来源清单 | `npm run check`、`npm run build`；检查新增页面入口和元数据。使用或修改本地来源时另跑 `npm run check:local` |
| `lib/`、脚手架、校验脚本、schema、配置或依赖 | `npm run check`、`npm test`、`npm run build`；为实际新增或修复的行为维护有意义的测试 |
| 发布站点，或修改运行、检索、MCP 行为 | 在运行服务上执行 `npm run test:smoke`；新增模块还需确认其实际路由和 `module` 筛选结果 |

`npm run check` 包含 Blume 严格校验及来源/元数据检查，但不会自动核实外部来源的真实性或正文结论。`npm run check:local` 额外检查 Git HEAD、引用路径和本地文件摘要；参考库不在默认位置时：

```bash
REFERENCE_CODE_ROOT=/path/to/reference-code npm run check:local
```

运行服务的完整检查：

```bash
DOCS_BASE_URL=http://localhost:4322 npm run test:smoke
```

开发服务默认端口为 `4321`，用 `npm run test:smoke -- --dev` 验证；该模式不检查构建阶段才生成的 `/llms.txt` 与 `/llms-full.txt`。完整检查应针对构建后的 Node 服务、预览或 Docker 服务。发布更新日志还须按 `docs/releases.md` 对照真实 Release 做内容 smoke：设置 `DOCS_EXPECT_RELEASE=v0.1.0`（新发布换实际 tag），脚本会归一化 tag 核对条目；未指定预期版本的通用 smoke 或健康检查不能替代发布记录验收。

未运行的检查和缺失的参考库、工具链或硬件应如实说明，不宣称通过。交付报告至少说明改了什么、依据与适用版本、实际完成的验证、仍待核实的边界；无需逐条复述命令日志。

## 11. Docker 与发布操作

当前采用官方 `node:latest` 与代码挂载，依赖、生成文件、构建输出和 npm 缓存各用独立卷。运行服务以 `node` 用户只读读取项目源码；初始化服务准备挂载目录及卷所有者。不要为内容更新另建应用镜像。

用户要求运行或发布时，在项目根目录执行：

```bash
# 首次启动，或更新官方 Node 镜像
docker compose pull
docker compose up -d --wait --wait-timeout 600

# 发布挂载的文档或代码变更
docker compose restart docs
docker compose up -d --wait --wait-timeout 600

# 查看状态，并在容器中完成完整检查
docker compose ps -a
docker compose exec -e DOCS_BASE_URL=http://127.0.0.1:4321 docs npm run test:smoke
```

默认宿主机页面为 `http://localhost:4322`，MCP 为 `http://localhost:4322/mcp`，容器内为 `4321`。实际监听地址与端口以 `.env` / Compose 为准，不从文档中的示例值推断当前对外可达性。

普通文档修改不需要拉取镜像；启动脚本每次校验、测试并构建，依赖指纹未变则复用安装结果。修改 `.env` 后需重建容器，具体命令见 `docs/deployment.md`。Blume 升级通过更新依赖和锁文件完成，沿用部署文档中独立临时 Node 容器的写入方式。

只改本文件或 `CLAUDE.md` 不需要重启站点。服务、网络和数据卷操作限定在本项目；地址池不足时使用已核对未占用网段的可选覆盖文件，不清理其他项目网络。不在日常验证中删除依赖或数据卷，不覆盖已有 `.env`。
