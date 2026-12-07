---
title: "CI-03T 离线语音模组"
description: "CI1302 方案的 22 脚半孔语音模组：5V 供电、3V3 为输出、双咪/单咪 AEC 两个版本，含完整引脚表与生成约束。"
type: knowledge
module: aimachip
chip: ci1302
framework: smartpi-platform
sdkVersion: v1.3
kind: standard
provenance: curated
sources: [cloud-agent-ci03t, cloud-agent-module-profiles]
reviewStatus: source-checked
---

CI-03T 是机芯智能的 22 脚半孔语音模组，芯片方案为 CI1302（BNPU V3，CPU 220MHz，640KB SRAM，2MB Flash）。模组内部集成了 5V→3.3V/1.1V 的 PMU、双路 ADC + 单路 DAC 的 Audio Codec 和 Class-AB 功放，外部只需要咪头、喇叭、电源和串口。

两个硬件版本：

- **CI-03T1（单咪 AEC 版）**：支持模组内部 AEC；M2+/M2−（12/13 脚）是空脚。
- **CI-03T2（双咪版）**：M2± 接第二路 ECM；**内部不支持 AEC**。

在智能公元平台做词条时版本必须对应，双咪固件烧到单咪版上不会报错但回声消除不生效。

## 电气参数

| 项目 | 值 |
| --- | --- |
| 供电 VCC | 3.6–5.5V（典型 5V）；输入电流 >550mA；5V 输入待机电流 50mA |
| IO 供电 3V3 | 3.3V **输出**（2.97–3.63V），由模组内部 LDO 产生；参数对比图给的外部负载上限 150mA，所有 IO 总电流 ≤180mA |
| 内核 1V1 | 0.99–1.22V，4 脚是内核电源口/预留低功耗输入，正常设计放空 |
| 内核与存储 | CI1302：32 位 220MHz，DSP 扩展，640KB SRAM，512bit eFuse，2MB Flash |
| 音频 | 双路 ADC + 单路 DAC，ALC，8/16/24/32/44.1/48kHz，1 路 IIS 扩展 |
| 功放 | 1.1W@8Ω（THD<1%）、1.6W@8Ω（THD 10%）、1.6W@4Ω（THD<1%）、2.4W@4Ω（THD 10%），5V/1kHz |
| 外设 | 3×UART（最高 3Mbps）、1×IIC、5×PWM、1×10bit SAR ADC（1MHz）、9×GPIO、部分 GPIO 可耐 5V |
| 封装 | 25×15mm，22 个半孔焊盘（3×1.2mm，列距 15mm，行距 2mm） |
| 工作温度 | −20–60℃ |

## 引脚定义

| 脚 | 名称 | 类型 | 功能 |
| --- | --- | --- | --- |
| 1 | VCC | 电源 | 3.6–5.5V 输入，>550mA |
| 2 | GND | 电源 | 地线 1 |
| 3 | 3V3 | 电源输出 | 3.3V 输出，可带小负载 |
| 4 | 1V1 | 电源 | 内核 1.1V 口 / 预留低功耗输入；正常放空 |
| 5 | PA1 | IO | GPIO PA1 |
| 6 | PA0 | IO | GPIO PA0 / PWM5 |
| 7 | PC4 | IO | 上电默认保留；GPIO / PWM0 / SAR ADC2 |
| 8 | M1− | 模拟 | ECM1 负极 |
| 9 | M1+ | 模拟 | ECM1 正极 |
| 10 | B1 | 电源输出 | 硅咪电源 1 |
| 11 | B2 | 电源输出 | 硅咪电源 2 |
| 12 | M2+ | 模拟 | 双咪版 ECM2 正极；单咪 AEC 版空脚 |
| 13 | M2− | 模拟 | 双咪版 ECM2 负极；单咪 AEC 版空脚 |
| 14 | PA2 | IO | GPIO / IIS_SDI / IIC_SDA / UART1_TX / PWM0 |
| 15 | PA3 | IO | GPIO / IIS_LRCLK / IIC_SCL / UART1_RX / PWM1 |
| 16 | PA5 | IO | GPIO / IIS_SCLK / PDM_DAT / UART2_TX / PWM3 |
| 17 | PA4 | IO | GPIO / IIS_SDO / PWM2；**PG_EN**，上电高电平进入编程模式 |
| 18 | PB5/TX | IO | GPIO / UART0_TX / IIC_SDA / PWM1（烧录口） |
| 19 | PB6/RX | IO | GPIO / UART0_RX / IIC_SCL / PWM2（烧录口） |
| 20 | GND | 电源 | 地线 2 |
| 21 | SPK− | 输出 | 喇叭负极 |
| 22 | SPK+ | 输出 | 喇叭正极 |

