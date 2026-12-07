---
title: "STM32 中文知识库"
description: "以固定源码快照为依据的 STM32F1（Blue Pill STM32F103C8T6）Cube HAL 开发入口与资料地图。"
type: knowledge
module: stm32
chip: stm32f1
framework: stm32cube
sdkVersion: v1.8.7
kind: overview
provenance: curated
sources: [stm32cubef1, examples-anchor, bluepill-board]
reviewStatus: needs-review
---

这里是自行整理的 STM32F1 系列中文导航与开发笔记，目标板为 Blue Pill（STM32F103C8T6，用户确认，实物记录待补）。官方资料保留在原仓库；本轮提供固定版本的源码地图、模板与示例入口，不是官方文档全文镜像。所有事实来自 `STM32CubeF1` tag `v1.8.7` 的固定检出。

## 从任务进入

| 任务 | 先读 | 读完应能确定 |
| --- | --- | --- |
| 判断参考版本与验证范围 | [版本基线](/stm32/versions) | 提交、版本、未验证事项 |
| 建立第一个工程 | [入门指南](/stm32/guides/getting-started) | 模板位置、读法与待核实硬件 |

## 阅读约定

本库所有本地源码路径均以 `code-examples-stm32/` 根目录为基准，例如 `STM32CubeF1/Drivers/STM32F1xx_HAL_Driver/Inc/`。路径用代码文本表示；GitHub 链接固定到对应上游提交。不要把源码路径当成知识库网页路由。

## 来源与导入边界

- 锚点仓：`0f936a25eb873f5b23094886813da66f2f703de6`，[仓库树][anchor]；它固定 CubeF1 子模块提交。
- STM32CubeF1：tag `v1.8.7`，提交 `d12e75247d5bcedc734f829b394517ab4c2726e3`（2026-03-02），[官方原文][cube]。
- HAL 驱动嵌套子模块：`fee494a92b5ad331f92ad21f76c66a5cb83773ee`，[官方原文][hal]。
- CMSIS 设备头嵌套子模块：`c8e9a4a4f16b6d2cb2a2083cbe5161025280fb22`，[官方原文][cmsis]。
- Blue Pill 板卡为用户口头确认，`bluepill-board` 来源仍为 pending：板载晶振、LED/按键引脚、供电与调试器接线均未核实。

CubeF1 官方板级支持只有 Nucleo-F103RB 与 STM32VL-Discovery（见 `Projects/` 目录）；**没有 Blue Pill 板级包**。Blue Pill 与官方板的板级配置差异（LED、按键、晶振、供电）未核实，不得直接套用官方示例的板级假设。

## 验证边界

`reviewStatus: needs-review`：来源与路径已逐项静态核对（本地检出存在、提交一致），但涉及 pending 板卡来源。本轮未编译任何工程、未烧录、未做硬件实测，也未核验工具链版本。

[anchor]: https://github.com/JX-t11/code-examples-stm32/tree/0f936a25eb873f5b23094886813da66f2f703de6
[cube]: https://github.com/STMicroelectronics/STM32CubeF1/tree/d12e75247d5bcedc734f829b394517ab4c2726e3
[hal]: https://github.com/STMicroelectronics/stm32f1xx_hal_driver/tree/fee494a92b5ad331f92ad21f76c66a5cb83773ee
[cmsis]: https://github.com/STMicroelectronics/cmsis_device_f1/tree/c8e9a4a4f16b6d2cb2a2083cbe5161025280fb22
