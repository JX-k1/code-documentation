---
title: "机芯智能（aimachip）离线语音模组"
description: "7 个机芯智能离线语音模组的选择地图：型号对比、供电与音频差异、串口烧录口、封装形态，以及平台自建库的 lib_id 映射。"
type: knowledge
module: aimachip
chip: aimachip-family
framework: smartpi-platform
sdkVersion: mixed
kind: overview
provenance: curated
sources: [cloud-agent-module-profiles]
reviewStatus: source-checked
---

机芯智能（深圳市机芯智能有限公司，aimachip，产品平台称「智能公元」）的离线语音模组把语音芯片、Audio Codec、麦克风偏置和功放做在同一块模组上：开发板只需要给电、接咪头和喇叭、再用一根串口与主控通信。本模块收录平台已经建库、可直接用于生成硬件设计的 7 个型号，重点回答「选哪个、电怎么供、音频怎么接、串口怎么烧」。

厂商资料（官方文档中心、规格书 PDF）只做静态引用，本模块保存的是**设计约束和平台映射**，不复制官方全文。适用版本、逐项核对结果与缺口见[版本与来源](/aimachip/versions)。

## 型号对比

先比电气和封装：

| 型号 | 芯片方案 | 供电 | 3V3 脚 | 功放（5V，THD<1%） | 存储 | 封装 |
| --- | --- | --- | --- | --- | --- | --- |
| [CI-03T](/aimachip/modules/ci-03t) | CI1302，BNPU V3，220MHz | 3.6–5.5V，>550mA，待机 50mA | **输出**，外部负载 ≤150mA | 1.1W@8Ω，1.6W@4Ω | 640KB SRAM + 2MB Flash | 22 半孔，25×15mm |
| [CI-73T](/aimachip/modules/ci-73t) | CI1324x，BNPU V3.5，210MHz | 3.6–5.5V，>550mA，待机 45mA | **无**（3 脚是 PB7） | 同 CI-03T | 288KB SRAM + 1MB/2MB Flash | 22 半孔，25×15mm |
| [CI-95C](/aimachip/modules/ci-95c) | CI1311 / CI1312，BNPU V3，220MHz | 3.6–5.5V，>550mA，待机 40mA | **无** | 同 CI-03T | 640KB SRAM + 1MB/2MB Flash | 39×29mm 接线板，3 个母座 |
| [SU-03T](/aimachip/modules/su-03t) | 蜂鸟M US516P6，240MHz | 3.6–5.5V，≥550mA，待机 60mA | **输出**，≤150mA | 1.6W@8Ω，2W@4Ω | 242KB SRAM + 2MB Flash | SMD18，21×15mm |
| [SU-23T](/aimachip/modules/su-23t) | 蜂鸟LPro US513U61，50MHz | **2.2–3.6V**，>300mA，待机 1mA | **没有**：1 脚是电源**输入** | 0.31W@8Ω | 208KB SRAM + 1MB Flash | SMD18 / DIP18，21×15mm |
| [SU-63T](/aimachip/modules/su-63t) | 蜂鸟B US665，240MHz | 2.5–5.5V，≥500mA，待机 20mA | **输出**，≤150mA | 同 CI-03T | 内置 1MB Flash | SMD18，26×15mm |
| [JL-17T1](/aimachip/modules/jl-17t1) | 双核 32bit RISC 320MHz + WiFi/BT | 2.5–5.5V，工作 800mA | **输出**，≤200mA | 同 CI-03T | 片内 Flash + SRAM（以固件为准） | SMD36，36×19mm |

再比音频接法与接入方式：

| 型号 | 麦克风 | 通讯 / 烧录口 | 典型场景 |
| --- | --- | --- | --- |
| CI-03T | ECM M1±，双咪版另接 M2±；硅咪偏置 B1/B2 | UART1 通讯（3.3V）；UART0 烧录 | 家电、灯控、风扇 |
| CI-73T | ECM M1±（单咪） | UART1 通讯；UART0 烧录 | 成本优先、精简功能 |
| CI-95C | 咪头插模组母座（2P/2.0） | UART0 **5V 电平**，同口烧录 | 改造项目、快速接线 |
| SU-03T | ECM MIC±，偏置在模组内部 | UART1 通讯；B0/B1 调试烧录，B6/B7 串口烧录 | 低成本量产 |
| SU-23T | ECM M± | UART0 或 UART1 通讯，两路都能烧录 | 电池、单火线 86 盒 |
| SU-63T | ECM M± | UART1 通讯与烧录（14/15） | 蓝牙音乐 + 语音控制 |
| JL-17T1 | ECM M1± 或 M1±+M2± 双咪 | UART0 通讯；**USB**（DM/DP）烧录 | 离线指令 + 云端大模型 |