## 设计约束

- **5V 直接进 VCC**：模组内部有 PMU（3 个 LDO），不要再串 3.3V 稳压去供 VCC。
- **3V3 是输出**：可以给传感器、上拉或电平转换供电，但不要外灌 3.3V，也不要拿它当整板主电源。
- **1V1（4 脚）放空**：它是内核电源口/预留低功耗输入，正常设计不接任何网络。
- **PA4（17 脚）是 PG_EN**：上电被拉高就进编程模式，用来做按键时不要上拉。
- **通信串口选 UART1**：UART0（PB5/TX=18、PB6/RX=19）是烧录口，量产预留测试点或排针；与外部 MCU 通信建议用 UART1（PA2=14 TX、PA3=15 RX），3.3V 电平，接 5V MCU 要转换。
- **咪头**：ECM，−30±2dB@2V、RL=2.2kΩ、背极 300µA、SNR≥68dB、全指向、屏蔽线；双咪应用要求两咪灵敏度公差 ≤1dB、相位公差 ≤5°。ECM 偏置端经 2.2kΩ 接 B1（硅咪接 B1/B2），信号走 M1±。
- **喇叭**：BTL 差分接 SPK±，任一极不得接地；按 10% 失真选型，规格书推荐 ≥2.4W/4Ω 或 ≥1.6W/8Ω。
- **去耦**：VCC 就近 10µF + 100nF（瞬时电流大）；喇叭回路不要贴着 MIC 走线。

## 平台库与生成用法

| 项 | 值 |
| --- | --- |
| `lib_id` / 封装 | `ci03t:CI-03T`（符号 `data/kicad-curated/ci03t.kicad_sym`，封装 `data/kicad-curated/ci03t.pretty/CI-03T.kicad_mod`） |
| 后台器件 | `CI-03T 离线语音模组`，22 脚，已启用 |
| 试跑门禁 | 单器件最小板：编译通过，ERC/DRC 0 错误、0 未连接（仅为编译门禁，非硬件实测） |

生成时把 `U1` 指到 `ci03t:CI-03T`，`pins`/`nc` 必须覆盖全部 22 个脚；PA4、1V1、双咪版的 M2± 等不用的脚要显式写进 `nc`。字段规则见 [design.yaml 与器件目录](/hardware/design-spec)。

## 资料入口

- 规格书：`CI-03T1/2-V1.3 规格书`（引脚定义见 §3.4，推荐焊盘见 §2.2），本地 PDF 未随仓库发布。
- 原理图：`CI-03T-V1.3-原理图.pdf`；封装图：`CI-03T-封装图.PCB`（Protel 4.0 二进制）。
- 官方页面：<https://help.aimachip.com/docs/offline_ci03t>（含模块基本资料、烧录资料、开发包、红外与小语种训练模型）。

## 来源与验证边界

- 事实来源：`cloud-agent-ci03t`（平台建库记录，含规格书引脚表与封装几何）与 `cloud-agent-module-profiles`（内部音频链路、供电方向、生成收敛规则）。
- 已完成的静态核对：规格书 V1.3 的电气参数表、引脚表、外围选型表与官方页面特性、封装口径一致；差异项见[版本与来源](/aimachip/versions)。
- 未完成：编译、烧录、上电与音频实测；识别效果与结构声学未评估。
