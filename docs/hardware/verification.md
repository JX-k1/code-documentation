---
title: "DRC 与制造验证"
description: "kicad-cli ERC/DRC 的读法、器件试跑门禁、电气 lint 与自动修复边界、制造文件导出，以及验证证据等级。"
type: knowledge
module: hardware
chip: mixed
framework: kicad
sdkVersion: n/a
kind: guide
provenance: curated
sources: [cloud-agent-kicad-preview, cloud-agent-kicad-auto, cloud-agent-kicad-design, cloud-agent-spec-verify, cloud-agent-readme]
reviewStatus: source-checked
---

## 三层检查

生成链上有三层检查，顺序不能颠倒：

| 层 | 检查什么 | 失败后 |
| --- | --- | --- |
| 电气 lint（确定性） | 稳压器缺失、电源输出冲突、保险丝旁路、串口按键、strapping、充电电流、I2C 上拉等 | error 进修复轮；warning 只记日志 |
| 器件试跑（后台启用前） | 该器件的符号/封装能否编译、封装是否可布线 | 不通过不能启用 |
| kicad-cli ERC/DRC | 原理图电气规则与 PCB 布线规则 | error 触发板框阶梯或 AI 修复 |

## ERC/DRC 怎么读

生成器编译出 KiCad 工程后，用 `kicad-cli` 执行 ERC 和 DRC，并导出原理图、PCB、网表和 Gerber。结果汇总为：

| 指标 | 来源 | 处理 |
| --- | --- | --- |
| `ercErrors` / `ercWarnings` | ERC 报告 | error 必须修复；warning 记录并人工判断 |
| `drcErrors` / `drcWarnings` | DRC 报告 | error 必须修复；warning 不阻塞 |
| `unconnected` | 未连接焊盘数 | 应尽量为 0；与悬空/未布线一起处理 |
| `gerberFiles` | Gerber 导出数量 | 用于确认制造文件是否完整生成 |

常见 error 方向：未连接焊盘、悬空走线、间距/开孔冲突、电源或地网络未闭合、器件重叠或出板。

## 器件试跑门禁

后台器件目录里的候选器件**必须先试跑通过才能启用**。口径（`src/hardware/specPartVerify.ts`）：

- 用该器件编一块 **120×100mm**（边距 5mm）的最小板，**所有引脚接 GND**；
- 判定只看「结构可编译」：能生成工程、器件数 ≥1、**DRC 0 错误**、**无未连接焊盘**；
- **ERC 不计入**：单器件板没有真实电路，接 GND 会产生假阳性（例如 LDO 的 VOUT 接 GND）；
- DRC 里唯一容忍 `malformed_courtyard`（EasyEDA 转换封装常见的外框自相交，只影响 KiCad 里的提示，不影响生成），其它错误照拦；
- 改过引脚或封装会重置试跑状态，需要重跑。

接口：`POST /api/admin/hardware-spec-parts/:id/verify`。

## 自动修复循环

```text
编译 → 电气 lint + ERC/DRC
  → 有 error：
      布线类 DRC 且 ERC 已清零、上一轮有改善：先放大一档板框
        （阶梯 60×40 → 80×60 → 100×80 → 110×90 → 130×110 → 150×120，最多放大 2 次；
         ≥36 器件直接从 130×110 起）→ 重编译
      否则：AI 按报告修复选型/网络 → 重编译
  → 默认最多 5 轮（KICAD_AUTO_ROUNDS 可设 2–8）
  → 仍有 error：返回失败与尝试轨迹，人工处理
```

规则：

- 只有 ERC/DRC error、未连接焊盘或 lint error 触发修复；warning 不阻塞，但保留在结果里。
- 修复不能通过删除功能器件、断开网络来“消错”。
- 自动修复不自动保存；通过后仍需人工检查并保存正式版本。
- 对话任务失败时，消耗的 Token 仍会记账并占用当日额度。
- 用户取消会中断模型调用与 KiCad 子进程，且不计额度。

## 库索引与可复现性

- `npm run kicad:catalog-probe`：核对基线 20 项与本机 KiCad 库是否一致（symbol、footprint、引脚号），KiCad 升级或换库后跑一次。
- `npm run kicad:catalog-ingest -- --query "humidity sensor"`：离线检索全库候选并导出快照到 `data/kicad-catalog-ingest.json`（含 `catalogVersion`）。
- `npm run kicad:index-snapshot`：把 KiCad 版本、库数量、8 组检索样本和指纹写到 `data/kicad-index.json`。**指纹变了就说明可选器件集合变了**，历史生成结果可能不可复现，需要重新回归。

## 产物

保存版本时，服务端把以下文件归档为产物，并记录 SHA-256：

| 产物 | 说明 |
| --- | --- |
| `kicad-project.zip` | `.kicad_pro`、`.kicad_sch`、`.kicad_pcb`、`.kicad_prl`、`.kicad_dru` |
| `kicad-gerber.zip` | kicad-cli 导出的 Gerber |
| `kicad-schematic.svg` | 原理图预览 |
| `kicad-pcb.png` | PCB 预览 |
| `kicad-netlist.net` | 网表 |
| `erc.rpt` / `drc.rpt` | 检查报告（预览目录内） |

产物摘要可在管理后台「硬件工作台 → 硬件项目 → 详情」查看、下载或删除。

## 制造文件检查

导出/打样前检查：

- [ ] 板框尺寸、层数、板厚正确。
- [ ] Gerber 层完整（铜层、阻焊、丝印、钻孔、外形）。
- [ ] 钻孔/槽孔单位与格式正确；安装孔孔径与位置正确。
- [ ] 器件封装与库一致，没有自行替换的封装。
- [ ] 极性器件（二极管、LED、电解电容、连接器）方向正确。
- [ ] 丝印不压焊盘，位号可读。
- [ ] 外部灯带/舵机等负载的供电、共地与线径已单独核算。
- [ ] 语音模组的 3V3 方向、天线净空、喇叭回路已按[供电与音频链路](/aimachip/guides/power-and-audio)复核。

## 验证证据等级

| 等级 | 证据 | 可以怎么说 |
| --- | --- | --- |
| 器件 | 该器件试跑通过（最小板 DRC 0 错误、无未连接） | “器件已试跑通过” |
| 设计 | 选型 JSON / `design.yaml` 能通过生成器编译，器件与网络完整 | “设计输入已通过编译” |
| ERC/DRC | 电气 lint 无 error，kicad-cli ERC/DRC 0 error，warning 已记录 | “ERC/DRC 通过，warning 已记录” |
| 制造 | Gerber/工程 ZIP 已导出并核对 | “制造文件已导出” |
| 实物 | 打样、焊接、上电、功能测试 | “硬件实测通过（环境/版本/现象）” |

不要用“ERC/DRC 通过”代替“硬件实测通过”，也不要用“器件试跑通过”代替“器件可用”。

## 限制

- ERC/DRC 不能发现所有电气、热、EMC 和可制造性问题。
- 自动布线与自动修复的结果需要人工评审；警告和未连接焊盘不能忽略。
- 平台只覆盖 2 层板与库内器件；库外器件要先导入并试跑，不能通过改 `design.yaml` 绕过。
- 打样前仍需人工复核封装、极性、网络和制造参数。

## 相关页面

- [设计流程与边界](/hardware/overview)
- [design.yaml 与器件目录](/hardware/design-spec)
- [布局与电源检查](/hardware/design-guidelines)
- [硬件工作台](/platform/hardware-workflow)
