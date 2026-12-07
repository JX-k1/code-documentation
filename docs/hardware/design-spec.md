---
title: "design.yaml 与器件目录"
description: "模型输出的选型 JSON 如何被回填成 design.yaml、板框与电源网络规则、器件来源与后台器件目录（含内部已集成），以及扩展目录的路径。"
type: knowledge
module: hardware
chip: mixed
framework: kicad
sdkVersion: n/a
kind: standard
provenance: curated
sources: [cloud-agent-readme, cloud-agent-kicad-spec, cloud-agent-design-domain, cloud-agent-spec-parts, cloud-agent-module-profiles]
reviewStatus: source-checked
---

平台不会让模型直接写 KiCad 工程，也不会让模型编造器件。**模型只负责选型**：每个器件写 `libId` 和「哪个脚接哪个网络」；symbol、footprint、引脚表和最后的 `design.yaml` 由服务端按库回填生成。

## 第一步：选型 JSON

```json
{
  "board": { "mounting_holes": 2.2 },
  "parts": [
    {
      "ref": "U1",
      "libId": "RF_Module:ESP32-S3-WROOM-1",
      "value": "ESP32-S3-WROOM-1U-N16R2",
      "pins": { "1": "GND", "2": "+3V3", "3": "EN", "4": "IO4", "27": "IO0" },
      "nc": ["5", "6", "7"]
    },
    {
      "ref": "J1",
      "libId": "Connector:USB_C_Receptacle_USB2.0_16P",
      "pins": { "A1": "GND", "A4": "+5V", "A5": "CC1", "B5": "CC2", "SH": "GND" },
      "nc": ["A6", "A7", "A8", "B6", "B7", "B8"]
    }
  ]
}
```

| 字段 | 约束 |
| --- | --- |
| `parts[].libId` | 必须是库里真实存在的 `Library:Symbol`；写 `symbol` 会被兼容读取 |
| `parts[].ref` | 位号前缀要与库里的符号类型一致（MCU 用 U、连接器用 J、电阻用 R …） |
| `parts[].value` | 型号或参数值，可读即可 |
| `parts[].pins` | 引脚号 → 网络名；引脚号必须真实存在 |
| `parts[].nc` | 不用的引脚；单端网络会被服务端自动改成 `nc` |
| `board.mounting_holes` | 安装孔孔径 mm（M2=2.2、M2.5=2.7、M3=3.2），Traceforge 在四角各放 1 个 |

`search_parts` 每次最多返回 6 个候选、描述截断 120 字；≤10 脚的小器件直接带引脚表，连接器/大芯片只给引脚数，写 `pins` 前要用 `get_part` 取完整引脚表。重复检索只回一句提示，不重复整页。

## 第二步：服务端回填与校验

1. 按 `libId` 读库，回填 `symbol`、`footprint` 和引脚名。
2. 校验引脚号真实存在、未用引脚进了 `nc`；单端网络改 `nc`。
3. 电源网必须有驱动：用了 `+3V3` 就要有 `Regulator_*`（或模组 3V3 输出真接在该网上）。
4. 需求里的功能块要有对应类别器件（`Display_*` / `Sensor_Audio:*` / `Motor:*` / `Battery_Management:*`），语音模组例外见下文。
5. 跑确定性电气 lint（见[布局与电源检查](/hardware/design-guidelines)），error 进修复轮。
6. 库外料号按类型替换（MOV/保险丝/LED/二极管/阻容感/晶振/按键），MCU/模组/连接器不换，交回模型重选。

## design.yaml 的结构（服务端生成，可手工调试）

```yaml
name: esp32s3-usb-led
fab: jlcpcb
board:
  width: 60
  height: 40
  layers: 2
  thickness: 1.6
  corner_radius: 2.0
  ground_plane: GND
  margin: 3
  mounting_holes: 2.2
power_nets: [+5V, VCC, GND]
net_classes:
  Power:
    nets: [+5V, VCC, +3V3, GND]
    track_width: 0.5
parts:
  - ref: U1
    symbol: RF_Module:ESP32-S3-WROOM-1
    footprint: RF_Module:ESP32-S3-WROOM-1U
    value: ESP32-S3-WROOM-1U-N16R2
    pins: {1: GND, 2: +3V3, 3: EN, 4: IO4, 27: IO0}
    nc: ["5", "6", "7"]
```

