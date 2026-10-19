---
title: 项目发布与更新日志维护
description: 项目版本、GitHub Release 正文、发布顺序与内容验收指南。
type: doc
module: knowledge-base
kind: guide
---

## 发布记录从哪里来

[更新日志](/changelog)在构建时读取 [JX-t11/code-documentation Releases](https://github.com/JX-t11/code-documentation/releases)，只收录正式发布，默认最多 100 条。初始发布为 [v0.1.0](https://github.com/JX-t11/code-documentation/releases/tag/v0.1.0)。顶部英文导航 `Guides / ESP32 / Changelog` 分别进入通用指南、芯片资料和发布记录，本页负责说明维护流程。

站点使用 Blume `2.2.4` 原生 `githubReleases()`，同时保留本地 `docs/` 内容源。Release 是发布说明的唯一来源，不在 `docs/changelog/` 重复保存正文，也不把 Blume 上游的发布当作本项目发布。

## 分清版本的用途

| 对象 | 用途 | 更新方式 |
| --- | --- | --- |
| Git tag 与 GitHub Release | 固定项目状态，记录变更、验证和升级方法 | 在审阅过的提交上发布 `vX.Y.Z` |
| Changelog | 展示上述正式发布 | 重新构建时从 GitHub 获取 |
| 页面 `sdkVersion`、来源 `version` / `ref` | 说明某份技术资料适用的 SDK 基线与证据 | 核对来源后逐项更新 |
| Blume `versions` | 保留可浏览的整站历史文档 | 当前未启用；有需求时先完成 `AGENTS.md` 第 8 节的适配 |

兼容勘误和小修订递增 patch，新增资料集合、模块或兼容能力递增 minor，不兼容路由、字段或接口调整递增 major。`0.x` 阶段的不兼容变更至少递增 minor，并说明迁移影响。项目版本根据实际变化选择，与 SDK 和 Blume 的版本分别管理。

Release 使用内置 `type: changelog`。例如 tag `v0.1.0` 对应 `/changelog/v0-1-0`，元数据为 `changelog.version: "0.1.0"`。发布记录没有芯片资料的 `module`、`sdkVersion`、`sources` 或 `reviewStatus` 字段，不能代替技术来源审核。

Agent 用 `contentTypes: ["changelog"]` 查询各条发布，再用返回的 route 调用 `get_page`。生成的 `/changelog` 时间线可直接用 `get_page` 读取；它本身不作为一条内容进入 `list_pages` 或全文搜索。`llms.txt` 列出发布链接，`llms-full.txt` 收录去掉 frontmatter 的正文；需要元数据时读取条目的 Markdown。示例见 [Agent 接入](/agent-access)。

## 一次发布的顺序

1. 整理当前文档、来源和变更范围；核对路由、字段及兼容性影响。
2. 运行 `npm run check`、`npm test`、`npm run build`；涉及本地来源时加 `npm run check:local`。如有开发服务运行，使用 `npm run build -- --isolated` 避免覆盖它的生成目录。
3. 按下面模板准备正文，记录实际验证结果和未执行项目。此时新 Release 尚未创建，发布后的站点验收单独记录。
4. 按已授权范围提交、推送和发布。确认拟发布提交已在远端，并选择未占用的版本；普通内容修改不自动创建 tag 或 Release，既有 tag 保持不变。
5. 推送指向已审阅提交的新 tag，再用它创建正式 GitHub Release。多行正文使用 `--notes-file`，先通过本机 `gh release create --help` 核对参数支持。
6. 重新构建站点，核对实际 Release 已进入时间线、Markdown、MCP 和 LLM 内容；配置了站点 URL 时同时检查 RSS。

## 发布正文模板

模板中的占位内容须替换成实际信息，未执行的验证如实标注。发布正文使用 Markdown，无需知识库页面的 frontmatter。

```markdown
本次发布：<vX.Y.Z>，基线提交：<完整 SHA>。
比较范围：<上次 tag> 至 <本次 tag>。

## 变更

- <新增或修复的具体行为，涉及的模块、页面和来源>

## 适用范围与升级

- <SDK 基线是否变化；受影响的路由、字段或命令>
- <重建、环境变量、迁移或兼容性要求>

## 验证

- <环境、命令和实际结果>
- <发布后站点验收结果，或标注待执行>
- <固件编译、烧录、硬件验证各自的执行情况>

## 风险与未确认事项

- <已知限制、来源缺口、未验证范围和后续核对方法>
```

正文优先链接 GitHub 固定提交或实际存在的站点地址，不发明域名和未来页面，也不把静态来源审核写成硬件验证。

## 创建正式 Release

以下是发布任务的操作参考。先核对远端 `origin`、工作区差异、拟发布提交及同名远端 tag。版本和完整提交由审阅结果确定，不直接把任意工作区 HEAD 当作发布基线。

将正文写入临时文件并审阅，然后执行下列命令；`vX.Y.Z` 和 `REPLACE_WITH_REVIEWED_COMMIT` 都必须替换。示例中的格式检查会拒绝原样占位值。

```bash
release_notes=$(mktemp)
# 用编辑器将上方模板填写为实际正文，保存到 "$release_notes"

tag=vX.Y.Z
release_commit=REPLACE_WITH_REVIEWED_COMMIT
# 下列命令作为一个整体执行；任何核对失败即停止
(
  set -eu
  printf '%s\n' "$tag" | rg -q '^v[0-9]+\.[0-9]+\.[0-9]+$'
  printf '%s\n' "$release_commit" | rg -q '^[0-9a-f]{40}$'
  test -s "$release_notes"
  test -z "$(git status --porcelain)"
  test "$(git remote get-url --push origin)" = https://github.com/JX-t11/code-documentation.git
  test "$(git ls-remote --exit-code origin refs/heads/main | cut -f1)" = "$release_commit"
  if git show-ref --verify --quiet "refs/tags/$tag"; then exit 1; fi
  existing_tag=$(git ls-remote --tags origin "refs/tags/$tag" "refs/tags/$tag^{}")
  test -z "$existing_tag"
  git tag -a "$tag" "$release_commit" -m "SmartPi Code Documentation $tag"
  git push origin "refs/tags/$tag:refs/tags/$tag"
  test "$(git ls-remote --exit-code origin "refs/tags/$tag^{}" | cut -f1)" = "$release_commit"
  gh release create "$tag" --repo JX-t11/code-documentation \
    --title "SmartPi Code Documentation $tag" --notes-file "$release_notes"
  gh release view "$tag" --repo JX-t11/code-documentation
)
```

创建时不带 `--draft` 或 `--prerelease`。完成后核对 tag、发布日期、正文和正式发布状态；只有 tag 不会产生本站条目。若 tag 已推送而后续失败，保留正文文件，核对现状后从失败步骤恢复，不覆盖旧 tag 或重复创建发布。

## 重建与验收

Release 在构建时读取，运行中的服务不会轮询 GitHub。Compose 更新流程为：

```bash
docker compose restart docs
docker compose up -d --wait --wait-timeout 600
# 将 v0.1.0 替换为本次需要确认的真实 tag
docker compose exec -e DOCS_BASE_URL=http://127.0.0.1:4321 \
  -e DOCS_EXPECT_RELEASE=v0.1.0 docs npm run test:smoke
```

修改 `GITHUB_TOKEN` 或 `DOCS_SITE_URL` 等环境变量后，需要重新创建容器，见 [部署说明](/deployment)。不用 Compose 时，重新构建并重启 Node 服务，再对实际端口运行 smoke。

公共仓库可匿名读取，`GITHUB_TOKEN` 用于认证和提高 API 额度。令牌放在部署环境或被忽略的 `.env`，不进入代码、正文和命令输出。`.blume/cache/` 的持久卷保留成功快照：独立 `blume build` 在 API 失败时可能警告后使用旧数据，首次无缓存也可能得到空日志。**当前 Docker 启动会先执行 `blume validate --strict`，远端源警告会阻止启动，即使有缓存也需要先恢复 API 访问。**

完整 smoke 会确认发布记录存在，并在设置 `DOCS_EXPECT_RELEASE` 时归一化核对指定版本。仍需检查正文中的关键变更和真实验证范围，首页健康不能替代发布验收。

| 核对面 | 应确认的内容 |
| --- | --- |
| GitHub | tag 指向审阅提交，标题、日期、正文正确，发布状态正式 |
| 时间线与正文 | `/changelog` 链接到本次条目，正文包含实际变更 |
| Markdown 与 MCP | 时间线、条目 Markdown 和 `get_page` 一致，按 `changelog` 类型能检索到条目 |
| 当前知识库 | 页面、模块和 SDK facets、中文搜索、导航及 LLM 索引继续通过 smoke |
| RSS | 设置实际绝对 `DOCS_SITE_URL` 并重建后，`/changelog/rss.xml` 含最近发布及正确链接；默认保留最近 50 条，验证更旧 tag 时 smoke 改查最新条目 |

`DOCS_SITE_URL` 使用实际访问地址。本地验证可以设置为 `http://localhost:4322`；公开部署使用它自己的正式地址。未配置时构建不生成 RSS，不使用虚构域名消除提示。发布缺失时先排查状态、API 额度、认证、网络和构建日志，恢复后重新构建验证。
