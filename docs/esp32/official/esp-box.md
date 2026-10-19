---
title: "ESP-BOX 官方资料地图"
description: "按 BSP、显示和语音工程梳理 ESP-BOX 固定源码入口及各示例的依赖和板型差异。"
type: knowledge
module: esp32
chip: esp32-s3
framework: mixed
sdkVersion: mixed
kind: source-map
provenance: curated
sources: [esp-box, esp-idf, esp-iot-solution]
reviewStatus: source-checked
---

# ESP-BOX 官方资料地图

本页为自行整理的官方产品资料地图，ESP-BOX 固定提交为 `aae1b7a6d193d968cf53e42f291a60c4ca1c622c`。BOX、BOX-Lite、BOX-3 是具体硬件产品；其中的屏幕、音频器件与 GPIO 分配不能视为任意第三方 ESP32-S3 板的配置。本地路径均以 `code-examples-esp32/` 根为基准。

## 文档与源码入口

| 目的 | 本地路径 | 固定原文 |
| --- | --- | --- |
| 查看产品与历史版本说明 | `esp-box/README.md` | [总 README][readme] |
| 理解软件分层 | `esp-box/docs/technical_architecture.md` | [技术架构][arch] |
| 查阅三种板的硬件资料 | `esp-box/docs/hardware_overview/` | [硬件目录][hardware] |
| 查阅 BSP 选择和封装 | `esp-box/components/bsp/` | [组件目录][bsp]、[依赖清单][bsp-deps] |
| 研究出厂应用集成 | `esp-box/examples/factory_demo/` | [工程][factory]、[依赖清单][factory-deps] |
| 研究语音聊天应用 | `esp-box/examples/chatgpt_demo/` | [工程][chat]、[说明][chat-readme] |
| 研究 LVGL 演示 | `esp-box/examples/lv_demos/` | [工程][lv]、[说明][lv-readme] |

## 逐工程判断版本和硬件

总 README 的版本表给出当时 `master` 的 IDF `>=release/v5.1` 及历史提交缩写 `22cfbf30c3`。这只是该提交里的声明，不能证明当前所有工程与本库 IDF v5.5.4 兼容。应检查所选工程 README、`main/idf_component.yml`、BSP 依赖、Kconfig 和依赖解析结果。

| 工程或组件 | 已核验条件 | 移植前需要补齐 |
| --- | --- | --- |
| BSP | `esp_codec_dev 1.1.0`、button `^3.5.0`；产品包为 esp-box `3.0.*`、esp-box-lite `2.0.*`、esp-box-3 `1.1.*` | 在 menuconfig 选择实际 BOX 型号，核对最终选用的托管 BSP |
| factory_demo | IDF `>=5.1`；ESP-SR `1.4.*`、RainMaker `~1.1.0`、led_strip `~2.0.0` | 分区、资源、音频/显示和网络依赖，不能只复制 main |
| chatgpt_demo | README 指向历史 IDF master，并给出 `53ff7d43dbff642d831a937b066ea0735a6aca24` | 独立审查历史版本要求与当前依赖；主工程之外还有 `factory_nvs` 工程 |
| lv_demos | 清单为 IDF `>=5.0`；README 明确 BOX-Lite 为 NO | 确认具体显示板支持和选择的 demo |

chatgpt_demo README 中的 `master` 是历史建议，不应在可复现流程中直接执行更新命令。其指定的 [IDF 历史完整提交][chat-idf]仅作版本证据；本轮没有切换或编译它，也没有核验外部服务当前可用性。凭据配置应在自己的应用环境处理，排错记录不要包含密钥。

## 与其他资料交叉使用

本库 IDF blink 的 `led_strip` 为 `^3.0.0`（[清单][blink-deps]），BOX factory_demo 为 `~2.0.0`；接口和配置需要按实际依赖版本检查。IoT Solution 的 button 清单是 `4.2.1`（[清单][button-deps]），BOX BSP 声明 `^3.5.0`，不能直接把[IoT 地图](/esp32/official/esp-iot-solution)中的当前接口片段用于 BOX 工程。

对第三方板移植时，先确认显示/触摸/音频器件和总线，建立自己的板级适配，再评估应用层复用。当前[第三方板记录](/esp32/boards/third-party-esp32-s3)只有 ESP32-S3 和 WS2812 GPIO48 两项信息，尚不足以选择任何 BOX BSP。

## 来源与可验证边界

本页静态核验了上述 ESP-BOX 固定提交的文档与清单；交叉引用的 IDF 完整提交为 `735507283d5b2f9fb363a1901172dbd9e847945d`（v5.5.4），IoT Solution 为 `f9b13846558db1e793f548ebce741eae76b53665`。未进行组件解析、编译、烧录或硬件测试。后续官方章节导入应保留板型与版本条件；本页中文摘要为自行整理。

[readme]: https://github.com/espressif/esp-box/blob/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/README.md
[arch]: https://github.com/espressif/esp-box/blob/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/docs/technical_architecture.md
[hardware]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/docs/hardware_overview
[bsp]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/components/bsp
[bsp-deps]: https://github.com/espressif/esp-box/blob/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/components/bsp/idf_component.yml
[factory]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/factory_demo
[factory-deps]: https://github.com/espressif/esp-box/blob/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/factory_demo/main/idf_component.yml
[chat]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/chatgpt_demo
[chat-readme]: https://github.com/espressif/esp-box/blob/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/chatgpt_demo/README.md
[chat-idf]: https://github.com/espressif/esp-idf/tree/53ff7d43dbff642d831a937b066ea0735a6aca24
[lv]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/lv_demos
[lv-readme]: https://github.com/espressif/esp-box/blob/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/lv_demos/README.md
[blink-deps]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/examples/get-started/blink/main/idf_component.yml
[button-deps]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/components/button/idf_component.yml
