---
title: SmartPi Code Documentation
description: 按芯片、框架和版本检索开发资料，追溯官方文档与示例源码。
type: doc
module: knowledge-base
kind: overview
---

这里为开发 Agent 整理芯片、SDK、板卡、开发指南与代码示例索引。人也可以通过页面检查资料和来源。

先从 [ESP32 模块](/esp32) 和 [版本与来源](/esp32/versions) 开始。首期内容对应现有 `reference-code/code-examples-esp32/`，后续按相同约定新增芯片模块。

| 入口 | 用途 |
| --- | --- |
| [开始使用](/getting-started) | 确定芯片、框架和版本，选择资料与示例 |
| [Agent 接入](/agent-access) | MCP 工具、精确筛选、Markdown 读取 |
| [ESP32](/esp32) | ESP-IDF、IoT 组件、BOX 与第三方 S3 板资料 |
| [补充与扩展](/contributing) | 新增页面、来源记录和芯片模块 |
| [更新日志](/changelog) | 从 GitHub Releases 读取的项目正式发布记录 |
| [版本发布](/releases) | 发布流程、版本含义与历史文档的启用条件 |
| [Docker 部署](/deployment) | 容器运行、端口与域名配置、更新和验证 |

## 使用原则

先看适用范围，再读来源，最后核对目标项目的实际 API 与配置。文档中的 `source-checked` 表示已做静态来源核对，编译、烧录和硬件验证需要另行记录。

文档站保存说明、地图和索引。完整代码与工程保留在 `reference-code`，通过代码检索工具继续查询。首期官方资料采用固定提交的地图和链接，逐步积累经过核验的指南。
