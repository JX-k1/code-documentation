---
title: "设计流程与边界"
description: "从需求到选型 JSON、器件回填校验、电气 lint、Traceforge/KiCad 编译、ERC/DRC、板框阶梯与自动修复，直到保存版本。"
type: knowledge
module: hardware
chip: mixed
framework: kicad
sdkVersion: n/a
kind: guide
provenance: curated
sources: [cloud-agent-readme, cloud-agent-kicad-spec, cloud-agent-kicad-auto, cloud-agent-kicad-lint]
reviewStatus: source-checked
---

## 流程

```text
需求 / 需求简报
  → 规划：拆功能块 + 英文检索词（需求关键词补齐屏幕/麦克风/舵机/锂电）
  → 工具循环：search_parts 检索、get_part 取引脚表
  → 选型 JSON：每件写 libId + 「引脚号 → 网络名」
  → 服务端：回填 symbol/footprint、校验引脚与网络、电气 lint、补稳压器、纠正网络名
  → design.yaml（板框、电源、网络、器件与引脚）
  → Traceforge 生成器编译出 .kicad_pro / .kicad_sch / .kicad_pcb
  → kicad-cli 导出原理图 SVG、PCB PNG、网表、Gerber
  → kicad-cli ERC/DRC
  → 有错误：板框阶梯放大 / AI 修复 design.yaml（默认最多 5 轮）
  → 保存版本并归档产物
```

模型只负责「选什么器件、每个脚接什么网」；symbol、footprint、封装几何和网络表由服务端按库回填，模型不直接写 KiCad 文件。

## 两个入口

| 入口 | 行为 | 结果 |
| --- | --- | --- |
| 对话 | 确认需求简报后创建硬件项目并异步生成，卡片轮询阶段、轮次与生成日志 | 成功后自动保存一个正式版本，可在卡片或工作台查看 |
| 工作台 | `/product/:id/hardware` 输入需求 → 开始生成 | 预览后可保存版本（可写备注）、下载工程/Gerber，或发送到本地 KiCad |

生成任务可以随时取消：`POST /api/hardware/jobs/:id/cancel` 会立即中断正在执行的模型调用与 KiCad 子进程。配额、Token 记账和产物归档两个入口共用，见[硬件工作台](/platform/hardware-workflow)。

## 输入要写清楚

| 项 | 示例 | 为什么重要 |
| --- | --- | --- |
| 产品目标 | ESP32-S3 灯带控制器 / CI-03T 语音台灯 | 决定主控与器件类别 |
| 供电 | USB-C 5V / 外部 5V / 3.7V 锂电 | 决定保险丝、TVS、稳压器和电源网络 |
| 接口 | USB、UART、PWM、灯带数据、咪头/喇叭 | 决定引脚、连接器和电平转换 |
| 板框 | 60×40mm，M3 安装孔 | 决定布局和可布线空间（不写时按器件数推荐） |
| 关键器件 | ESP32-S3-WROOM-1U / CI-03T | 必须在 KiCad 库或后台器件目录里 |
| 环境 | 室内、独立灯带电源 | 决定电源与防护 |
| 验收 | ERC/DRC 0 error、灯带颜色正确 | 决定什么叫完成 |

## 硬约束

- 仅 2 层板；板框按器件数选：≤20 用 60×40、21–27 用 80×60、28–35 用 100×80、≥36 用 130×110（mm）。
- 单板最多 **48** 个器件；`design.yaml` 最大 200KB；需求文本最大 20,000 字符（后端截断后还会追加约 75 字范围说明）。
- 器件必须来自本机 KiCad 库、`data/kicad-curated/` 自建库或后台已启用器件；模型编造的料号会被拦下。
- 电源网络只使用 `+5V`、`VCC`、`+3V3`、`GND`：`+5V` 是保险丝前，`VCC` 是保险丝后，`+3V3` 必须由稳压器或模组 3V3 输出驱动。
- 每个器件必须给全引脚网络或 `nc`；单端网络会被服务端自动改成 `nc`。
- 安装孔是板级特征：写 `board.mounting_holes: 2.2`（孔径 mm），不要把 `MountingHole` 写进 `parts`。

