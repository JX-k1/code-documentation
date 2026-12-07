---
title: "SU-03T 离线语音模组"
description: "蜂鸟M（US516P6）方案的 18 脚半孔语音模组：3V3 是输出、内置 2.4W 功放、烧录口与通讯口分开，含完整引脚表。"
type: knowledge
module: aimachip
chip: us516p6
framework: smartpi-platform
sdkVersion: v2.1
kind: standard
provenance: curated
sources: [cloud-agent-su03t, cloud-agent-module-profiles]
reviewStatus: source-checked
---

SU-03T 是低成本、小体积的 18 脚半孔模组，芯片方案为云知声蜂鸟M（US516P6）：32bit RISC 240MHz、DSP 指令集 + FPU、1024 点复数 FFT 加速器、242KB SRAM、2MB Flash，内置单声道 AB 类功放。市面上大量「语音灯」「语音插座」方案都基于它。

它和 SU-23T 封装完全兼容（15×21mm、18 脚、2.0mm 间距、同编号顺序），但**电气不兼容**：SU-03T 是 5V 输入、3 脚 3V3 输出；SU-23T 是 3.3V 输入、1 脚 3V3 输入。

## 电气参数

| 项目 | 值 |
| --- | --- |
| 供电 VCC | 3.6–5.5V（典型 5V）；输入电流 ≥550mA；5V 输入待机电流 60mA |
| 3V3 输出 | 3.3V（2.97–3.63V），由内部 5V→3.3V 产生，**输出电流 ≤150mA**；所有 IO 总电流 ≤150mA |
| 内核与存储 | 32bit RISC 240MHz + DSP/FPU；FFT 加速器 1024 点复数 / 2048 点实数；242KB SRAM；2MB Flash |
| 音频 | 1 路模拟 MIC 输入（SNR≥94dB），Mono 输出，I2S in/out；内置 2.4W 单声道 AB 类功放 |
| 功放实测点 | 1.6W@8Ω（THD<1%）、2W@8Ω（10%）、2W@4Ω（THD<1%）、3W@4Ω（10%），5V/1kHz |
| 外设 | 1×UART（3Mbps）、SPI Master/Slave（30MHz）、1×I2C（400kHz）、2×PWM、1×12bit SAR ADC（450kHz）、≤10×GPIO |
| 封装 | SMD18：21×15mm，18 个半孔焊盘（2.5×1.2mm，列距 15mm，行距 2mm） |
| 工作温度 | −20–60℃ |

## 引脚定义（顶部视图）

| 脚 | 名称 | 类型 | 功能 |
| --- | --- | --- | --- |
| 1 | VCC | 电源 | 5V 输入，≥550mA |
| 2 | DGND | 电源 | 数字地 |
| 3 | 3V3 | 电源输出 | 3.3V 输出，≤150mA |
| 4 | B8 | IO | 复用 EFUSE VDD |
| 5 | B7 | IO | ADC13 / UART1_TXD / I2C_SCL |
| 6 | B6 | IO | ADC12 / UART1_RXD / I2C_SDA |
| 7 | B2 | IO | UART1_TXD / I2C_SCL / TIM3_PWM |
| 8 | MIC− | 模拟 | ECM 咪头负极 |
| 9 | MIC+ | 模拟 | ECM 咪头正极 |
| 10 | B3 | IO | UART1_RXD / I2C_SDA / TIM4_PWM |
| 11 | A27 | IO | ADC6 / SPIS_MOSI / SPIM_MOSI / I2S0_DO / DMIC1_CLK / TIM3_PWM |
| 12 | A26 | IO | ADC5 / SPIS_CLK / SPIM_CLK / I2S0_BCLK / I2S1_BCLK / DMIC0_CLK |
| 13 | A25 | IO | ADC4 / SPIS_MISO / SPIM_MISO / I2S0_LRCLK / I2S1_LRCLK / DMIC_DAT |
| 14 | B0 | IO | UART1_TXD / I2C_SCL / TIM3_PWM（**调试器烧录口**） |
| 15 | B1 | IO | UART1_RXD / I2C_SDA / TIM4_PWM（**调试器烧录口**） |
| 16 | AGND | 电源 | 模拟地 |
| 17 | SPK− | 输出 | 喇叭负极 |
| 18 | SPK+ | 输出 | 喇叭正极 |

## 设计约束

- **3V3 是输出**（≤150mA）：不要用它给整板大电流供电，也不要把外部 3.3V 灌进来。
- **烧录与通讯分开**：B0（14 脚）/B1（15 脚）是调试器烧录口；串口烧录用 B6/B7；B2/B3 是升级狗/脱机烧录（产线推荐）。运行期与主控通信不要占用烧录脚组合。
- **串口电平 3.3V**：接 5V MCU 必须转换——TXD→MCU_RX 用 N-MOS（如 BSS138）+ 10kΩ 上拉到 5V；MCU_TX→RXD 用 1k/2k 分压。
- **咪头**：ECM，−27±2dB@2V、RL=2.2kΩ、背极 300µA、SNR≥68dB、全指向、屏蔽线；MIC+/MIC− 差分走线，偏置在模组内部。
- **喇叭**：BTL 差分接 SPK±，规格书推荐 ≥3W/4Ω，按 10% 失真选型（4Ω 可到 3W）；任一极不得接地，不能并联到 GND。
- **地**：AGND 与 DGND 分开铺铜、单点汇接；喇叭大电流回路不要穿过 MIC 走线。
- **去耦**：VCC 就近 10µF + 100nF；3V3 输出 1–10µF。

## 平台库与生成用法

| 项 | 值 |
| --- | --- |
| `lib_id` / 封装 | `su03t:SU-03T`（`data/kicad-curated/su03t.kicad_sym`、`su03t.pretty/SU-03T.kicad_mod`） |
| 后台器件 | `SU-03T 离线语音模组`，18 脚，已启用 |
| 生成规则 | 模组自带 3V3 输出时，`+3V3` 由模组驱动，平台不再要求补 LDO；需求里写「喇叭必须用 8002A 独立功放」会被规则拦下并给出删除指引 |
| 试跑门禁 | 单器件最小板：编译通过，ERC/DRC 0 错误、0 未连接（编译门禁，非硬件实测） |

## 资料入口

- 规格书：`SU-03T1-V2.1 规格书`（引脚定义 §3.4、外围选型 §3.5、性能参数 §3.2）。
- 原理图：`SU-03T-原理图.pdf`；封装图：`SU-03T-V1.6-封装.PcbDoc`（Altium，未直接导入）。
- 官方页面：<https://help.aimachip.com/docs/offline_su03t>（含开发板资料、引脚功能对应图、大量教程配套固件）。

## 来源与验证边界

- 事实来源：`cloud-agent-su03t`、`cloud-agent-module-profiles`。
- 已完成的静态核对：规格书 V2.1 电气参数、引脚表、外围选型、烧录口说明；官方页面特性一致。电压范围与内部 Flash 容量有对比图分歧，见[版本与来源](/aimachip/versions)。
- 未完成：编译、烧录、上电与音频实测。
