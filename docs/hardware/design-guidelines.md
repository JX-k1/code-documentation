---
title: "布局与电源检查"
description: "生成前和评审时的检查清单：确定性电气 lint 规则、电源树与去耦、接口与电平、语音模组专用检查、板框与安装孔。"
type: knowledge
module: hardware
chip: mixed
framework: kicad
sdkVersion: n/a
kind: guide
provenance: curated
sources: [cloud-agent-kicad-lint, cloud-agent-readme, cloud-agent-kicad-spec]
reviewStatus: source-checked
---

本页是生成前和评审时的检查清单。很多项目不靠模型自觉——服务端在生成阶段会跑一组**确定性电气检查**（`kicadElecLint`），error 会带清单进修复轮，warning 只记日志。

## 确定性电气 lint

| 规则 | 级别 | 说明 |
| --- | --- | --- |
| `REGULATOR_MISSING` | error | 用了 `+3V3` 却没有 `Regulator_*`（模组自带 3V3 输出且该脚真的接在 `+3V3` 上时不算）→ 服务端会自动补一颗 `AP2112K-3.3` |
| `POWER_OUT_CONFLICT` | error | 模组自带 3V3 输出，又补了一颗 LDO 并到 `+3V3`（两个电源输出互相倒灌） |
| `FUSE_BYPASSED` | error | 保险丝被电感/磁珠并联旁路（π 型滤波必须串联） |
| `KEY_ON_SERIAL` | error | 按键直接或经限流电阻接到串口 TX/RX（模组没有 GPIO 时常见） |
| `ISOLATION_BRIDGED` | error | 隔离区被网络桥接，隔离失去意义 |
| `STRAPPING_PIN` | error | ESP32 的 36/37（UART0）、15/16/26（strapping）被接出去 |
| `CHARGE_CURRENT_TOO_HIGH` | error | 充电电流换算超过 1A |
| `PIN_NET_MISMATCH` | error | 电源脚接到了信号网等无法自动纠正的错配 |
| `I2C_NO_PULLUP` | warning | SCL/SDA 没有上拉到 `+3V3` |
| `CHARGE_PROG_MISSING` | warning | 充电 IC 的 PROG 脚没有设定电阻 |
| `CHARGE_CURRENT_TOO_LOW` | warning | 充电电流过小，充满时间过长 |
| `NO_DECOUPLING` | warning | `+5V` / `VCC` / `+3V3` 上没有去耦电容 |
| `SERVO_POWER_NET` | warning | 舵机电源脚接到的网络没有稳压器或电源来源 |
| `SERVO_NO_BULK_CAP` | warning | 舵机供电网络没有 ≥100µF 储能电容 |
| `NO_BATTERY_CONNECTOR` | warning | 有充电 IC 但没有电池座 |
| `LDO_DROPOUT` | warning | 锂电经肖特基再进 LDO，低电量时压差不够 |
| `GROUND_ON_PE` | warning | 保护地与电路地直接短接 |

lint 之后还有确定性纠正：GND/VSS 脚强制接 `GND`；被挤掉的悬空信号网（`MIC_BCLK` / `MIC_WS` / `MIC_SD`）按「引脚名 ↔ 网络名」接回对应功能脚（BCLK↔SCK、WS↔LRCLK、SD↔DATA）。

## 电源树

```text
输入（USB-C 5V / 外部 5V / 3.7V 锂电）
  → 保护（保险丝 → TVS）
  → 稳压（AP2112K-3.3 等，按需）
  → +3V3 电源轨
  → 各器件去耦
  → 去耦：每颗芯片 100nF，电源入口 10µF 以上 bulk
```

检查项：

- 输入电压、极性和最大电流是否明确；`+5V`（保险丝前）与 `VCC`（保险丝后）不要混用。
- 稳压器的压差、发热和最大输出是否满足峰值电流；锂电经肖特基进 LDO 时要看低电量压差。
- 5V 与 3.3V 器件共地；需要电平转换的地方不要直连。
- 电机/舵机/灯带等大电流负载单独供电并共地；舵机轨要有 ≥100µF 储能。
- 电池产品要确认有充电 IC 时也有电池座，并核算充电电流（≤1A）。

## 接口检查

