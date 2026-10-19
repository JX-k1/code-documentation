---
title: "ESP-IDF 官方资料地图"
description: "以 v5.5.4 固定提交组织入门、GPIO、UART、I2C、编码规范和示例的查阅入口。"
type: knowledge
module: esp32
chip: esp32-family
framework: esp-idf
sdkVersion: v5.5.4
kind: source-map
provenance: curated
sources: [esp-idf]
reviewStatus: source-checked
---

# ESP-IDF 官方资料地图

本页是自行整理的官方资料索引。核验基线为 ESP-IDF `v5.5.4`，完整提交 `735507283d5b2f9fb363a1901172dbd9e847945d`。下列本地路径均相对 `code-examples-esp32/` 根；原文链接固定到此提交。

## 先文档，再头文件和示例

官方文档源码含 RST、目标变量及条件分支。直接阅读源码时需留意 `IDF_TARGET`、`SOC_*` 条件；某项能力出现在同一文件中，不表示所有 ESP32 芯片都支持。ESP32-S3 项目需选择对应目标，不能照搬 ESP32 或其他系列的参数。

| 目的 | 本地路径 | 固定原文 |
| --- | --- | --- |
| 安装、环境与入门 | `esp-idf/docs/zh_CN/get-started/` | [中文入门目录][start] |
| GPIO 文档 | `esp-idf/docs/zh_CN/api-reference/peripherals/gpio.rst` | [中文文档源码][gpio-doc] |
| GPIO 函数声明 | `esp-idf/components/esp_driver_gpio/include/driver/gpio.h` | [gpio.h][gpio-h] |
| UART 文档 | `esp-idf/docs/zh_CN/api-reference/peripherals/uart.rst` | [中文文档源码][uart-doc] |
| UART 函数声明 | `esp-idf/components/esp_driver_uart/include/driver/uart.h` | [uart.h][uart-h] |
| I2C 新驱动文档 | `esp-idf/docs/zh_CN/api-reference/peripherals/i2c.rst` | [中文文档源码][i2c-doc] |
| I2C master 声明 | `esp-idf/components/esp_driver_i2c/include/driver/i2c_master.h` | [i2c_master.h][i2c-h] |
| 项目构建说明 | `esp-idf/docs/en/api-guides/build-system.rst` | [构建系统][build] |
| 官方风格规范 | `esp-idf/docs/en/contribute/style-guide.rst` | [Style Guide][style] |

## 示例对应关系

- `esp-idf/examples/get-started/blink/`：[blink][blink]。查看 Kconfig、`sdkconfig.defaults.esp32s3` 和 `main/idf_component.yml`；S3 默认采用 LED strip，GPIO 值与板型版本相关。
- `esp-idf/examples/peripherals/gpio/generic_gpio/`：[GPIO 示例][gpio-ex]。学习 ISR 将事件投递到队列、任务读取事件。README 要求两组输入输出跳线连接，默认 GPIO 不是当前板接线表。
- `esp-idf/examples/peripherals/uart/uart_events/`：[UART 示例][uart-ex]。学习 UART 事件队列和溢出处理；源码使用 UART0 且保持既有引脚映射，应先检查其与控制台的关系。
- `esp-idf/examples/peripherals/i2c/i2c_basic/`：[I2C 示例][i2c-ex]。学习创建总线、添加设备、寄存器读写与资源释放；传感器和地址属于该示例前提。

## 新旧接口的核验重点

新 I2C master API 的 `xfer_timeout_ms` 使用毫秒，`-1` 表示一直等待。此固定提交的 basic 示例仍将 `I2C_MASTER_TIMEOUT_MS` 除以 `portTICK_PERIOD_MS`；生成新代码时应按头文件直接传毫秒值，详见[开发流程](/esp32/guides/development-workflow)。

旧 I2C `i2c_master_cmd_begin()` 的最后参数是 tick，声明位于 `esp-idf/components/driver/i2c/include/driver/i2c.h`（[固定原文][legacy-i2c]）。UART `uart_read_bytes()` 同样接收 tick。判断单位必须查看所用函数的声明，不能只看函数名中的 timeout 或复制邻近示例。

I2C 是否需要外部上拉应按 API 文档、总线电容、频率和实物确定。示例启用内部上拉不足以证明任意布线都可靠；[英文文档][i2c-en]说明了上拉选择因素。

## 来源与可验证边界

以上入口已对照固定提交中的文档、头文件和示例静态核验；没有构建或硬件运行结果。芯片级 S3 引脚限制见 `esp-idf/docs/en/api-reference/peripherals/gpio/esp32s3.inc`（[原文][s3-gpio]），板级判断另见[第三方板卡](/esp32/boards/third-party-esp32-s3)。后续全文导入应保留上游章节路径、提交和许可证；本页中文摘要不替代完整 API 契约。

[start]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/docs/zh_CN/get-started
[gpio-doc]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/zh_CN/api-reference/peripherals/gpio.rst
[gpio-h]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/components/esp_driver_gpio/include/driver/gpio.h
[uart-doc]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/zh_CN/api-reference/peripherals/uart.rst
[uart-h]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/components/esp_driver_uart/include/driver/uart.h
[i2c-doc]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/zh_CN/api-reference/peripherals/i2c.rst
[i2c-h]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/components/esp_driver_i2c/include/driver/i2c_master.h
[build]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/en/api-guides/build-system.rst
[style]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/en/contribute/style-guide.rst
[blink]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/examples/get-started/blink
[gpio-ex]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/examples/peripherals/gpio/generic_gpio
[uart-ex]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/examples/peripherals/uart/uart_events
[i2c-ex]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/examples/peripherals/i2c/i2c_basic
[legacy-i2c]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/components/driver/i2c/include/driver/i2c.h
[i2c-en]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/en/api-reference/peripherals/i2c.rst
[s3-gpio]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/en/api-reference/peripherals/gpio/esp32s3.inc
