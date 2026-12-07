---
title: "ESP32 OLED 显示节点（SSD1306）"
description: "OLED 显示节点产品方案：SSD1306 128×64 I2C、GPIO21/22、4.7k 上拉与验收；当前内置目录不含 SSD1306，需扩展后才能生成。"
type: knowledge
module: examples
chip: esp32-family
framework: n/a
sdkVersion: n/a
kind: guide
provenance: curated
sources: [legacy-hardware-example-notes]
reviewStatus: needs-review
---

> 产品方案参考，不是当前平台可直接生成的设计。默认库里没有 SSD1306；要生成需先导入器件（华秋网络库、LCSC 料号或后台器件目录）并试跑通过。教学/打样思路，不是量产认证设计。

## 产品定义

| 项 | 规格 |
| --- | --- |
| 主控 | ESP32-WROOM 系列 |
| 显示 | SSD1306 128×64，4-pin I2C（VCC/GND/SDA/SCL） |
| 接口 | I2C：SDA=GPIO21，SCL=GPIO22，4.7k 上拉到 3.3V |
| 供电 | 5V 输入 → AMS1117-3.3；OLED 3.3V |
| 板框 | 50×40mm，2 层，1.6mm；4×M3 |
| 场景 | 状态显示、传感器读数、菜单/提示 |

## 系统框图

```text
5V 输入
  └─ AMS1117-3.3 ── 3.3V ── ESP32
                         ├─ GPIO21 ── OLED SDA（4.7k 上拉）
                         ├─ GPIO22 ── OLED SCL（4.7k 上拉）
                         └─ 3V3/GND ── OLED VCC/GND（100nF 去耦）
```

## BOM（模板级）

| 位号 | 器件 | 封装 | 数量 | 说明 |
| --- | --- | --- | ---: | --- |
| J1 | 5V 输入 | 2-pin 端子 | 1 | 可改 USB-C/DC |
| U2 | AMS1117-3.3 | SOT-223 | 1 | 注意散热 |
| C1/C2 | 10uF | 0805 | 2 | 输入/输出 bulk |
| C3 | 100nF | 0402 | 1 | 3.3V 去耦 |
| U1 | ESP32 模块 | 8-pin 抽象 | 1 | 3V3/GND/GPIO21/22 |
| J2 | SSD1306 OLED | 4-pin 模块 | 1 | 3.3V |
| R1/R2 | 4.7k | 0402 | 2 | I2C 上拉 |
| C4 | 100nF | 0402 | 1 | OLED 去耦 |
| H1–H4 | M3 安装孔 | 3.2mm | 4 | — |

> 部分 OLED 模块自带上拉/稳压，接线前核对；若模块已带上拉，外部 4.7k 可省略。

## 固件要点

1. I2C 初始化，扫描地址 0x3C/0x3D。
2. 初始化 SSD1306（128×64，I2C）。
3. 显示文本/图标/进度；注意显存刷新频率，避免闪烁。
4. 掉电/重启后重新初始化；I2C 失败时重试并给出可见提示。
5. 可选：多页菜单、按键切换、传感器数据显示。

## 验收

| 项 | 方法 | 通过标准 |
| --- | --- | --- |
| 电源 | 测 3.3V 与电流 | 3.3V ±5%；OLED 不超额定 |
| I2C | 扫描/写测试图案 | 地址正确，显示无花屏 |
| 显示 | 上电/刷新 | 文本清晰，无残影/闪烁 |
| 异常 | 拔掉 OLED/总线短路 | 有错误提示，不烧器件 |
| 老化 | 连续 24h | 无死机/花屏 |

## 限制

- OLED 逻辑电压通常 3.3V，不要用 5V 逻辑直连。
- 模块尺寸/安装孔/排线方向需按实际物料核对。
- 长时间显示静态画面可能烧屏；产品化需做像素偏移/息屏。
- 不是量产认证设计；EMC/安规需另行设计。

## 与当前平台能力的关系

- 默认 KiCad 库里没有 SSD1306 与 AMS1117；当前不能直接生成这块显示板。
- 页面保留需求、BOM、I2C 引脚和验收标准，可用于导入器件后的实现。
- 要生成：先把 OLED 模块与稳压器导入（华秋网络库、LCSC 料号或后台器件目录），在「器件目录」里试跑通过并启用。
- 若改用库内已有的 ESP32-S3 模组，板框按 60×40（WROOM-1U）或 80×60（WROOM-1）起。

## 相关页面

- [design.yaml 与器件目录](/hardware/design-spec)
- [布局与电源检查](/hardware/design-guidelines)
- [ESP32 官方资料地图](/esp32/official/esp-idf)
