---
title: Agent 与 MCP 接入
description: 使用统一文档 MCP 发现模块、按字段筛选并读取可追溯的 Markdown。
type: doc
module: knowledge-base
kind: guide
---

## 连接

站点运行后，使用客户端支持的 Streamable HTTP MCP 配置连接 `/mcp`。本地示例：

```json
{
  "mcpServers": {
    "smartpi-code-documentation": {
      "url": "http://localhost:4321/mcp"
    }
  }
}
```

以上是本地开发服务地址；默认 Docker 部署使用 `http://localhost:4322/mcp`。配置键因客户端而异，以其 HTTP MCP 配置方式为准。浏览器页面和 `/路径.md` 在本地开发时可用；首页 Markdown 为 `/index.md`。`/llms.txt` 与 `/llms-full.txt` 在构建时生成，使用预览或 Node 服务读取。

## 工具与发现顺序

| 工具 | 用途 |
| --- | --- |
| `list_pages` | 列出路由、标题、内容类型、facets，发现已有模块和字段值 |
| `search_docs` | 全文检索，结合 `filters` 限定范围 |
| `get_page` | 按路由读取包含 frontmatter 的完整 Markdown |
| `get_navigation` | 读取站点导航树 |

先调用 `list_pages`，再选择已出现的 facet 值。当前模块有 `software`、`platform`、`hardware`、`examples`、`aimachip`、`esp32`、`stm32`；知识类页面使用 `contentTypes: ["knowledge"]`，全站指南使用 `doc`，项目发布记录使用 `changelog`。

```json
{
  "contentTypes": ["knowledge"],
  "filters": { "module": "esp32", "reviewStatus": "source-checked" }
}
```

软件/平台页面示例：

```json
{
  "query": "验收清单",
  "contentTypes": ["knowledge"],
  "filters": { "module": "software" },
  "limit": 5
}
```

硬件/示例页面示例：

```json
{
  "query": "天气钟",
  "contentTypes": ["knowledge"],
  "filters": { "module": "examples" },
  "limit": 5
}
```

`search_docs` 示例参数：

```json
{
  "query": "I2C 超时",
  "contentTypes": ["knowledge"],
  "filters": { "module": "esp32", "framework": "esp-idf", "sdkVersion": "v5.5.4" },
  "limit": 5
}
```

读取结果中的路由：

```json
{ "route": "/esp32/official/esp-idf" }
```

## 筛选约定

`filters` 中多个键同时满足才会返回结果，值区分大小写且精确匹配。

- `chip: esp32-s3` 只匹配该值，通用资料的 `esp32-family` 需要另行搜索。
- `sdkVersion: v5.5.4` 不包含 `mixed`；概览与跨版本资料需要单独发现。
- `module: software` / `platform` 的页面通常 `chip: none`、`framework: n/a`、`sdkVersion: n/a`；`module: hardware` 使用 `framework: kicad`。`n/a` 表示不绑定，不是缺失值。
- 筛选 `reviewStatus: source-checked` 可以排除待核实模板，正文仍需查看验证边界；`module: examples` 的示例产品是 `needs-review`，表示方案示例、未整机实测。
- Blume 的工具参数 `version` 指站点归档版本。SDK 基线使用 `filters.sdkVersion`。

读完文档后，使用现有代码检索工具在 `reference-code` 核对 API 签名、实现和依赖，再应用到当前工程。`sources` 是来源 ID 数组，完整信息在模块版本页和仓库的 `sources/<module>.json` 中。工具返回的 facets 用来定位适用范围；`get_page` 返回完整来源字段和正文。

## 查询项目更新

[更新日志](/changelog) 在构建时从本项目的 GitHub Releases 导入正式发布记录。先发现实际条目路由：

```json
{ "contentTypes": ["changelog"] }
```

需要搜索发布说明时，调用 `search_docs`：

```json
{ "query": "初始", "contentTypes": ["changelog"], "limit": 5 }
```

再用 `get_page` 读取返回的路由，例如 `/changelog/v0-1-0`。`get_page` 也可直接读取 `/changelog` 的时间线索引；对应 Markdown 为 `/changelog.md`。GitHub 上新发布的内容需要站点重新构建后才会出现，缓存回退时可能仍为上次成功获取的记录。

发布条目的 `changelog.version` 是归一化后的项目发布版本，例如 GitHub 标签 `v0.1.0` 对应 `0.1.0`；它和 `filters.sdkVersion` 的 SDK 基线、工具参数 `version` 的站点归档分别使用。发布记录没有芯片资料的 `module`、`chip` 或 `reviewStatus` facets；带这些过滤条件查询发布记录会得到空结果。先以 `contentTypes` 定位记录，再读正文中的适用范围和验证情况。

发布记录用于了解变化，当前技术结论继续核对 `knowledge` 页面的来源和版本。发布流程见 [版本发布](/releases)。

## 验证运行服务

在项目根目录执行 `npm run test:smoke`，默认检查 `http://localhost:4321` 的页面、Markdown、LLM 索引及 MCP，需要运行构建后的预览或 Node 服务。开发服务使用 `npm run test:smoke -- --dev`，检查页面、Markdown 与 MCP。可通过 `DOCS_BASE_URL` 指定另一个地址。维护者扩展方法见 [补充与扩展](/contributing)。
