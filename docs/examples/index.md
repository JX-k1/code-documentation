---
title: "示例产品"
description: "5 个 ESP32 产品方案：1 个可由当前内置器件目录覆盖，4 个作为产品定义/BOM/验收参考，需先扩展目录。"
type: knowledge
module: examples
chip: esp32-family
framework: n/a
sdkVersion: n/a
kind: example-index
provenance: curated
sources: [cloud-agent-readme, cloud-agent-kicad-spec, hardware-product-weather-clock-doc, legacy-hardware-example-notes]
reviewStatus: needs-review
---

这些页面是**产品方案示例**，用于说明“需求 → 方案 → BOM/引脚 → 固件 → 验收”的完整思路，不是已量产或已硬件实测的产品。

## 示例列表

| 示例 | 核心器件 | 与当前平台的关系 |
| --- | --- | --- |
| [ESP32-S3 WS2812B 灯带控制器](/examples/esp32-ws2812-controller) | ESP32-S3 + 74AHCT1G125 + USB-C | **内置目录可覆盖**：可尝试直接生成 |
| [桌面温湿度天气钟](/examples/esp32-weather-clock) | ESP32 + DHT22 + SSD1306 | 需扩展目录：DHT22、SSD1306 不在内置目录 |
| [环境监测节点](/examples/esp32-env-sensor) | ESP32 + BME280 | 需扩展目录：BME280 不在内置目录 |
| [OLED 显示节点](/examples/esp32-display-node) | ESP32 + SSD1306 | 需扩展目录：SSD1306 不在内置目录 |
| [SG90 舵机控制板](/examples/esp32-servo-controller) | ESP32 + SG90 | 需扩展目录：SG90 与大电解电容不在内置目录 |

## 当前生成能力

平台的 KiCad 生成链只覆盖 2 层板、KiCad 库与后台器件目录里真实存在的器件，单板最多 48 个器件；目录里收录了 ESP32-S3-WROOM-1/1U、USB-C、AP2112K-3.3、74AHCT1G125、通用无源器件，以及 7 个机芯智能语音模组。完整说明见 [design.yaml 与器件目录](/hardware/design-spec)。

目录之外的产品方案仍然有价值：它们定义了需求、BOM、引脚和验收标准。要真正生成，需要先扩展 `src/hardware/kicadSpec.ts` 的器件目录和 `test-report/poc/kicad/generate.py` 的生成能力，再用实际工程验证。

## 怎么用这些示例

1. 选一个最接近的产品，读“产品定义/方案/BOM/引脚/验收”。
2. 对照 [design.yaml 与器件目录](/hardware/design-spec) 判断器件是否在平台能力内。
3. 在[硬件工作台](/platform/hardware-workflow)生成，按 ERC/DRC 修复，保存版本。
4. 用页面里的验收表做静态/ERC/DRC/实物验证，记录证据等级。

## 统一说明

- 所有示例默认 2 层板、5V 输入 → 3.3V LDO；具体板框和器件以各页为准。
- BOM 为方案级，封装/料号需按实际物料核对；不要直接下单。
- 固件行为是建议，不是已交付代码；需要按目标芯片/框架实现。
- 未经编译、烧录、硬件实测的项，页面会明确标注；不要把“ERC/DRC 通过”当成“实物通过”。

## 相关页面

- [硬件设计](/hardware)
- [design.yaml 与器件目录](/hardware/design-spec)
- [DRC 与制造验证](/hardware/verification)