## 自动修复与确定性兜底

| 触发 | 动作 |
| --- | --- |
| 布线类 DRC（clearance / short / unconnected / annular_width）且 ERC 已清零、上一轮确有改善 | 先把板框放大一档（阶梯 60×40 → 80×60 → 100×80 → 110×90 → 130×110 → 150×120），重新编译；一次生成最多放大 2 次，≥36 器件的板子直接从 130×110 起，之后交给 AI 改网络 |
| 电气 lint 的 error（缺稳压器、电源输出冲突、保险丝被旁路等） | 带清单进入修复轮，让模型改一次选型/网络 |
| `REGULATOR_MISSING`（用了 `+3V3` 却没有稳压器） | 服务端直接补一颗 `Regulator_Linear:AP2112K-3.3`，不再消耗一轮模型修复 |
| 引脚名/网络名错配（如 MIC 的 GND 接到 `MIC_BCLK`） | GND/VSS 脚强制接 `GND`，被挤掉的信号网按引脚名接回；仍对不上的记为 `PIN_NET_MISMATCH` 进修复轮 |
| 模型写了库里没有的料号（如 MOV、保险丝、LED、阻容感、晶振、按键） | 按器件类型替换成真实通用件，要求引脚号兼容、封装可解析，并写入生成日志；**MCU/模组/连接器不自动替换** |
| 把 `MH1..MH4` / `MK1..MK4` / `Conn_01x01` 当安装孔写进 `parts` | 自动合并成 `board.mounting_holes`（从料号/封装/位号推断 2.2/2.7/3.2） |

- 只有 ERC/DRC error 或未连接焊盘触发修复；warning 保留在报告里，不阻塞。
- 修复不能通过删除功能器件、断开网络来“消错”；删除功能器件会被 lint 和覆盖率检查拦下。
- 自动修复不自动保存；工作台预览通过后仍需人工确认再保存。

## 交付物

| 产物 | 内容 |
| --- | --- |
| `design.yaml` | 本次生成的完整设计输入，随版本保存 |
| `project.zip` | `.kicad_pro`、`.kicad_sch`、`.kicad_pcb`、`.kicad_prl`、`.kicad_dru` |
| `gerber.zip` | kicad-cli 导出的 Gerber 文件 |
| `schematic.svg` / `pcb.png` | 原理图与 PCB 预览 |
| `netlist.net` | 网表 |
| `erc.rpt` / `drc.rpt` | kicad-cli 的 ERC/DRC 报告 |
| 版本备注 | 保存版本时填写（≤500 字），留空自动生成 `KiCad AI · N 器件 · W×H` |

## 边界

- 检索依赖服务端安装的 KiCad 库；库不可用时回退写死的基线目录（`KICAD_SPEC_MODE=catalog`），可选器件会明显变少。
- 模型只看到符号的 `Description` / `Keywords` / `Datasheet` / 引脚表，**看不到数据手册和参考电路**；模组类器件要在后台「器件目录 → 内部已集成」补说明，见 [design.yaml 与器件目录](/hardware/design-spec)。
- 自动布线质量与可制造性需要人工评审；ERC/DRC 0 error 不等于实物通过。
- 复杂电源、USB-C 全功能、电池充电策略、EMC/安规需要单独设计。
- 没有经过编译、烧录、硬件实测的结论，不会写成“已验证”。

## 相关页面

- [design.yaml 与器件目录](/hardware/design-spec)
- [布局与电源检查](/hardware/design-guidelines)
- [DRC 与制造验证](/hardware/verification)
- [硬件工作台](/platform/hardware-workflow)
- [机芯智能语音模组](/aimachip)
