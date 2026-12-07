---
title: "CI-73T 离线语音模组"
description: "CI1324x 方案的 22 脚半孔语音模组：5V 供电但没有 3V3 输出脚，1MB/2MB 两个 Flash 版本，含完整引脚表与投板注意。"
type: knowledge
module: aimachip
chip: ci1324
framework: smartpi-platform
sdkVersion: v1.1
kind: standard
provenance: curated
sources: [cloud-agent-ci73t, cloud-agent-module-profiles]
reviewStatus: source-checked
---

CI-73T 是 CI-03T 同封装的精简型号，芯片方案 CI1324x（BNPU V3.5，CPU 210MHz，288KB SRAM）。它把 3V3 稳压和 1V1 引出砍掉了：**3 脚是 PB7，不是 3V3**。这一点是照着 CI-03T 抄原理图时最常见的翻车点。

两个版本：**CI-73T1（1MB Flash）**、**CI-73T2（2MB Flash）**。

## 电气参数

| 项目 | 值 |
| --- | --- |
| 供电 VCC | 3.6–5.5V（典型 5V）；输入电流 >550mA；5V 输入待机电流 45mA |
| 3V3 | **模组不引出**（无 3.3V 输出脚）；需要 3.3V 的器件要另加 LDO |
| 内核 1V1 | 0.99–1.21V，4 脚是内核电源口/预留低功耗输入，正常放空 |
| 内核与存储 | BNPU V3.5 + 32 位 210MHz CPU（DSP 扩展）；288KB SRAM；256bit eFuse；1MB（CI-73T1）/2MB（CI-73T2）Flash |
| 音频 | 单路 ADC + 单路 DAC，ALC，8/16/24/32/44.1/48kHz，PA 功放 |
| 功放 | 1.1W@8Ω（THD<1%）、1.6W@8Ω（10%）、1.6W@4Ω（THD<1%）、2.4W@4Ω（10%），5V/1kHz |
| 外设 | 3×UART（最高 3Mbps）、1×IIC、4×PWM、12×GPIO、2 组 32bit timer、IWDG |
| 封装 | 25×15mm，22 个半孔焊盘（3×1.2mm，列距 15mm，行距 2mm） |
| 工作温度 | −20–70℃ |

## 引脚定义

| 脚 | 名称 | 类型 | 功能 |
| --- | --- | --- | --- |
| 1 | VCC | 电源 | 3.6–5.5V 输入，>550mA |
| 2 | GND | 电源 | 地线 |
| 3 | PB7 | IO | GPIO PB7（**不是 3V3**） |
| 4 | 1V1 | 电源 | 内核 1.1V 口 / 预留低功耗输入；正常放空 |
| 5 | PA1 | IO | 上电默认 XOUT；可复用 GPIO PA1 |
| 6 | PA0 | IO | 上电默认 XIN；可复用 GPIO / PWM2 |
| 7 | PC3 | IO | 上电默认保留；GPIO / SDA / PWM1 |
| 8 | M1− | 模拟 | ECM1 负极 |
| 9 | M1+ | 模拟 | ECM1 正极 |
| 10 | NC | — | 悬空 |
| 11 | NC | — | 悬空 |
| 12 | PC1 | IO | 上电默认保留；GPIO / TX2 / PWM3 |
| 13 | PA6 | IO | GPIO / IIS_MCLK / UART2_RX / PWM0 |
| 14 | PA2 | IO | GPIO / IIS_SDI / IIC_SDA / UART1_TX / PWM0 / PWMP |
| 15 | PA3 | IO | GPIO / IIS_LRCLK / IIC_SCL / UART1_RX / PWM1 / PWMN |
| 16 | PA5 | IO | GPIO / IIS_SCLK / UART2_TX / PWM3 / PWMN |
| 17 | PA4 | IO | GPIO / IIS_SDO / PWM2 / PWMP；**PG_EN**，上电高电平进入编程 |
| 18 | PB5/TX | IO | GPIO / UART0_TX / IIC_SDA / PWM1（烧录口） |
| 19 | PB6/RX | IO | GPIO / UART0_RX / IIC_SCL / PWM2（烧录口） |
| 20 | GND | 电源 | 地线 |
| 21 | SPK− | 输出 | 喇叭负极 |
| 22 | SPK+ | 输出 | 喇叭正极 |

## 设计约束

- **没有 3V3 输出**：模组内部 PMU 只解决自己的 1.1V/3.3V，外部器件需要 3.3V 时必须在板上加 LDO（这点与 CI-03T 相反）。
- **10/11 脚必须悬空**：规格书定义为 NC，符号里也是 `no_connect`。
- **5/6 脚上电默认是 XOUT/XIN**：当普通 GPIO 用需要固件配置；7/12 脚上电默认保留状态，复用前确认固件。
- **PA4（17 脚）是 PG_EN**：上电高电平会进编程模式，不要做按键上拉或常高网络。
- **通信串口**：UART0（PB5/TX=18、PB6/RX=19）是烧录口；与外部 MCU 通信用 UART1（PA2=14 TX、PA3=15 RX），3.3V 电平。
- **咪头**：ECM，−32±3dB@2V、RL=2.2kΩ、背极 300µA、SNR≥70dB、全指向、双绞线；单麦方案接 M1±。
- **喇叭**：BTL 差分接 SPK±，4Ω/≥2.4W 或 8Ω/≥1.6W（按 10% 失真选型），任一极不得接地。
- **去耦**：VCC 就近 10µF + 100nF；喇叭大电流回路与 MIC 走线分开。

## 投板前必须知道的资料差异

- `CI-73T-封装图.PCB` 与 `CI-03T-封装图.PCB` 的 MD5 完全相同，规格书 §2.2 的推荐焊盘也与 CI-03T 一样（22 脚、3×1.2mm、25×15mm）。所以**平台复用 CI-03T 的封装几何是正确的**，差别只在引脚名。
- `CI-73T-V1.1电气原理图.pdf` 里的连接器仍打印 CI-03T 的引脚名（PWR/3V3/B1/B2/M2±/PC4），应是模板未更新。**以规格书 V1.1 引脚表为准**（PB7/1V1/PC3/PC1/PA6/NC…）；如果拿到实物丝印是 3V3/B1/B2，应先更新符号再投板。

## 平台库与生成用法

| 项 | 值 |
| --- | --- |
| `lib_id` / 封装 | `ci73t:CI-73T`（`data/kicad-curated/ci73t.kicad_sym`、`ci73t.pretty/CI-73T.kicad_mod`） |
| 后台器件 | `CI-73T 离线语音模组`，22 脚，已启用 |
| 试跑门禁 | 单器件最小板：编译通过，ERC/DRC 0 错误、0 未连接（编译门禁，非硬件实测） |

## 资料入口

- 规格书：`CI-73T 规格书`（V1.1，引脚定义 §3.4、推荐焊盘 §2.2）。
- 电气原理图：`CI-73T-V1.1电气原理图.pdf`；封装图：`CI-73T-封装图.PCB`（Protel 4.0 二进制）。
- 官方页面：<https://help.aimachip.com/docs/ci73t>（CI-73T1/CI-73T2 分芯片资料页）。

## 来源与验证边界

- 事实来源：`cloud-agent-ci73t`、`cloud-agent-module-profiles`。
- 已完成的静态核对：规格书 V1.1 电气参数、引脚表、外围选型表、封装口径；原理图与规格书的引脚名冲突已记录。
- 未完成：编译、烧录、上电实测；实物丝印未核对。
