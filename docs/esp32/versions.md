---
title: "ESP32 版本基线与核验范围"
description: "记录三个参考仓库的固定提交、工作区状态及 SDK、组件和板卡兼容性边界。"
type: knowledge
module: esp32
chip: esp32-family
framework: mixed
sdkVersion: mixed
kind: standard
provenance: curated
sources: [esp-idf, esp-iot-solution, esp-box, board-info]
reviewStatus: source-checked
---

# ESP32 版本基线与核验范围

本页为自行整理的静态核验记录。复现任何结论时，先区分“参考源码版本”“实际构建环境”“硬件版本”；这三者需要分别取证。所有本地路径以 `code-examples-esp32/` 根为基准。

## 固定快照

| 范围 | 完整提交 | 版本标识与原文 |
| --- | --- | --- |
| 顶层知识库 | `168b84e895197ddb82f80aeff8ce3dd8512df623` | [仓库树][root]，无精确 tag |
| `esp-idf/` | `735507283d5b2f9fb363a1901172dbd9e847945d` | 精确 tag `v5.5.4`，[源码][idf] |
| `esp-iot-solution/` | `f9b13846558db1e793f548ebce741eae76b53665` | 无精确 tag，[源码][iot] |
| `esp-box/` | `aae1b7a6d193d968cf53e42f291a60c4ca1c622c` | 无精确 tag，[源码][box] |

三个子仓 HEAD 与顶层提交中的 gitlink 一致。调查时 IDF 为 detached HEAD，另外两个子仓位于 `master`；这些分支状态不是持久版本标识，引用以完整提交为准。

## 本地快照不是完整构建环境

只读调查记录四个仓库均为 dirty：三个子仓的 tracked 差异在忽略行尾空白后消失，抽样确认 LF→CRLF；顶层另有 README 路径修改和未跟踪的板卡记录。不能把当前文件树描述为干净 checkout，也不能把未跟踪内容归入顶层固定提交。

三个子仓为浅克隆；调查时 ESP-IDF 的 23 个内部子模块未初始化。因此，参考目录适合检索源码，不能据此推断工具链、子模块和托管组件已齐备。本轮保持参考目录原状，没有执行 Git 更新、依赖安装或构建。

在自己的构建工作区可用以下只读检查记录实际环境；命令参数是使用者替换的目录，不是网页路径：

```sh
git -C "$IDF_PATH" rev-parse HEAD
git -C "$IDF_PATH" describe --tags --exact-match
git -C "$IDF_PATH" status --short
git -C "$IDF_PATH" submodule status
idf.py --version
```

`idf.py --version` 只能补充当前工具入口的信息；还应保存工具链版本、目标芯片、`sdkconfig` 和依赖解析结果。不要仅凭参考仓 tag 宣称容器或宿主工具链同版本。

## 兼容性不能跨工程推导

| 资料或组件 | 已核对的声明 | 可验证边界 |
| --- | --- | --- |
| IDF blink | `led_strip ^3.0.0`，[清单][blink-deps] | 版本范围不是最终解析版本 |
| IoT button | 组件 `4.2.1`、IDF `>=4.0`，[清单][button-deps] | 最低版本声明不能替代目标项目编译 |
| IoT i2c_bus | 组件 `1.5.2`，[清单][i2c-deps] | 新旧驱动选择还受 IDF 和 Kconfig 影响 |
| BOX BSP | button `^3.5.0`，多个产品 BSP 依赖，[清单][bsp-deps] | 不等同于本地 button 4.2.1 API |
| BOX factory_demo | IDF `>=5.1`、`led_strip ~2.0.0`，[清单][factory-deps] | 不构成对 IDF v5.5.4 的实测结论 |
| BOX chatgpt_demo | README 指向历史 master 和特定 IDF 提交，[说明][chat] | 应独立审查，不能继承 factory_demo 结论 |

`board-info/ESP32-S3_3rd-party_Board_Doc.md` 没有版本钉子：仅记录第三方 ESP32-S3 与 WS2812 数据脚 GPIO48，没有原理图或实测附件。详见[板卡页](/esp32/boards/third-party-esp32-s3)。

## 元数据与验收用语

- `sdkVersion: v5.5.4`：说明按 IDF v5.5.4 源码组织，不表示已编译。
- `sdkVersion: mixed`：涉及跨仓、历史要求或未核实兼容关系。
- `reviewStatus: source-checked`：核对了源文件、清单或文档。只有实际执行并保存日志后，才能另行报告编译成功或硬件通过。

本轮未验证固件构建、运行、下载端口、Flash/PSRAM 配置及外设连线。新增验证结果时，应写明项目、提交、依赖解析版本、目标、命令与观察结果；不要覆盖原有证据边界。继续阅读[开发流程](/esp32/guides/development-workflow)。

[root]: https://github.com/JX-t11/code-examples-esp32/tree/168b84e895197ddb82f80aeff8ce3dd8512df623
[idf]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d
[iot]: https://github.com/espressif/esp-iot-solution/tree/f9b13846558db1e793f548ebce741eae76b53665
[box]: https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c
[blink-deps]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/examples/get-started/blink/main/idf_component.yml
[button-deps]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/components/button/idf_component.yml
[i2c-deps]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/components/i2c_bus/idf_component.yml
[bsp-deps]: https://github.com/espressif/esp-box/blob/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/components/bsp/idf_component.yml
[factory-deps]: https://github.com/espressif/esp-box/blob/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/factory_demo/main/idf_component.yml
[chat]: https://github.com/espressif/esp-box/blob/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/examples/chatgpt_demo/README.md