| 字段 | 约束 |
| --- | --- |
| `board.width` / `height` | 板框毫米数，按器件数选择，见下表 |
| `board.layers` | 固定 2 |
| `board.mounting_holes` | 安装孔孔径 mm，不是数量 |
| `power_nets` | `+5V` 在保险丝前、`VCC` 在保险丝后；没有 `VCC` 时为 `[+5V, GND]`；`+3V3` 不放进 `power_nets` |
| `net_classes` | 网络类与线宽，例如 Power 0.5mm、Data 0.25mm |
| `parts[].pins` / `nc` | 必须覆盖全部引脚，不能遗漏 |

### 板框按器件数选择

| 器件数 | 板框 |
| --- | --- |
| ≤20 | 60×40mm |
| 21–27 | 80×60mm |
| 28–35 | 100×80mm |
| ≥36 | 130×110mm |

自动修复遇到布线类 DRC（且 ERC 已清零、上一轮确有改善）时，会在这个基础上把板框**逐档放大**（60×40 → 80×60 → 100×80 → 110×90 → 130×110 → 150×120）再重编译；一次生成最多放大 2 次，≥36 器件的板子直接从 130×110 起。单板最多 **48** 个器件；`design.yaml` 最大 200KB。

## 器件从哪里来

| 来源 | 说明 | 怎么进库 |
| --- | --- | --- |
| 本机 KiCad 官方库 | 默认检索范围，`search_parts` / `get_part` 直接读 | 服务端安装 KiCad 库即可 |
| 自建库 `data/kicad-curated/` | 平台自己整理和转换的符号/封装，含 7 个语音模组 | 放入 `*.kicad_sym` + `.pretty/`，后台「从 KiCad 库导入 → 刷新库」 |
| 后台器件目录 | 启用器件的描述与「内部已集成」会附加到检索结果；写死目录模式下按需求预筛进提示词 | 管理后台 → 硬件与 EDA → 器件目录 |
| 华秋公共库 | 本机库搜不到时联网检索，按需下载入库 | 模型调 `import_part`；每次生成默认配额 3 个 |
| LCSC 料号 | 知道 `C` 号时直接转换 | 模型调 `fetch_lcsc_part`（每次最多 2 个）或后台「按料号拉取」 |

## 后台器件目录

「硬件与 EDA → 器件目录」是候选器件库，启用后按两种模式参与生成：

- **默认（库检索 / 工具循环）**：`search_parts` 与 `get_part` 按 `libId` 匹配启用条目，给结果附加 `catalogDescription`、`integration` 和 `duplicateWarning`；器件本身仍需在库里有符号与封装（官方库或 `data/kicad-curated`）。
- **写死目录模式（`KICAD_SPEC_MODE=catalog`，或库不可用回退时）**：启用器件按需求预筛后写进提示词的「后台补充器件」组——默认最多 12 件、约 2600 字符；一个都不命中时按优先级兜底 4 件，避免模型没有可选器件。

| 字段 | 作用 |
| --- | --- |
| 名称 / `libId` / footprint / 分类 | 分类为 mcu / usb / power / sensor / connector / passive / other |
| 引脚行 | 引脚号、名称、类型（`no_connect` 会在 `get_part` 里标出，写进 `pins` 会报错） |
| 描述 | 会以 `catalogDescription` 返回给模型 |
| **内部已集成** | 会以 `integration` 返回，并触发「避免重复设计」的收敛规则；最多 1000 字 |
| 优先级 / 排序 | 需求一个都不命中时，按优先级兜底 4 件，避免模型没有可选器件 |
| 试跑状态 | 单器件编译 + DRC 的结论（通过/失败与原因），未通过不能启用 |

### 内部已集成与语音模组收敛

自建器件（尤其是语音模组）如果内部已经带麦克风、音频 Codec 或功放，必须在「内部已集成」里写清楚，例如：

