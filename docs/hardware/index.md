---
title: "硬件设计"
description: "基于 KiCad 的 2 层板生成链：器件选型工具循环、后台器件目录与自建库、板框规则、电气 lint 与 ERC/DRC 验证边界。"
type: knowledge
module: hardware
chip: mixed
framework: kicad
sdkVersion: n/a
kind: overview
provenance: curated
sources: [cloud-agent-readme, cloud-agent-kicad-spec, cloud-agent-kicad-library]
reviewStatus: source-checked
---

本模块说明平台当前的硬件生成链**怎么设计、能生成什么、哪些不能承诺**。它面向使用平台的开发者和评审者，不替代电路理论或芯片资料。

## 从任务进入

| 你要做的事 | 先读 |
| --- | --- |
| 了解从需求到制造文件的完整流程 | [设计流程与边界](/hardware/overview) |
| 查选型输出格式、器件来源和扩展方式 | [design.yaml 与器件目录](/hardware/design-spec) |
| 检查电源、去耦、接口和布局 | [布局与电源检查](/hardware/design-guidelines) |
| 做 ERC/DRC、判断验证边界 | [DRC 与制造验证](/hardware/verification) |
| 查语音模组的供电与音频接法 | [机芯智能语音模组](/aimachip) |
| 看具体产品方案 | [示例产品](/examples) |

## 当前生成链

```text
需求（可来自对话简报）
  → 规划功能块 + 检索词（模型）
  → 工具循环：search_parts / get_part（本机 KiCad 库 + 自建库）
  → 选型 JSON：libId + 引脚号→网络名
  → 服务端回填 symbol/footprint、校验引脚与网络、电气 lint
  → Traceforge 编译 KiCad 工程
  → kicad-cli ERC/DRC
  → 板框阶梯 + 自动修复（默认最多 5 轮）
  → 保存版本 / 导出工程与制造文件
```

- 模型**不写** symbol、footprint 和位置，只写 `libId` 与「引脚号 → 网络名」；服务端按库回填并校验。
- 生成与预览依赖运行环境里的 Python 生成器（Traceforge）和 `kicad-cli`，不是纯 Node 流程；部署要求见[部署与运维](/platform/deployment)。
- 对话与工作台两个入口共用同一套生成、配额和产物归档逻辑，见[硬件工作台](/platform/hardware-workflow)。

## 当前范围

| 项 | 支持情况 |
| --- | --- |
| 板层 | 2 层，板厚默认 1.6mm |
| 主控 | 按需求指定；需求没指定时，需求简报先让用户选（候选来自平台已配置的模块/芯片与已收录器件），**不再默认 ESP32-S3** |
| 器件来源 | 本机 KiCad 官方库；`data/kicad-curated/` 自建库（含 CI-03T、CI-73T、CI-95C、SU-03T、SU-23T、SU-63T、JL-17T1 七个语音模组）；后台器件目录中已启用的器件（提供描述与「内部已集成」，写死目录模式下参与预筛）；按需从华秋公共库导入、按 LCSC 料号补库 |
| 板框 | 按器件数选：≤20 用 60×40，21–27 用 80×60，28–35 用 100×80，≥36 用 130×110（mm）；安装孔写 `board.mounting_holes`（孔径 mm） |
| 器件数量 | 单板最多 48 个器件 |
| 电源与接口 | 规则见[design.yaml 与器件目录](/hardware/design-spec)：只使用 `+5V`、`VCC`、`+3V3`、`GND` 等命名，`+3V3` 必须由稳压器或模组 3V3 输出驱动 |
| 检查 | 确定性电气 lint、kicad-cli ERC/DRC、未连接焊盘、Gerber 文件数 |
| 输出 | KiCad 工程 ZIP、Gerber ZIP、原理图 SVG、PCB PNG、网表、ERC/DRC 报告、版本备注 |

完整格式和器件清单见 [design.yaml 与器件目录](/hardware/design-spec)。

## 明确不承诺

- **库里没有的器件不能直接生成**：先把符号/封装收进本机 KiCad 库、`data/kicad-curated/` 或后台器件目录（启用前必须试跑通过），再用实际工程验证。
- 自动布线、自动修复通过 ERC/DRC，不等于已可制造或已硬件实测。
- USB-C 全功能、电池充电策略、复杂电源树、EMC/安规与结构件可制造性，需要另行设计。
- 语音模组的识别率、唤醒距离与音质取决于词表、算法和结构声学，不在硬件生成链的保证范围内。
- 不替代人工评审：打样前仍需核对封装、极性、网络、BOM 和制造参数。
