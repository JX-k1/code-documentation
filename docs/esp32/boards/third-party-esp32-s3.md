---
title: "第三方 ESP32-S3 板接入记录"
description: "保留本地板卡记录的来源性质，区分 WS2812 GPIO48、官方示例配置与芯片引脚限制。"
type: knowledge
module: esp32
chip: esp32-s3
framework: esp-idf
sdkVersion: v5.5.4
kind: board
provenance: local-note
sources: [board-info, esp-idf]
reviewStatus: source-checked
---

# 第三方 ESP32-S3 板接入记录

本页依据未跟踪的本地文件 `board-info/ESP32-S3_3rd-party_Board_Doc.md` 自行整理，不是官方板卡资料或硬件实测报告。所有本地路径均以 `code-examples-esp32/` 根为基准。IDF 对照基线为 v5.5.4，完整提交 `735507283d5b2f9fb363a1901172dbd9e847945d`；该基线不表示当前板已编译或运行通过。

## 目前只有两项接入记录

| 本地记录原意 | 可以据此采用的工作假设 | 不能据此推导 |
| --- | --- | --- |
| 当前接入一块第三方 ESP32-S3 开发板 | 工程目标先按 ESP32-S3 组织 | 厂商、板号、模组后缀、Flash/PSRAM 容量 |
| WS2812 数据输出使用 GPIO48，而非记录中所称的默认 GPIO38 | 为该板准备 blink 副本时显式设置 GPIO48 | LED 数量、供电规格、RGB 顺序、板卡为 DevKitC v1.0 |

原始记录没有厂商链接、原理图或实测附件。它未包含在顶层提交 `168b84e895197ddb82f80aeff8ce3dd8512df623`（[固定仓库树][root]）中，没有可引用的固定 GitHub 原文链接。这里保留原意并修正其适用范围；不能把该本地文件称为乐鑫官方说明。

## GPIO38 与 GPIO48 随板型而异

`esp-idf/examples/get-started/blink/sdkconfig.defaults.esp32s3`（[固定原文][blink-default]）写明：

- ESP32-S3-DevKitC v1.1：板载 LED 用 GPIO38。
- ESP32-S3-DevKitC v1.0：板载 LED 用 GPIO48。
- 该示例 S3 默认配置为 `CONFIG_BLINK_LED_STRIP=y`、`CONFIG_BLINK_GPIO=38`。

因此不能写成“所有官方 ESP32-S3 板默认 GPIO38”，也不能仅凭 GPIO48 识别当前第三方板型号。

为当前板准备独立 blink 副本时，在 `menuconfig` 选择 LED strip 并设置 GPIO48。相应配置意图如下，需检查最终 `sdkconfig`，不要修改参考源码：

```ini
CONFIG_BLINK_LED_STRIP=y
CONFIG_BLINK_GPIO=48
```

这两项不是完整板卡配置。LED strip 后端、其他互斥选项和依赖仍按该工程 Kconfig 与硬件核查。示例 `main/idf_component.yml` 声明 `led_strip ^3.0.0`（[固定原文][blink-deps]）。首次测试只观察可见变化并记录现象；不预设灯珠数量或颜色顺序。

## 芯片级约束不能代替引脚表

`esp-idf/docs/en/api-reference/peripherals/gpio/esp32s3.inc`（[固定原文][gpio]）说明：

- GPIO0、3、45、46 是启动配置脚，外接电路可能影响启动。
- GPIO26–32 通常用于 Flash/PSRAM，不建议另作他用；Octal Flash/PSRAM 配置还可能占用 GPIO33–37。
- GPIO19/20 默认用于 USB-JTAG，改作普通 GPIO 会失去该功能。

这些是芯片和存储配置层面的约束，不能证明当前板实际接了哪些外设。尤其不能直接接用 generic_gpio 示例的默认 GPIO19，而忽略现有 USB 通道。

## 下一次硬件核验应补齐的证据

| 待确认项 | 合适的证据 | 影响 |
| --- | --- | --- |
| 厂商、型号、硬件修订、模组丝印 | 板卡标识与对应厂商资料 | 选择可靠原理图 |
| Flash/PSRAM 型号、容量与模式 | 模组规格及运行识别结果 | 分区和存储配置 |
| USB、UART 与下载方式 | 原理图与实际端口识别 | 烧录、控制台与调试 |
| 可用 GPIO、按键及有效电平 | 原理图和实测 | I2C/UART/按键接入 |
| WS2812 数量、供电与颜色顺序 | 器件资料、线路及运行观察 | 正确配置 LED 驱动 |
| 屏幕、音频和其他外设 | 器件型号与连线 | 评估 BSP 和应用移植 |

未补齐前，不沿用 BOX 的显示/音频 BSP，也不将 button 示例的默认按键 GPIO 当成板卡事实。下一步流程见[开发流程](/esp32/guides/development-workflow)，无灯、启动或 USB 异常见[排错入口](/esp32/troubleshooting)。

## 来源与可验证边界

已核对本地记录、上述 IDF 默认配置、依赖清单和芯片级 GPIO 说明。没有电气测量、编译、烧录或硬件运行验证。后续新增实测应附具体板号、接线、配置、命令和观察结果，保留原记录与实测结果的区别。

[root]: https://github.com/JX-t11/code-examples-esp32/tree/168b84e895197ddb82f80aeff8ce3dd8512df623
[blink-default]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/examples/get-started/blink/sdkconfig.defaults.esp32s3
[blink-deps]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/examples/get-started/blink/main/idf_component.yml
[gpio]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/en/api-reference/peripherals/gpio/esp32s3.inc
