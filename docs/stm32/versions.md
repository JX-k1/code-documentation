---
title: "STM32：版本与来源"
description: "STM32F1 知识库的来源清单：STM32CubeF1 v1.8.7 固定提交、锚点仓与 Blue Pill 板卡缺口。"
type: knowledge
module: stm32
chip: stm32f1
framework: stm32cube
sdkVersion: v1.8.7
kind: source-map
provenance: curated
sources: [stm32cubef1, examples-anchor, bluepill-board]
reviewStatus: needs-review
---

本页记录 STM32 模块当前引用的全部来源、版本基线与兼容性边界。所有提交已在本地检出核对（`npm run check:local` 校验 HEAD 与清单一致）。

## 来源清单

| 来源 ID | 版本 / 提交 | 本地路径（相对参考库） | 用途 |
| --- | --- | --- | --- |
| `stm32cubef1` | tag `v1.8.7`，`d12e752`（2026-03-02） | `code-examples-stm32/STM32CubeF1` | HAL 驱动、CMSIS 设备头、官方模板与外设示例 |
| `examples-anchor` | `0f936a2` | `code-examples-stm32` | 锚点仓：子模块钉子、路径约定与 Blue Pill 边界 |
| `bluepill-board` | pending | — | Blue Pill 实物记录：晶振、引脚、供电、调试器接线，均未核实 |

## 嵌套子模块钉子

STM32CubeF1 自身把驱动做成嵌套子模块，v1.8.7 tag 记录的钉子如下，二者已本地初始化：

| 嵌套子模块 | 提交 | 内容 |
| --- | --- | --- |
| `Drivers/STM32F1xx_HAL_Driver` | `fee494a` | F1 HAL 头文件与实现（`stm32f1xx_hal_gpio.h`、`stm32f1xx_hal_uart.h`、`stm32f1xx_hal_i2c.h` 等） |
| `Drivers/CMSIS/Device/ST/STM32F1xx` | `c8e9a4a` | 设备头 `stm32f103xb.h`（F103 中密度设备定义入口） |

BSP 与 Middlewares（Nucleo/Discovery 板级包、FreeRTOS、FatFs、LwIP、USB）未初始化；需要时按锚点仓 README 的命令补拉，拉取后才能在正文引用其内容。

## 关键路径与上游固定链接

- HAL 头文件：`STM32CubeF1/Drivers/STM32F1xx_HAL_Driver/Inc/`，[上游][hal-inc]
- 设备头：`STM32CubeF1/Drivers/CMSIS/Device/ST/STM32F1xx/Include/`，[上游][cmsis-inc]
- 工程模板：`STM32CubeF1/Projects/STM32F103RB-Nucleo/Templates/`（EWARM / MDK-ARM / SW4STM32），[上游][tpl]
- GPIO 示例：`Projects/STM32F103RB-Nucleo/Examples/GPIO/GPIO_IOToggle`，[上游][gpio]
- UART 示例：`Examples/UART/` 下有 `UART_Printf`、`UART_TwoBoards_Com{Polling,IT,DMA}`、`UART_HyperTerminal_DMA`
- I2C 示例：`Examples/I2C/` 下有 `I2C_TwoBoards_Com{Polling,IT,DMA}` 及 Restart 变体

## 兼容性边界

- 全部结论适用 `v1.8.7` 基线；升级 tag 前，先审阅上游 Release Notes 与嵌套子模块钉子变化，再同步本页与受影响页面。
- `v1.8.7` 是 2026-11-02 查询到的上游最新 tag；不代表后续没有新版本。
- 官方示例面向 Nucleo-F103RB / STM32VL-Discovery；Blue Pill 的 F103C8T6 与 F103RB 同属 F103 中密度，但 flash/RAM 容量、晶振与引脚排布差异**未逐项核对**，工程选型宏（如 `STM32F103xB`）以实际工程定义为准。
- 暂无任何编译、烧录或硬件验证记录；工具链版本未核验。

## 待补缺口

- `bluepill-board`：Blue Pill 实物接线与板载资源记录（pending）。
- 锚点仓尚无 Blue Pill 实际示例工程；首个工程落地时同步更新入门指南并补 `source-checked` 依据。

[hal-inc]: https://github.com/STMicroelectronics/stm32f1xx_hal_driver/tree/fee494a92b5ad331f92ad21f76c66a5cb83773ee/Inc
[cmsis-inc]: https://github.com/STMicroelectronics/cmsis_device_f1/tree/c8e9a4a4f16b6d2cb2a2083cbe5161025280fb22/Include
[tpl]: https://github.com/STMicroelectronics/STM32CubeF1/tree/d12e75247d5bcedc734f829b394517ab4c2726e3/Projects/STM32F103RB-Nucleo/Templates
[gpio]: https://github.com/STMicroelectronics/STM32CubeF1/tree/d12e75247d5bcedc734f829b394517ab4c2726e3/Projects/STM32F103RB-Nucleo/Examples/GPIO/GPIO_IOToggle
