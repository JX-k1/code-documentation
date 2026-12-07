---
title: "SU-63T 蓝牙双模语音模组"
description: "蜂鸟B（US665）方案的 18 脚蓝牙双模语音模组：BT 5.1 + 本地语音识别，底部 7.5mm 天线区，含完整引脚表与净空约束。"
type: knowledge
module: aimachip
chip: us665
framework: smartpi-platform
sdkVersion: v1.0
kind: standard
provenance: curated
sources: [cloud-agent-su63t, cloud-agent-module-profiles]
reviewStatus: source-checked
---

SU-63T 是蓝牙双模智能语音 IoT 模组，芯片方案蜂鸟B（US665）：32 位 240MHz + NPU/浮点单元，内置 1MB Flash，支持 BT 5.1 + BR/EDR + BLE。它和纯离线的 SU 系列差别在于多了一条蓝牙音频链路：支持 a2dp/avrcp/hfp 等 profile，可以做「蓝牙音箱 + 语音控制」二合一。

因为带射频，它的封装尺寸（26×15mm）比 SU-03T/SU-23T 长，底部还有一块 **7.5mm 的蓝牙天线区**。

## 电气参数

| 项目 | 值 |
| --- | --- |
| 供电 PWR | 2.5–5.5V（典型 3.7V 锂电）；输入电流 ≥500mA；3.7V 输入待机电流 20mA |
| 3V3 输出 | 3.3V（3.0–3.6V），PWR 输入 5V 时最大 150mA；所有 IO 总电流 ≤150mA |
| 内核与存储 | 32 位 240MHz + NPU + 浮点单元；内置 1MB Flash；4 级中断优先级 |
| 蓝牙 | BT 5.1 + BR/EDR + BLE；Class 1/2/3；GFSK、π/4 DQPSK；6dBm 发射；−90dBm 接收；A2DP/AVRCP/HFP/SPP/GATT 等 |
| 音频 | 2 路 16bit DAC（SNR≥95dB）、1 路 16bit ADC（SNR≥90dB）；8/11.025/16/22.05/24/32/44.1/48kHz；模拟 MIC 输入带偏置输出 |
| 功放 | 1.1W@8Ω（THD<1%）、1.6W@8Ω（10%）、1.6W@4Ω（THD<1%）、2.4W@4Ω（10%），5V/1kHz |
| 外设 | 3×全双工 UART（UART0/1 支持 DMA）、1×SPI（主从）、1×I2C、SD 卡主控、USB 2.0 全速 OTG、≤9×GPIO、4×16bit 定时器、2 路马达 PWM、Touch |
| 封装 | SMD18：26×15mm，18 个半孔焊盘（2.5×1.2mm，间距 2mm），底部 7.5mm 为天线区 |
| 工作温度 | −20–60℃ |

## 引脚定义

| 脚 | 名称 | 类型 | 功能 |
| --- | --- | --- | --- |
| 1 | PWR | 电源 | 2.5–5.5V，≥500mA |
| 2 | GND | 电源 | 地线 1 |
| 3 | 3V3 | 电源输出 | 3.3V 输出，≤150mA（PWR=5V） |
| 4 | PB8 | IO | AMUX1R / SD0DAT0B / SPI2DIA / ADC8 / CLKOUT1 |
| 5 | PB9 | IO | AMUX2L / SD0CLKB / SPI2CLKA / CAP0 / UART2TXC / PWMCH3H |
| 6 | PB1 | IO | ADC5 / TMR2 / UART1RXA / 长按复位 |
| 7 | NC | — | 悬空 |
| 8 | M− | 模拟 | 驻极体麦负极 |
| 9 | M+ | 模拟 | 驻极体麦正极 |
| 10 | PA1 | IO | AMUX0R / Touch1 / ADC0 / UART1RXC / PWMCH0L |
| 11 | PA0 | IO | AMUX0L / Touch0 / CLKOUT0 / UART1TXC / PWMCH0H |
| 12 | PB10 | IO | AMUX2R / SD0CMB / SPI2DOA / ADC9 / UART2RXC / PWMCH3L |
| 13 | PB11 | IO | GPIO（驱动能力较强，可达 64mA） |
| 14 | UART1_TX | IO | UART1TXD / SPI2CLKB / I2C_SCL_A / ADC12（**烧录脚**） |
| 15 | UART1_RX | IO | UART1RXD / SPI2DOB / I2C_SDA_A（**烧录脚**） |
| 16 | GND | 电源 | 地线 2 |
| 17 | SPK− | 输出 | 喇叭负极 |
| 18 | SPK+ | 输出 | 喇叭正极 |

## 设计约束

- **天线净空是硬约束**：模组底部 7.5mm 是蓝牙天线区，规格书要求该区域及周边 **3mm 内禁止布元件和走线**（不铺铜、不放电池、不加屏蔽罩）。平台的封装已用虚线框标出该区域。
- **PWR 可直接接 3.7V 锂电或 5V**：2.5–5.5V，典型 3.7V；瞬时电流按 500mA 以上设计。
- **3V3 是输出**（≤150mA）：可以带小负载，不要外灌 3.3V。
- **喇叭**：BTL 差分接 SPK±，规格书推荐 ≥2.4W/4Ω 或 ≥1.6W/8Ω（按 10% 失真选型）；5V 供电时功率更足，3.7V 时明显降低。
- **咪头**：ECM，−27±2dB@2V、RL=2.2kΩ、背极 300µA、SNR≥68dB、屏蔽线；M+/M− 差分，远离天线区。
- **烧录走 UART1（14/15 脚）**，量产预留测试点；UART0/UART2 可作通讯。
- **射频**：天线区附近不要放大电流走线/DC-DC；喇叭磁体远离天线。
- **功耗**：待机约 20mA（3.7V），电池产品要算整机静态功耗。

## 平台库与生成用法

| 项 | 值 |
| --- | --- |
| `lib_id` / 封装 | `su63t:SU-63T`（`data/kicad-curated/su63t.kicad_sym`、`su63t.pretty/SU-63T.kicad_mod`） |
| 后台器件 | `SU-63T 蓝牙双模语音模组`，18 脚，已启用 |
| 封装来源 | 规格书 P4「推荐焊盘尺寸」图实测：26×15mm、18 个 2.5×1.2mm 焊盘、列距 15mm、行距 2mm、顶部边距 2.5mm、底部天线区 7.5mm。配套 PcbDoc 是 Altium 二进制，未解析 |
| 试跑门禁 | 单器件最小板：编译通过，ERC/DRC 0 错误、0 未连接（编译门禁，非硬件实测） |

## 资料入口

- 规格书：`SU-63T-V1.0 规格书`（功能描述 §3.1、性能参数 §3.2、引脚定义 §3.4）。
- 原理图：`SU-63T-V1.1-模块原理图.pdf`；封装图：`SU-63T-V1.1-模块封装图.PcbDoc`（Altium 二进制）。
- 官方页面：<https://help.aimachip.com/docs/offline_su63t>（含蓝牙播放、微信小程序、ADC 教程配套固件）。

## 来源与验证边界

- 事实来源：`cloud-agent-su63t`、`cloud-agent-module-profiles`。
- 已完成的静态核对：规格书 V1.0 电气参数、引脚表、外围选型、天线区禁布要求；官方页面特性（BT 5.1、DAC/ADC 指标、SMD18）一致。
- 未完成：蓝牙射程与射频性能实测（需要暗室或至少对比测试）、编译、烧录、音频实测。
