---
title: "ESP32 源码与示例索引"
description: "按任务选择 IDF、IoT Solution 和 BOX 参考工程，并明确器件、接线、依赖和移植前提。"
type: knowledge
module: esp32
chip: esp32-family
framework: mixed
sdkVersion: mixed
kind: example-index
provenance: curated
sources: [esp-idf, esp-iot-solution, esp-box, board-info]
reviewStatus: source-checked
---

# ESP32 源码与示例索引

本页为自行整理的源码阅读路线，不是已验证可直接烧录到当前板的工程集合。所有路径均相对 `code-examples-esp32/` 根；固定原文链接分别采用：

- ESP-IDF `735507283d5b2f9fb363a1901172dbd9e847945d`，tag v5.5.4。
- IoT Solution `f9b13846558db1e793f548ebce741eae76b53665`。
- ESP-BOX `aae1b7a6d193d968cf53e42f291a60c4ca1c622c`。

## 基础驱动：优先阅读最小工程

| 工程与固定原文 | 本地路径 | 重点读什么 | 实际前提 |
| --- | --- | --- | --- |
| [blink][blink] | `esp-idf/examples/get-started/blink/` | Kconfig、S3 默认配置、LED strip 清单、初始化和周期任务 | 普通 GPIO LED 与 WS2812 模式不同，先识别器件与 GPIO |
| [generic_gpio][gpio] | `esp-idf/examples/peripherals/gpio/generic_gpio/` | GPIO 配置、ISR、队列与任务 | README 要求输出与输入跳线连接，先审查 GPIO 可用性 |
| [uart_events][uart] | `esp-idf/examples/peripherals/uart/uart_events/` | UART 队列、回显、FIFO/缓冲区溢出处理 | 源码采用 UART0，保留原有引脚映射；先检查控制台和接线 |
| [i2c_basic][i2c] | `esp-idf/examples/peripherals/i2c/i2c_basic/` | 创建 bus/device、寄存器读写、释放 | 代码围绕 MPU9250；地址、寄存器和引脚只属于该示例 |

当前第三方板 WS2812 数据 GPIO48 来自未跟踪的本地 `board-info/ESP32-S3_3rd-party_Board_Doc.md`，没有固定官方链接。blink 的 S3 默认 GPIO38 应按当前板接入记录覆盖；官方 DevKitC v1.0/v1.1 的差异见[板卡页](/esp32/boards/third-party-esp32-s3)，不能据此识别第三方板型号。

I2C basic 的超时写法需特别检查：新 API `xfer_timeout_ms` 为毫秒，源码却除以 tick 周期。生成代码以头文件为准，详见[开发流程](/esp32/guides/development-workflow)。示例对内部上拉的使用不能替代实际总线的上拉设计。

## 组件封装：先确定实际版本

| 入口与固定原文 | 本地路径 | 阅读目标与限制 |
| --- | --- | --- |
| [button][button] | `esp-iot-solution/components/button/` | GPIO/ADC/矩阵按键接口；本地组件 4.2.1，优先核对 `button_gpio.h` 与 `iot_button.h` |
| [button_power_save][power] | `esp-iot-solution/examples/get-started/button_power_save/` | `iot_button_new_gpio_device()`、事件注册、light sleep 配置；默认 GPIO 和有效电平不是当前板事实 |
| [i2c_bus][bus] | `esp-iot-solution/components/i2c_bus/` | 本地组件 1.5.2，观察多设备管理与软件总线；IDF >=5.3 默认新驱动，仍受兼容 Kconfig 控制 |

先区分组件源码版本、注册表解析版本和应用使用版本，再对照接口。不能凭旧 README 中的 `button_create()` 生成当前 GPIO 按键代码。声明及条件详见[IoT 地图](/esp32/official/esp-iot-solution)。

## BOX：用于理解产品集成

| 入口与固定原文 | 本地路径 | 阅读目标与限制 |
| --- | --- | --- |
| [BSP][bsp] | `esp-box/components/bsp/` | 板型选择、板级接口与托管 BSP 依赖，不能直接映射到第三方板 |
| [factory_demo][factory] | `esp-box/examples/factory_demo/` | 显示、ESP-SR、RainMaker、存储与设置集成；清单声明 IDF >=5.1 |
| [chatgpt_demo][chat] | `esp-box/examples/chatgpt_demo/` | 语音与应用流程；还有独立 `factory_nvs` 工程，README 的历史 IDF 条件需单独检查 |
| [lv_demos][lv] | `esp-box/examples/lv_demos/` | LVGL widgets、benchmark、stress 等；README 明确不支持 BOX-Lite |

BOX 示例的 IDF、button、led_strip 和 ESP-SR 要求并不统一。挑选前阅读[BOX 地图](/esp32/official/esp-box)与[版本基线](/esp32/versions)，不要将多个工程的组件清单合并后宣称兼容。

## 如何把阅读转化为可复现工程

先读 README 的支持目标与硬件条件，再看 `CMakeLists.txt`、`idf_component.yml`、Kconfig 和默认配置，最后追踪入口函数与错误路径。在独立工作区中保留整个相关工程结构，只修改有证据支持的板级设置。

验收时分别记录“静态核验完成”“实际构建结果”“实际硬件观察”。本轮只完成第一项，没有下载依赖、构建或硬件测试；不存在当前板已验证通过的示例清单。后续新增运行记录应指向具体工程提交和配置，而非笼统标记整目录可用。

## 来源与可验证边界

已核对上列固定提交中的示例 README、主程序、组件清单、头文件或 CMake 条件；基础 API 的固定原文另见[IDF 地图](/esp32/official/esp-idf)。本页保留官方目录入口，后续可按工程逐项导入中文说明，并保留原文、许可和整理标识。

[blink]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/examples/get-started/blink
[gpio]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/examples/peripherals/gpio/generic_gpio
[uart]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/examples/peripherals/uart/uart_events
[i2c]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/examples/peripherals/i2c/i2c_basic
[button]: https://github.com/espressif/esp-iot-solution/tree/f9b13846558db1e793f548ebce741eae76b53665/components/button
[power]: https://github.com/espressif/esp-iot-solution/tree/f9b13846558db1e793f548ebce741eae76b53665/examples/get-started/button_power_save
[bus]: https://github.com/espressif/esp-iot-solution/tree/f9b13846558db1e793f548ebce741eae76b53665/components/i2c_bus
[bsp]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/components/bsp
[factory]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/factory_demo
[chat]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/chatgpt_demo
[lv]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/lv_demos