| 接口 | 检查 |
| --- | --- |
| USB-C | 仅供电时 D+/D-/SBU 全部 `nc`；需要数据时 A6/B6→USB_DP、A7/B7→USB_DM，并接到主控 |
| I2C | SDA/SCL 上拉到 **3.3V**；地址不冲突；总线电容不要过大 |
| SPI | CS 每器件独立；时钟/数据方向正确；长线降速 |
| UART | TX/RX 交叉；电平匹配；调试口与烧录口留测试点 |
| PWM | 舵机/电机供电与信号共地；续流/滤波 |
| WS2812 | 3.3V 数据经 74AHCT1G125 转 5V；串联 330Ω；灯带电源入口加大电容 |

## 语音模组专用检查

7 个机芯智能语音模组内部已含 Codec、麦克风偏置和功放，检查重点与通用板不同：

| 项 | 检查 |
| --- | --- |
| 3V3 方向 | SU-23T 的 1 脚是**电源输入**；CI-03T/SU-03T/SU-63T/JL-17T1 的 3V3 是**输出**；CI-73T/CI-95C 没有 3V3 脚。给 3V3 外灌或当输出去带载会烧模组 |
| 供电电压 | SU-23T 只吃 2.2–3.6V；SU-63T/JL-17T1 适合 3.7V 锂电；其余可直接 5V |
| 音频器件去重 | 不要再放 MEMS 麦（`Sensor_Audio:*`）或独立功放（`Amplifier_Audio:*`）；CI-95C 的咪头/喇叭插在模组母座上，载板只走电源与串口 |
| 喇叭回路 | BTL 差分，任一极不得接地；大电流回路不要穿过 MIC 走线 |
| 串口电平 | CI-95C 的 UART0 是 **5V 电平**；其余是 3.3V，接 5V 主控要转换 |
| 烧录脚 | 与通信串口分开的型号（CI-03T/CI-73T 用 UART0 烧录、SU-03T 用 B0/B1 或 B6/B7）要预留测试点 |
| 特殊脚 | CI-03T/CI-73T 的 PA4 是 PG_EN（上电高电平进编程）；JL-17T1 的 31/32/33 必须悬空 |
| 天线净空 | SU-63T 底部 7.5mm 天线区、JL-17T1 天线区周边 3mm 内禁布金属与走线 |

细节见[供电与音频链路](/aimachip/guides/power-and-audio)与[串口、电平与烧录](/aimachip/guides/uart-and-flashing)。

## 布局

- 连接器放板边，方向与外壳一致；安装孔挖在四角，避开走线和器件。
- 天线区域做 keepout，远离金属、电池和大电流走线；带 PCB 天线的模组（如 ESP32-S3-WROOM-1）板框至少 80×60mm。
- 晶振靠近芯片，下面不走线；高速线短而直。
- 发热器件（LDO、DCDC、电机驱动）留铜箔/散热空间。
- 2 层板优先保证地平面连续；不要用细线割裂地。
- 自动布线会按网络类线宽走线；关键电源和地仍要人工复核。

## 板框与安装孔

- 板框按器件数选：≤20 用 60×40、21–27 用 80×60、28–35 用 100×80、≥36 用 130×110（mm）。
- 安装孔是板级特征：`board.mounting_holes: 2.2`（M2；M2.5=2.7、M3=3.2，单位是孔径 mm），Traceforge 在四角各放 1 个。
- 不要把 `MountingHole`、`MH1..MH4` 或 `Conn_01x01` 当器件写进 `parts`，服务端会合并掉并写日志。

## 常见错误

- 把 5V 直接接到 3.3V 器件/上拉。
- I2C 上拉接到 5V，导致 3.3V 器件过压。
- 舵机/电机与 MCU 共用细线，启动瞬间复位。
- 只有 100nF 没有 bulk 电容，插拔/启动时掉压。
- 天线下面铺地/走线，Wi-Fi 距离变短。
- 为了消 DRC 删除器件或断开网络。
- 语音模组又外挂 MEMS 麦/功放，或把 3V3 输出当输入用。

## 检查清单

- [ ] 电源轨、电流、去耦、bulk 电容完整；`+3V3` 有驱动。
- [ ] 电平匹配和共地正确；串口烧录口与通信口没有互相占用。
- [ ] 连接器方向、安装孔、板框合理。
- [ ] 天线 keepout、晶振、发热器件布局合理。
- [ ] 网络命名合法且无单端网络。
- [ ] 大电流负载单独供电/走线。
- [ ] 器件全部在库内或后台器件目录内，`pins`/`nc` 无遗漏。
- [ ] 语音模组没有重复设计音频链路，3V3 方向正确。

## 相关页面

- [设计流程与边界](/hardware/overview)
- [design.yaml 与器件目录](/hardware/design-spec)
- [DRC 与制造验证](/hardware/verification)
- [机芯智能语音模组](/aimachip)
