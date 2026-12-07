---
title: "机芯智能：版本与来源"
description: "7 个语音模组的规格书版本、官方文档入口、平台内置资料来源，以及核对中发现的资料差异与未核实项。"
type: knowledge
module: aimachip
chip: aimachip-family
framework: smartpi-platform
sdkVersion: mixed
kind: source-map
provenance: curated
sources: [cloud-agent-module-profiles, cloud-agent-ci03t, cloud-agent-ci73t, cloud-agent-ci95c, cloud-agent-jl17t, cloud-agent-su03t, cloud-agent-su23t, cloud-agent-su63t, aimachip-official]
reviewStatus: needs-review
---

本页记录本模块引用的全部来源、各自的版本基线，以及核对时发现的资料差异。厂商证据（官方站点与规格书 PDF）目前登记为 `pending`，因此本页保持 `needs-review`；各型号页的事实来自下表两类已登记来源，逐条核对结果见「差异与未核实项」。

## 来源清单

| 来源 ID | 类型 | 版本 / 路径 | 用途 |
| --- | --- | --- | --- |
| `cloud-agent-module-profiles` | 本地 | `cloudAgent/src/hardware/moduleProfiles.ts` | 平台内置模组资料：定位、库 ID、内部音频链路、供电与 3V3 方向、串口约束、生成时的收敛规则 |
| `cloud-agent-ci03t` | 本地 | `cloudAgent/docs/ci03t-module.md` | CI-03T 引脚表、封装几何、试跑结果 |
| `cloud-agent-ci73t` | 本地 | `cloudAgent/docs/ci73t-module.md` | CI-73T 引脚表、无 3V3 输出脚、NC 脚与原理图差异 |
| `cloud-agent-ci95c` | 本地 | `cloudAgent/docs/ci95c-module.md` | CI-95C 接线板形态、母座与定位孔 |
| `cloud-agent-jl17t` | 本地 | `cloudAgent/docs/jl17t-module.md` | JL-17T1 36 脚表、供电与天线净空处理 |
| `cloud-agent-su03t` | 本地 | `cloudAgent/docs/su03t-module.md` | SU-03T 引脚表、功放与烧录口区分 |
| `cloud-agent-su23t` | 本地 | `cloudAgent/docs/su23t-module.md` | SU-23T 3.3V 输入、超低功耗与封装兼容性 |
| `cloud-agent-su63t` | 本地 | `cloudAgent/docs/su63t-module.md` | SU-63T 蓝牙特性、天线区与引脚表 |
| `aimachip-official` | pending | 官方文档中心与规格书 PDF（未随仓库发布） | 型号事实的原始出处；缺固定链接与转载授权 |

## 规格书与官方页面

本地 PDF 与官方站点的对应关系如下，`sdkVersion` 取规格书版本。官方页面的「更新时间」为 2026-12-07 抓取时站点显示的日期，只用于判断资料新旧。

| 型号 | 规格书 | 官方页面 | 页面更新时间 |
| --- | --- | --- | --- |
| CI-03T | `CI-03T1/2-V1.3 规格书`（V1.3，2023） | <https://help.aimachip.com/docs/offline_ci03t> | 2026-10-21 |
| CI-73T | `CI-73T 规格书`（V1.1，2024） | <https://help.aimachip.com/docs/ci73t> | 2026-09-02 |
| CI-95C | `CI-95C 规格书`（V1.1，2024） | <https://help.aimachip.com/docs/ci95c> | 2025-04-15 |
| SU-03T | `SU-03T1-V2.1 规格书`（V2.1，2023） | <https://help.aimachip.com/docs/offline_su03t> | 2026-10-15 |
| SU-23T | `SU-23T-V1.1 规格书`（V1.1，2023） | <https://help.aimachip.com/docs/offline_su23t> | 2025-03-13 |
| SU-63T | `SU-63T-V1.0 规格书`（V1.0，2022） | <https://help.aimachip.com/docs/offline_su63t> | 2025-12-02 |
| JL-17T1 | `JL-17T1-V1.3 规格书`（V1.3） | <https://help.aimachip.com/docs/jl17t> | 2026-11-20 |