表中功放值是规格书在 5V、1kHz、THD<1% 条件下的典型值；10% 失真时 4Ω 可到 2.4W、8Ω 可到 1.6W。喇叭按 10% 失真选型时的推荐功率各家不同，见各型号页。

## 选择时先判断四件事

1. **供电方向**：只有 SU-23T 是「1 脚 3V3 = 电源输入」，其余型号的 3V3 都是模组内部 LDO 的**输出**；给 3V3 外灌电压会打坏模组。CI-73T 和 CI-95C 没有 3V3 引脚，需要 3.3V 就另加 LDO。
2. **电压范围**：SU-23T 只吃 2.2–3.6V（典型 3.3V），SU-63T / JL-17T1 适合 3.7V 锂电，其余可直接吃 5V。
3. **音频是否要自己做**：7 个型号内部都已含 Codec、麦克风偏置和功放；只有 CI-95C 的咪头和喇叭是插在模组母座上，载板不要再放麦克风和功放。详见[供电与音频链路](/aimachip/guides/power-and-audio)。
4. **串口够不够、能不能直连**：通讯串口和烧录串口常常不是同一组，CI-95C 的 UART0 还是 5V 电平。汇总表见[串口、电平与烧录](/aimachip/guides/uart-and-flashing)。

## 平台自建库映射

这 7 个型号已经在平台的 `data/kicad-curated/` 里建了符号与封装，录入后台器件目录后可用于 `design.yaml` 生成（每块模组都已跑过「单器件最小板 + ERC/DRC」试跑）。

| 型号 | `lib_id` / 封装 | 焊盘数 | 后台器件名 |
| --- | --- | --- | --- |
| CI-03T | `ci03t:CI-03T` | 22 | CI-03T 离线语音模组 |
| CI-73T | `ci73t:CI-73T` | 22 | CI-73T 离线语音模组 |
| CI-95C | `ci95c:CI-95C` | 8 | CI-95C 离线语音模组 |
| SU-03T | `su03t:SU-03T` | 18 | SU-03T 离线语音模组 |
| SU-23T | `su23t:SU-23T` | 18 | SU-23T 超低功耗离线语音模组 |
| SU-63T | `su63t:SU-63T` | 18 | SU-63T 蓝牙双模语音模组 |
| JL-17T1 | `jl17t:JL-17T1` | 36 | JL-17T1 离线语音+大模型模组 |

`design.yaml` 的字段、板框与电源网络规则见[design.yaml 与器件目录](/hardware/design-spec)；`lib_id` 必须原样使用，不能自己拼封装名。

## 检索字段的含义

本模块的 facets 与芯片模块略有不同，读 MCP 结果时注意：

- `chip`：CI 系列标裸芯片型号（`ci1302`、`ci1324`、`ci1311`），SU 系列标蜂鸟系列芯片（`us516p6`、`us513u61`、`us665`）。JL-17T1 的芯片厂商与型号未在本次核对的官方页面确认，标为 `unconfirmed`。系列页、指南页用 `aimachip-family`。
- `framework`：统一为 `smartpi-platform`，表示走智能公元在线平台做词条配置与固件生成；芯片厂商的 RTOS SDK 路线另见各型号页的「资料入口」。
- `sdkVersion`：记录的是**本次核对所用的规格书版本**（如 `v1.3`），不是 SDK 版本；跨型号页面用 `mixed`。

## 阅读顺序

| 你要做的事 | 先读 |
| --- | --- |
| 确认某个型号能不能用、引脚怎么接 | 对应的型号页（见左侧「模组资料」） |
| 设计电源、麦克风和喇叭 | [供电与音频链路](/aimachip/guides/power-and-audio) |
| 接主控、选烧录口、做电平转换 | [串口、电平与烧录](/aimachip/guides/uart-and-flashing) |
| 核对资料版本与未核实项 | [版本与来源](/aimachip/versions) |

## 明确不承诺

- 本模块没有编译、烧录或硬件实测记录；「试跑门禁」只表示最小板工程能通过编译和 ERC/DRC，不代表真实上电可用。
- 规格书里的典型值（功放功率、待机电流）是厂商实验室条件，不等同于整机表现；外壳、腔体、咪头开孔和喇叭腔体都会显著改变识别与播放效果。
- 语音识别率、唤醒距离、误唤醒率取决于词条、降噪算法和结构设计，不在本模块的静态资料范围内。