> 内置麦克风、音频 Codec 与 1W 功放；咪头/喇叭直接接模组 MIC±/SPK±，不要再放 MEMS 麦克风或功放芯片。

生成时（需求点名了模组，显式「目标芯片/模组」行优先，其次正文型号）：

- 规划与选型提示词追加「目标模组参考信息 · 避免重复设计」，覆盖「需求提到麦克风→放 I2S MEMS」的默认规则；
- 功能块收敛：内部已集成的麦克风/音频/功放块不再检索；只有偏置/放大的模组（CI-03T、SU-03T 等）改写为「2 脚驻极体 ECM 直连 MIC±」；需求写「咪头/喇叭走 2P 端子」时改写为 `Connector_Generic:Conn_01x02`；
- 确定性兜底：最终器件里出现 `Sensor_Audio:*`（MEMS 麦）或 `Amplifier_Audio:*`（独立功放）会被服务端直接删除并写日志；
- 模组自身的电气知识来自内置模组资料（`src/hardware/moduleProfiles.ts`），差异见下表。

| 模组 | 3V3 脚语义 | 对外串口（除注明外 3.3V 电平） | 音频接法 |
| --- | --- | --- | --- |
| CI-03T | 3 脚**输出** | UART0 烧录；UART1 通信 | ECM 偏置经 2.2k 接 B1/B2，信号 M1±/M2±；SPK± BTL |
| CI-73T | **无 3V3 输出**（3 脚是 PB7） | UART0 烧录；UART1 通信 | ECM → M1±；SPK± BTL；10/11 是 NC |
| CI-95C | 内部 3 个 LDO，**无 3V3 脚** | TX0=3 / RX0=4，**5V 电平** | 咪头/喇叭插模组母座，载板不放 |
| SU-03T | 3 脚**输出**（≤150mA） | B0/B1 调试、B6/B7 串口烧录 | ECM → MIC±；SPK± BTL |
| SU-23T | 1 脚**输入** 2.2–3.6V | UART0 或 UART1 | ECM → M±；0.31W 功放 |
| SU-63T | 3 脚**输出**（≤150mA） | UART1 烧录/通信 | ECM → M±；SPK± BTL；底部 7.5mm 天线区 |
| JL-17T1 | 35 脚**输出**（≤200mA） | UART0；USB 烧录 | ECM → M1±/M2±；SPK± BTL；31/32/33 放 nc |

各模组的电气参数、完整引脚表和设计约束见[机芯智能语音模组](/aimachip)。

## 扩展器件目录

服务端的 KiCad 库和后台器件目录都可能缺料，扩展有三条路：

1. **从 KiCad 库导入**（推荐）：器件目录 → 从 KiCad 库导入 → 关键词搜索 → 勾选 → 导入（首次搜索扫全库约 6 秒，之后走缓存）。
2. **按料号拉取**：填 `C2040, C20197`，服务端用 `easyeda2kicad` 转换后导入（需要服务端安装该工具且能联网）。
3. **手工新增 / 粘贴快照**：适合符号没有默认封装的器件（如 USB-C）或服务端没装 KiCad 库的情况。

三种方式导入的都是**候选（不启用）**，必须先「试跑」通过才能启用——试跑用该器件编一块 120×100 最小板并跑 DRC，口径见[DRC 与制造验证](/hardware/verification)。改过引脚或封装会重置试跑状态。

## 硬性限制

- 单板最多 48 个器件；`design.yaml` 最大 200KB；需求文本最大 20,000 字符。
- 只能用库里真实存在的 `libId`，不能写自定义封装或未收录型号。
- 每个器件必须列出 `pins` 或 `nc`，不能遗漏任何引脚。
- 生成结果仍需 ERC/DRC；通过与否见[DRC 与制造验证](/hardware/verification)。

## 相关页面

- [设计流程与边界](/hardware/overview)
- [布局与电源检查](/hardware/design-guidelines)
- [DRC 与制造验证](/hardware/verification)
- [机芯智能语音模组](/aimachip)
