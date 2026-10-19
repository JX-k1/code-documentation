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

先调用 `list_pages`，再选择已出现的 facet 值。知识类页面使用 `contentTypes: ["knowledge"]`；全站指南使用 `doc`。

```json
{
  "contentTypes": ["knowledge"],
  "filters": { "module": "esp32", "reviewStatus": "source-checked" }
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
- 筛选 `reviewStatus: source-checked` 可以排除待核实模板，正文仍需查看验证边界。
- Blume 的工具参数 `version` 指站点归档版本。SDK 基线使用 `filters.sdkVersion`。

读完文档后，使用现有代码检索工具在 `reference-code` 核对 API 签名、实现和依赖，再应用到当前工程。`sources` 是来源 ID 数组，完整信息在模块版本页和仓库的 `sources/<module>.json` 中。工具返回的 facets 用来定位适用范围；`get_page` 返回完整来源字段和正文。

## 验证运行服务

在项目根目录执行 `npm run test:smoke`，默认检查 `http://localhost:4321` 的页面、Markdown、LLM 索引及 MCP，需要运行构建后的预览或 Node 服务。开发服务使用 `npm run test:smoke -- --dev`，检查页面、Markdown 与 MCP。可通过 `DOCS_BASE_URL` 指定另一个地址。维护者扩展方法见 [补充与扩展](/contributing)。
