---
title: "STM32：入门指南"
description: "Blue Pill（STM32F103C8T6）从固定版本官方资料建立 Cube HAL 工程的读法与待核实边界。"
type: knowledge
module: stm32
chip: stm32f1
framework: stm32cube
sdkVersion: v1.8.7
kind: guide
provenance: curated
sources: [stm32cubef1, examples-anchor, bluepill-board]
reviewStatus: needs-review
---

本页说明如何在 STM32CubeF1 `v1.8.7` 固定基线上为 Blue Pill（STM32F103C8T6）建立 Cube HAL 工程。目标板为用户口头确认，`bluepill-board` 来源仍为 pending，因此本页不提供任何板级引脚、接线或供电参数，也未验证编译与烧录。

## 前提

- 参考库 `code-examples-stm32/` 已按锚点仓 README 完成两层子模块初始化（CubeF1 v1.8.7 + HAL/CMSIS 嵌套子模块）。
- 目标芯片 STM32F103C8T6；官方资料中没有 Blue Pill 板级包，工程从通用模板自建。

## 第一步：读通用模板

`STM32CubeF1/Projects/STM32F103RB-Nucleo/Templates/` 是官方最小 HAL 工程模板，含三套 IDE 工程（EWARM / MDK-ARM / SW4STM32）与 `Src/`、`Inc/` 用户代码区。工程说明见模板内 `readme.txt`。

模板针对 Nucleo-F103RB 编写；移植到 Blue Pill 时，时钟配置（HSE 频率）、flash/RAM 尺寸与调试器接口均需按实际板卡核对——这些是 `bluepill-board` 待补的内容，在记录落地前不要照抄模板值。

## 第二步：按外设读官方示例

各外设示例位于 `STM32CubeF1/Projects/STM32F103RB-Nucleo/Examples/`，每个子目录含 `readme.txt` 与完整工程：

| 外设 | 示例 | 说明 |
| --- | --- | --- |
| GPIO | `GPIO/GPIO_IOToggle` | 最小 IO 翻转，适合第一个移植练习 |
| UART | `UART/UART_Printf`、`UART_TwoBoards_Com{Polling,IT,DMA}`、`UART_HyperTerminal_DMA` | 轮询 / 中断 / DMA 三种收发形态 |
| I2C | `I2C/I2C_TwoBoards_Com{Polling,IT,DMA}` 及 Restart 变体 | 双板通信示例，含轮询 / 中断 / DMA |

板级相关代码（LED、按键定义）在示例的 `main.c` / `stm32f1xx_it.c` 与板级头文件中，移植时需替换为 Blue Pill 实际资源——当前未核实，不得直接沿用。

## 第三步：查 API 签名

HAL API 以驱动头文件为唯一真相源：`STM32CubeF1/Drivers/STM32F1xx_HAL_Driver/Inc/`（如 `stm32f1xx_hal_gpio.h`、`stm32f1xx_hal_uart.h`、`stm32f1xx_hal_i2c.h`）。设备寄存器定义入口为 `Drivers/CMSIS/Device/ST/STM32F1xx/Include/stm32f103xb.h`。用代码检索工具按路径直查，不要凭记忆写函数签名。

## 验证边界与未执行项

以下均未执行，完成时逐项补记录（版本、命令、观察结果）：

- 模板或示例工程的编译（工具链未核验）；
- 烧录到 Blue Pill（调试器与接线未核实）;
- 硬件运行观察。

来源与版本边界见[版本基线](/stm32/versions)；本页任何板级结论在 `bluepill-board` 落地前都只是假设。
