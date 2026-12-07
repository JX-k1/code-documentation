---
title: "平台指南"
description: "平台能力与边界、对话与需求简报、知识与工具、硬件工作台与器件目录、模型、KiCad 与部署。"
type: knowledge
module: platform
chip: none
framework: n/a
sdkVersion: n/a
kind: overview
provenance: curated
sources: [cloud-agent-readme, cloud-agent-capability-catalog]
reviewStatus: source-checked
---

这里说明平台**现在能做什么、不能做什么、怎么用**。它面向使用平台的开发者和内部运维，不替代具体芯片资料。

## 从任务进入

| 你想了解 | 先读 |
| --- | --- |
| 平台整体能力和不支持的场景 | [平台能力与边界](/platform/overview) |
| 对话怎么分类、主控怎么选、软件走哪条分支 | [对话与需求简报](/platform/chat-and-brief) |
| 对话能用哪些知识/工具、文档站 MCP 怎么配 | [知识与工具](/platform/knowledge-and-tools) |
| 硬件怎么生成、任务怎么查、运行参数怎么调 | [硬件工作台](/platform/hardware-workflow) |
| 器件目录怎么录入、试跑和启用 | [design.yaml 与器件目录](/hardware/design-spec) |
| 模型怎么配、Token 怎么算 | [模型与用量](/platform/models) |
| 生成链依赖什么、小助手怎么用 | [KiCad 接入](/platform/kicad) |
| 怎么部署、自建库怎么同步、环境变量 | [部署与运维](/platform/deployment) |

## 后台入口速查

| 后台位置 | 管什么 |
| --- | --- |
| 硬件与 EDA → 硬件工作台 | 硬件项目、生成任务、运行配置、Token 用量 |
| 硬件与 EDA → 器件目录 | 器件录入与试跑、库数据、按料号拉取 |
| 能力与知识 → 知识与工具 | 文档站 MCP 接入、软件知识只读查看、工具调用审计 |
| 能力与知识 → 模块/芯片 | 能力目录里的芯片/模组条目 |
| 平台运维 → 软件固件配置 | 软件分支开关、在线构建、平台账号、超时 |
| 平台运维 → 模型配置 | 模型、API Key、默认模型与历史 Token 上限 |

## 阅读约定

- 平台行为以当前代码和后台配置为准；页面写“未实现”的，不要按已实现使用。
- 涉及芯片/板卡的事实，以 [ESP32](/esp32)、[STM32](/stm32) 页面为准。
- 涉及语音模组的供电、音频与串口，见[机芯智能语音模组](/aimachip)。
- 涉及硬件设计的通用约束，见[硬件设计](/hardware)。
