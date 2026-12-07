---
title: "知识与工具"
description: "对话可用的只读工具、文档站 MCP 的后台配置与探活、文档站覆盖范围、软件知识/Skill 的只读状态与工具调用审计。"
type: knowledge
module: platform
chip: none
framework: n/a
sdkVersion: n/a
kind: guide
provenance: curated
sources: [cloud-agent-readme, cloud-agent-chip-docs, cloud-agent-docs-settings, cloud-agent-chat-service]
reviewStatus: source-checked
---

## 当前工具

| 工具 | 用途 | 数据来源 |
| --- | --- | --- |
| `list_chip_docs` | 列出文档站页面与筛选值 | 文档站 MCP |
| `search_chip_docs` | 全文检索文档站 | 文档站 MCP |
| `read_chip_doc` | 按 route 读取页面全文 | 文档站 MCP |
| `search_software_knowledge` | 检索软件知识 | 文档站优先，失败回退本地缓存 |
| `get_software_skill` | 获取软件 Skill 步骤/清单 | 文档站优先，失败回退本地缓存 |
| `web_search` | 联网搜索 | `mcp.aimachip.com` 的 llmSearch 接口 |
| `get_current_time` | 当前日期时间 | 本地，默认 `Asia/Shanghai` |

所有工具都是**只读**；写入/危险级工具当前默认拒绝，等待后续接入用户确认。

## 文档站 MCP 配置

配置入口：**管理后台 → 能力与知识 → 知识与工具 → 文档站 MCP 接入**。参数默认值内置在代码里，页面打开时直接显示默认值；保存后写入 `docs_settings` 表，**下一轮对话立即生效**，不用改配置文件或重启服务。

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| MCP 地址 | `https://jxdocs--lumincc-north-multi-v1--7jgxq8y8tx2h.code.run/mcp` | 文档站的 Streamable HTTP MCP 端点；本地开发可填 `http://localhost:4321/mcp` |
| 文档站页面地址 | 留空时由 MCP 地址去掉 `/mcp` 推导 | 后台「查看文档」跳转用 |
| 启用 | 开 | 关闭后芯片文档工具整体不可用 |
| 请求超时 | 20000ms（1000–120000） | 单次工具调用 |
| 握手超时 | 10000ms（1000–60000） | MCP initialize |

- **测试连接**：现场握手并统计文档页数，用来确认地址填对；**恢复默认值**：把表单填回内置默认。
- **优先级**：数据库 > 环境变量 > 内置默认。历史部署若仍设置 `SMARTPI_DOCS_*`，只作为默认值兜底。
- **容器网络**：文档站 Docker 部署把端口映射到宿主机 4322 时，`app` 容器里不能用 `localhost`，要填宿主机可达地址或公网域名。
- **熔断**：连续失败 3 次后暂停 60 秒，工具直接返回可读提示，避免每轮对话都卡在超时上。
- **冒烟**：`npm run docs:smoke`（握手、`list_pages`、`search_docs`、`get_page` 四项）。

### 文档站的覆盖范围

文档站按模块组织，`contentType` 可选 `knowledge` / `doc` / `changelog`。当前模块包括：

| 模块 | 内容 |
| --- | --- |
| `software` | 技术选型、安全、验收、部署、集成与软件 Skill |
| `platform` | 平台能力、对话/简报、工具、硬件工作台、模型、部署 |
| `hardware` | KiCad 生成链、选型与器件目录、布局与验证 |
| `examples` | 产品方案示例 |
| `aimachip` | 机芯智能 7 个离线语音模组的选型、供电与音频、串口与烧录 |
| `esp32` / `stm32` | 芯片与 SDK 资料地图 |

检索约定：`filters` 值区分大小写且精确匹配；`sdkVersion`、`chip` 是资料基线；`source-checked` 只表示静态来源核对，编译与硬件验证仍需另行确认。结果限制：`list_chip_docs` 默认最多 50 页，`search_chip_docs` 默认 5 条（最多 10），`read_chip_doc` 单页超过 20000 字符会截断。

> 文档站 MCP 目前**只服务对话助手**，不进入 PCB 生成链路。硬件生成用的是本机 KiCad 库和后台器件目录，见[design.yaml 与器件目录](/hardware/design-spec)。

## 软件知识的现状

软件知识与 Skill 已迁移到文档站，对话工具优先查文档站，失败才回退 `software_knowledge` / `software_skills` 本地缓存。**管理后台 → 知识与工具**中的软件知识/Skill 已改为只读，并提供“查看文档”跳转，不再写入数据库。

## 工具调用审计

每次工具调用（成功、失败、拒绝）都会写入 `tool_call_audits`，可在 **管理后台 → 知识与工具 → 工具调用审计** 按工具名/状态筛选。

审计字段包括：工具名、权限、参数、结果预览、错误、耗时、用户/会话。排障时先看审计，再看服务日志。

## 检索使用建议

1. 先调用 `list_chip_docs` 确认有哪些页面和 facet 值，再检索。
2. 用 `search_chip_docs` 拿 route 和摘要，善用 `contentType` 排除发布记录或只看 `knowledge`；不要直接把整个文档站塞进上下文。
3. 用 `read_chip_doc` 读全文，注意 frontmatter 里的版本和核验边界。
4. 代码/配置以目标工程为准；文档只说明“适用什么、边界在哪”。

## 当前限制

- 文档站是外部服务，首次握手可能较慢；对话应设置超时和降级。
- 工具结果是文本，当前没有结构化的引用对象；页面里的来源需要人工/模型识别。
- 软件知识与芯片文档分成两套工具，但都优先查同一个文档站。

## 相关页面

- [对话与需求简报](/platform/chat-and-brief)
- [平台能力与边界](/platform/overview)
- [部署与运维](/platform/deployment)
- [机芯智能语音模组](/aimachip)
