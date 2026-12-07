---
title: "SU-23T 超低功耗离线语音模组"
description: "蜂鸟LPro（US513U61）方案的 3.3V 超低功耗 18 脚模组：1 脚是电源输入不是输出，待机 1mA，适合电池与单火线产品。"
type: knowledge
module: aimachip
chip: us513u61
framework: smartpi-platform
sdkVersion: v1.1
kind: standard
provenance: curated
sources: [cloud-agent-su23t, cloud-agent-module-profiles]
reviewStatus: source-checked
---

SU-23T 面向带电池和单火线供电的产品：待机电流 1mA（3.3V 输入），工作功耗几毫瓦（不含功放），靠内置的超低功耗声音检测模块在待机时监听环境声音。芯片方案为蜂鸟LPro（US513U61）：50MHz 低功耗 RISC + DSP/FPU + 语音 NPU（DNN/TDNN/LSTM），208KB SRAM，1MB Flash。

**最容易踩的坑：1 脚 3V3 是电源输入，不是输出。** 封装与 SU-03T 完全兼容（15×21mm、18 脚、2.0mm 间距），但电气完全不同，换料时必须同时改电源。

## 电气参数

| 项目 | 值 |
| --- | --- |
| 供电（1 脚 3V3） | **2.2–3.6V（典型 3.3V）**，输入电流 >300mA；待机电流 1mA |
| IO 电平 | 3.3V（VIH 2.0V / VIL 0.8V）；单 IO 驱动 8mA |
| 内核与存储 | 32bit 低功耗 RISC 最高 50MHz + DSP/FPU + NPU（DNN/TDNN/LSTM）；208KB SRAM；1MB Flash；内置 24MHz 晶振 |
| 音频 | 1 路模拟 MIC 输入；内置功放直接驱动喇叭 |
| 功放 | 3.3V 输入：0.31W@8Ω（THD<1%）、0.62W@4Ω（THD 10%） |
| 外设 | 2×全双工 UART、2×I2C（400kHz）、11×GPIO（可配 PWM，最多 2 路同时） |
| 封装 | SMD18 / DIP18：21×15mm，18 个半孔焊盘（本体 2.8×1.2mm，推荐 land 2.5×1.2mm，间距 2mm） |
| 工作温度 | −20–70℃ |

## 引脚定义

| 脚 | 名称 | 类型 | 功能 |
| --- | --- | --- | --- |
| 1 | 3V3 | **电源输入** | 2.2–3.6V，>300mA |
| 2 | GND | 电源 | 地线 1 |
| 3 | IO8 | IO | SPI_MOSI_M / SPI_MOSI_S / DAC_OUT_R / UART0_RTS / PWM |
| 4 | IO9 | IO | I2C1_SDA / SPI_CSN_M / SPI_CSN_S / UART1_CTS / PWM |
| 5 | IO10 | IO | I2C1_SCL / SPI_MISO_M / SPI_MISO_S / UART1_RTS / PWM |
| 6 | IO2 | IO | GPIO_02 / PWM |
| 7 | IO0 | IO | SPI_CSN_M / SPI_CSN_S / PWM |
| 8 | M− | 模拟 | 咪头负极 |
| 9 | M+ | 模拟 | 咪头正极 |
| 10 | IO5 | IO | **UART0_TX** / I2C1_SDA / DAC_OUT_L / PWM |
| 11 | IO6 | IO | **UART0_RX** / I2C1_SCL / DAC_OUT_R / PWM |
| 12 | IO3 | IO | I2C0_SDA / PWM |
| 13 | IO4 | IO | I2C0_SCL / PWM |
| 14 | TX1 | IO | **UART1_TX** / SPI_SCLK_M / SPI_SCLK_S / DAC_OUT_L / PWM |
| 15 | RX1 | IO | **UART1_RX** / SPI_MOSI_M / SPI_MOSI_S / DAC_OUT_R / PWM |
| 16 | GND | 电源 | 地线 2 |
| 17 | SPK− | 输出 | 喇叭负极 |
| 18 | SPK+ | 输出 | 喇叭正极 |

## 设计约束

- **必须 3.3V 供电**：板上要有 3.3V LDO 或电池直供；5V 输入必须先降到 3.3V 再接 1 脚。不要照 SU-03T 的 5V 设计。
- **3V3 不能对外供电**：它是输入脚，不是 LDO 输出。SU-03T 的 3 脚才是输出。
- **电流预算**：整板 3.3V 至少留 300mA 余量（功放峰值），电源走线按 500mA 设计。
- **喇叭功率小**：3.3V 下 8Ω 只有 0.31W，规格书推荐 ≥1W/4Ω 或 ≥0.5W/8Ω；BTL 差分，任一极不得接地。
- **咪头**：ECM，−27±3dB@2V、RL=2.2kΩ、背极 300µA、SNR≥68dB、屏蔽线；M+/M− 差分。
- **烧录**：UART0（IO5/IO6）和 UART1（TX1/RX1）都能做串口烧录，量产预留测试点即可。
- **低功耗设计**：外围不要加常亮 LED，不用的 IO 设下拉/高阻；整机静态功耗按待机 1mA + 外围漏电估算。

## 平台库与生成用法

| 项 | 值 |
| --- | --- |
| `lib_id` / 封装 | `su23t:SU-23T`（`data/kicad-curated/su23t.kicad_sym`、`su23t.pretty/SU-23T.kicad_mod`） |
| 后台器件 | `SU-23T 超低功耗离线语音模组`，18 脚，已启用 |
| 封装来源 | 焊盘位置取自规格书配套的 `SU-23T-V1.1-模组封装图.PcbDoc`（Altium ASCII，实测板 15.01×21.01mm、18 个 2.8×1.2mm 边焊盘、间距 2.0mm）；平台用规格书推荐 land 2.5×1.2mm |
| 试跑门禁 | 单器件最小板：编译通过，ERC/DRC 0 错误、0 未连接（编译门禁，非硬件实测） |

## 与 SU-03T 的换料对照

| 项 | SU-03T | SU-23T |
| --- | --- | --- |
| 供电 | 3.6–5.5V（典型 5V） | 2.2–3.6V（典型 3.3V） |
| 3V3 脚 | 3 脚，**输出** ≤150mA | 1 脚，**输入** |
| 待机电流 | 60mA（5V） | 1mA（3.3V） |
| 麦克风 | MIC+/MIC−，偏置在内部 | M+/M−，偏置同样在内部 |
| 功放 | 1.6W@8Ω / 2W@4Ω（THD<1%） | 0.31W@8Ω / 0.62W@4Ω |
| 烧录 | B0/B1（调试）、B6/B7（串口）、B2/B3（升级狗） | UART0（IO5/IO6）或 UART1（TX1/RX1） |

封装兼容意味着可以换料，但电源和固件必须一起换。

## 资料入口

- 规格书：`SU-23T-V1.1 规格书`（性能参数 §3.2、引脚定义 §3.4、外围选型 §3.5）。
- 原理图：`SU-23T-V1.1-模组原理图.pdf`；封装图：`SU-23T-V1.1-模组封装图.PcbDoc`（Altium ASCII）。
- 官方页面：<https://help.aimachip.com/docs/offline_su23t>（含转接板烧录教程、IO 与串口教程）。

## 来源与验证边界

- 事实来源：`cloud-agent-su23t`、`cloud-agent-module-profiles`。
- 已完成的静态核对：规格书 V1.1 电气参数、引脚表、外围选型、烧录口说明；官方页面的亚毫瓦级待机口径（工作功耗几毫瓦，不含功放）一致。
- 未完成：待机/工作电流实测、编译、烧录、音频实测。
