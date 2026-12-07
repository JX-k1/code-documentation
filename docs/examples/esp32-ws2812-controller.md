---
title: "ESP32-S3 WS2812B 灯带控制器"
description: "可由当前内置 KiCad 目录覆盖的灯带控制板方案：ESP32-S3、USB-C、AP2112K-3.3、74AHCT1G125、串联电阻与 3-pin 灯带接口。"
type: knowledge
module: examples
chip: esp32-s3
framework: kicad
sdkVersion: n/a
kind: guide
provenance: curated
sources: [cloud-agent-kicad-spec, cloud-agent-readme]
reviewStatus: needs-review
---

> 本页是**当前内置器件目录可覆盖**的产品方案，也是平台生成链最接近的示例。仍需实际 ERC/DRC 与人工评审，不代表已打样或已硬件实测。

## 产品定义

| 项 | 规格 |
| --- | --- |
| 主控 | ESP32-S3-WROOM-1U（外部天线，60×40mm）或 WROOM-1（PCB 天线，80×60mm） |
| 负载 | 外部 5V WS2812B 灯带，经 3-pin 连接器接入 |
| 数据 | ESP32 GPIO → 74AHCT1G125 电平转换 → 330Ω 串联 → DIN |
| 供电 | USB-C 5V → 保险丝/TVS → AP2112K-3.3 → 3.3V |
| 板框 | 60×40mm（WROOM-1U）或 80×60mm（WROOM-1），2 层，1.6mm |
| 场景 | 桌面氛围灯、状态灯、灯带控制、教学演示 |

## 系统框图

```text
USB-C 5V
  → F1 保险丝 → VCC → AP2112K-3.3 → +3V3 → ESP32-S3 / 74AHCT1G125
                              └→ 去耦 10uF + 100nF

ESP32 GPIO ── 74AHCT1G125.A
74AHCT1G125.Y ── R 330Ω ── J2 DIN
J2: 外部 5V / GND / DIN（灯带独立供电，必须共地）
```

## BOM（内置目录）

| 位号 | 器件 | symbol / footprint | 说明 |
| --- | --- | --- | --- |
| J1 | USB-C 16P | `Connector:USB_C_Receptacle_USB2.0_16P` / `Connector_USB:USB_C_Receptacle_HRO_TYPE-C-31-M-12` | 仅供电时 D+/D-/SBU 全部 nc |
| F1 | 保险丝 | `Device:Polyfuse` / `Fuse:Fuse_1206_3216Metric` | 5V 输入保护 |
| D1 | TVS | `Device:D_TVS` / `Diode_SMD:D_SMA` | 输入瞬态保护 |
| U2 | 3.3V LDO | `Regulator_Linear:AP2112K-3.3` / `Package_TO_SOT_SMD:SOT-23-5` | 给 ESP32-S3 与电平转换 |
| C1/C2 | 10uF | `Device:C` / `Capacitor_SMD:C_0805_2012Metric` | LDO 输入/输出 bulk |
| C3/C5 | 100nF | `Device:C` / `Capacitor_SMD:C_0402_1005Metric` | 电源高频去耦 |
| U1 | ESP32-S3 模组 | `RF_Module:ESP32-S3-WROOM-1` / `RF_Module:ESP32-S3-WROOM-1U` | 外部天线用 1U |
| U3 | 电平转换 | `74xGxx:74AHCT1G125` / `Package_TO_SOT_SMD:SOT-23-5` | OE 接 GND，3.3V→5V |
| R1 | 330Ω | `Device:R` / `Resistor_SMD:R_0402_1005Metric` | 数据串联 |
| R2/R3 | 10k | `Device:R` / `Resistor_SMD:R_0402_1005Metric` | EN/BOOT 上拉 |
| C4 | 1uF | `Device:C` / `Capacitor_SMD:C_0805_2012Metric` | EN 复位电容 |
| J2 | 3-pin 连接器 | `Connector_Generic:Conn_01x03` / `Connector_PinHeader_2.54mm:PinHeader_1x03_P2.54mm_Vertical` | 外部 5V / GND / DIN |
| TP1/TP2 | 测试点 | `Connector:TestPoint` / `TestPoint:TestPoint_Pad_D1.5mm` | 3V3 / GND |

> 灯带电流按“每颗 LED 最大 60mA × 数量”估算。平台目录不含大电解电容，灯带电源入口的 1000uF 级储能需要放在板外电源注入点，或扩展目录后加到板上。

## 固件要点

1. 用 RMT/led_strip 等驱动输出 WS2812B 时序；确认 GRB 顺序。
2. 限制全局亮度/总电流，避免电源过载。
3. 上电先灭灯，再逐步亮起；异常时关闭输出。
4. 长灯带做分段刷新/帧率限制，避免看门狗/内存问题。
5. 可选：按键/联网/音乐律动。

## 验收

| 项 | 方法 | 通过标准 |
| --- | --- | --- |
| ERC/DRC | kicad-cli 检查 | 无 error；warning 已评审 |
| 电源 | 满载测 5V/3.3V/电流 | 末端压降可接受，LDO 不超载 |
| 电平 | 示波器看 DIN | 高电平 ≥ 0.7×VDD，波形完整 |
| 显示 | 红/绿/蓝/白 | 颜色正确，无闪烁/错位 |
| 长灯带 | 末端灯珠 | 颜色/亮度一致，无数据丢失 |
| 老化 | 连续 1h 满载 | 无过热/复位/丢帧 |

## 与当前平台能力的关系

- 器件全部在库内（官方 KiCad 库 + `data/kicad-curated` + 后台器件目录），可用[硬件工作台](/platform/hardware-workflow)尝试生成；WROOM-1U 用 60×40 起，WROOM-1 用 80×60 起。
- 平台目录没有 WS2812B 灯珠本身，灯带通过 J2 外接；也没有大电解电容，储能放在灯带电源入口。
- 灯带 5V 与板子 3.3V 必须共地；数据经 74AHCT1G125 转 5V，不能由 3.3V 直连。
- 生成后仍需 ERC/DRC 和实物验证，见[DRC 与制造验证](/hardware/verification)。

## 相关页面

- [design.yaml 与器件目录](/hardware/design-spec)
- [布局与电源检查](/hardware/design-guidelines)
- [硬件工作台](/platform/hardware-workflow)
