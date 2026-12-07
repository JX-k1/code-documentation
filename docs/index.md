---
title: SmartPi Code Documentation
description: 按软件、平台、硬件、示例产品与芯片资料检索开发知识，追溯来源与验证边界。
type: doc
module: knowledge-base
kind: overview
---

这里为开发 Agent 整理软件、平台、硬件、示例产品，以及芯片、SDK、板卡资料与代码示例索引。人也可以通过页面检查资料和来源。

先从各模块开始：[软件知识](/software)、[平台指南](/platform)、[硬件设计](/hardware)、[示例产品](/examples)、[机芯智能语音模组](/aimachip)、[ESP32](/esp32)、[STM32](/stm32)。芯片资料对应 `reference-code/code-examples-esp32/` 与 `reference-code/code-examples-stm32/`，后续按相同约定新增芯片模块。

| 入口 | 用途 |
| --- | --- |
| [开始使用](/getting-started) | 判断任务类型，确定资料范围和阅读顺序 |
| [Agent 接入](/agent-access) | MCP 工具、精确筛选、Markdown 读取 |
| [软件知识](/software) | 技术选型、安全、验收、部署、集成与软件 Skill |
| [平台指南](/platform) | 平台能力、对话/简报与主控选择、知识与工具（文档站 MCP）、硬件工作台与器件目录、模型、KiCad、部署 |
| [硬件设计](/hardware) | KiCad 2 层板、器件选型工具循环与器件目录、板框与电源规则、电气 lint、ERC/DRC 与制造验证 |
| [示例产品](/examples) | 1 个可由内置目录覆盖的灯带控制器 + 4 个需扩展目录的产品方案 |
| [机芯智能](/aimachip) | CI-03T、CI-73T、CI-95C、SU-03T、SU-23T、SU-63T、JL-17T1 的选型对比、供电与音频约束、串口烧录与平台自建库 |
| [ESP32](/esp32) | ESP-IDF、IoT 组件、BOX 与第三方 S3 板资料 |
| [STM32](/stm32) | STM32F1（Blue Pill STM32F103C8T6）Cube HAL 固定版本地图与入门 |
| [补充与扩展](/contributing) | 新增页面、来源记录和模块 |
| [更新日志](/changelog) | 从 GitHub Releases 读取的项目正式发布记录 |
| [版本发布](/releases) | 发布流程、版本含义与历史文档的启用条件 |
| [Docker 部署](/deployment) | 容器运行、端口与域名配置、更新和验证 |

## 使用原则

先看适用范围，再读来源，最后核对目标项目的实际 API 与配置。文档中的 `source-checked` 表示已做静态来源核对，编译、烧录和硬件验证需要另行记录。

文档站保存说明、地图和索引。完整代码与工程保留在 `reference-code`，通过代码检索工具继续查询。首期官方资料采用固定提交的地图和链接，逐步积累经过核验的指南。