其他官方入口：

- 模块性能与选型对比图：<https://help.aimachip.com/docs/module_parameters>（图表更新 2025-06-02，是本文芯片方案一列的依据）
- 芯片手册（蜂鸟系列 US665/US516/US513 与 CI1301/1302/1311/1312/1324 等）：<https://help.aimachip.com/docs/chip>
- 教程与示例固件：<https://help.aimachip.com/docs/tutorials-and-sample-firmware>

## 差异与未核实项

逐项对照规格书、参数对比图与官方页面时发现的分歧，按「以谁为准」记录，不在正文里二选一掩盖：

| 项 | 规格书 | 其他资料 | 处理 |
| --- | --- | --- | --- |
| SU-03T 输入电压 | VCC 3.6 / 5 / 5.5V（V2.1 §3.2） | 参数对比图写 3.0–5.5V | 型号页按规格书写 3.6–5.5V，并注明对比图范围更宽；门限按规格书设计 |
| SU-03T 内部 Flash | 内置 2MB（V2.1 §3.1） | 参数对比图写「512KB，可外置 2MB」 | 型号页写 2MB 并标注对比图差异；选型时按实际丝印/批次确认 |
| SU-03T 功放功率 | 1.6W@8Ω、2W@4Ω（THD<1%），最大 2W@8Ω、3W@4Ω（10%） | 官方特性页写「内置 2.4W 单声道 AB 类功放」 | 型号页给规格书的 THD 条件值，2.4W 视为峰值/宣传口径 |
| CI-73T 封装图 | 规格书 §2.2 推荐焊盘 22 脚 3×1.2mm、25×15mm | 厂商下发的 `CI-73T-封装图.PCB` 与 CI-03T 的 MD5 相同 | 平台复用 CI-03T 几何，只有引脚名不同；不影响焊盘 |
| CI-73T 电气原理图 | 规格书 V1.1 引脚表：3 脚 PB7、10/11 脚 NC、无 3V3 | 原理图 PDF 的 22 脚连接器仍打印 CI-03T 的引脚名（PWR/3V3/B1/B2…） | 以规格书引脚表为准；投板前用实物丝印再确认一次 |
| CI-95C 3V3/1V1 | 内部 3 个 LDO 产生，无对应引脚（V1.1 §3.1） | 参数对比图「负载」列写「无」 | 一致；载板需要 3.3V 时另加 LDO |
| CI-95C 参数表 | 表中有 3V3、1V1 电压行 | 这两个网络只在模组内部，不引出 | 表值是内部网络指标，不能当外部引脚用 |
| JL-17T1 芯片型号 | 规格书只给「双核 32bit RISC 320MHz + WiFi/BT」 | 官方芯片手册页未收录该芯片 | `chip` 标 `unconfirmed`，型号页不写裸片型号 |
| JL-17T1 天线净空 | 规格书给出天线区图，未给出量化数字 | 平台封装按「左上角约 17.6×6.8mm 区域下方 3mm 禁布」处理 | 型号页标注为平台约定，投板前按规格书图复核 |
| 全部型号实测 | — | — | 未编译、未烧录、未做硬件实测；`source-checked` 仅表示静态来源核对 |

## 待补缺口

- `aimachip-official`（pending）：官方站点与规格书 PDF 需要固定链接或转载授权，才能从 `needs-review` 升为可发布来源；在此之前，各型号页的 `source-checked` 只覆盖平台内置资料，厂商原文需按上表链接自行取用。
- 平台「试跑门禁」的原始记录（编译日志、ERC/DRC 报告）不在仓库内，本页只转述结论。
- 缺 ESP32/STM32 主控与这些模组的联调记录：串口波特率、指令协议和电平转换目前只有电路层约束，没有实机验证。
