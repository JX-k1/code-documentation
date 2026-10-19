---
title: "ESP32 中文知识库"
description: "以固定源码快照为依据的 ESP32 开发入口、资料地图与第三方 ESP32-S3 板接入边界。"
type: knowledge
module: esp32
chip: esp32-family
framework: mixed
sdkVersion: mixed
kind: overview
provenance: curated
sources: [esp-idf, esp-iot-solution, esp-box, board-info]
reviewStatus: source-checked
---

# ESP32 中文知识库

这里是自行整理的中文导航与开发笔记。首批覆盖 ESP-IDF 基础开发、IoT 组件、ESP-BOX 资料检索，以及当前第三方 ESP32-S3 板的已知接入信息。官方资料保留在原仓库；本轮提供固定版本的文档地图、源码和示例入口，不是官方文档全文镜像。

## 从任务进入

| 任务 | 先读 | 读完应能确定 |
| --- | --- | --- |
| 判断参考版本与验证范围 | [版本基线](/esp32/versions) | 提交、版本、未验证事项 |
| 创建或审查 IDF 工程 | [开发流程](/esp32/guides/development-workflow) | 环境、目标、配置和验收记录 |
| 查询 GPIO、UART、I2C | [ESP-IDF 地图](/esp32/official/esp-idf) | API 头文件与对应示例 |
| 使用按键或 I2C 总线封装 | [IoT Solution 地图](/esp32/official/esp-iot-solution) | 当前组件接口及版本分支 |
| 研究显示、语音与产品 BSP | [ESP-BOX 地图](/esp32/official/esp-box) | 板型支持、工程依赖与限制 |
| 接入当前板卡 | [第三方 ESP32-S3](/esp32/boards/third-party-esp32-s3) | GPIO48 记录的来源与待确认硬件 |
| 选择最小可参考工程 | [示例索引](/esp32/examples) | 学习目标和外设前提 |
| 统一新增代码风格 | [编码规范](/esp32/guides/coding-style) | 格式、错误处理与审查要求 |
| 定位常见不一致 | [排错入口](/esp32/troubleshooting) | 下一项可验证的检查 |

## 阅读约定

本库所有本地源码路径均以 `code-examples-esp32/` 根目录为基准，例如 `esp-idf/examples/get-started/blink/`。路径用代码文本表示；旁边的 GitHub 链接固定到对应上游提交。不要把源码路径当成知识库网页路由。

资料分为三种证据：官方头文件和文档说明 API、芯片能力；官方示例说明特定配置下的用法；本地板卡记录说明当前接入假设。示例中的 GPIO、器件、串口和 BSP 不能直接升级为当前板卡事实。GPIO38/48 的差异见[板卡页](/esp32/boards/third-party-esp32-s3)。

`reviewStatus: source-checked` 表示已静态核对来源；`sdkVersion` 表示本文适用基线，不代表编译成功。BOX、IoT 概览和跨仓内容使用 `mixed`，避免暗示全部兼容 IDF v5.5.4。本轮未进行固件构建、烧录、硬件测试或工具链版本核验。

## 来源与导入边界

- 顶层参考快照：`168b84e895197ddb82f80aeff8ce3dd8512df623`，[仓库树][root]；它固定三个子仓的提交。
- ESP-IDF：`735507283d5b2f9fb363a1901172dbd9e847945d`，精确 tag `v5.5.4`，[官方原文][idf]。
- ESP IoT Solution：`f9b13846558db1e793f548ebce741eae76b53665`，[官方原文][iot]。
- ESP-BOX：`aae1b7a6d193d968cf53e42f291a60c4ca1c622c`，[官方原文][box]。
- `board-info/ESP32-S3_3rd-party_Board_Doc.md` 是未跟踪的本地记录，没有官方来源或已提交的固定链接；其原意与不足已整理到[板卡页](/esp32/boards/third-party-esp32-s3)。

后续导入官方章节时，应保留原路径、固定提交、许可证和翻译/整理标识，并区分原文与本地补充。本轮不复制整个官方文档树。参考工作区存在行尾差异，具体状态见[版本基线](/esp32/versions)。

[root]: https://github.com/JX-t11/code-examples-esp32/tree/168b84e895197ddb82f80aeff8ce3dd8512df623
[idf]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d
[iot]: https://github.com/espressif/esp-iot-solution/tree/f9b13846558db1e793f548ebce741eae76b53665
[box]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c
