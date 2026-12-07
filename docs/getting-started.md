---
title: 开始使用
description: 从工程上下文确定资料范围，再定位文档、源码和示例。
type: doc
module: knowledge-base
kind: guide
---

## 先判断任务属于哪一层

| 任务 | 先读 | 读完应能确定 |
| --- | --- | --- |
| 软件方案、验收、部署、集成 | [软件知识](/software) | 技术栈、安全/验收基线、交付边界 |
| 平台能力、对话/简报、工具、模型、部署 | [平台指南](/platform) | 平台能做什么、不能做什么、怎么配置 |
| 硬件设计、design.yaml、布局、ERC/DRC | [硬件设计](/hardware) | 板框/器件目录/电源约束与验证边界 |
| 找一个完整产品方案 | [示例产品](/examples) | 方案、BOM、引脚、固件与验收；先看能否直接生成 |
| 芯片/板卡/SDK/示例源码 | [ESP32](/esp32)、[STM32](/stm32) | 版本基线、官方资料地图与示例 |
| 离线语音模组选型与接线 | [机芯智能](/aimachip) | 型号对比、供电方向、音频链路、串口与烧录口 |

软件/平台/硬件页面的 `chip=none`、`framework=n/a`、`sdkVersion=n/a` 表示“不绑定芯片或 SDK 基线”，不是缺失；硬件生成页使用 `framework=kicad`。

## 一次开发任务的阅读顺序

1. 从工程配置确认芯片型号、板卡、SDK 或框架及版本，保留不确定项。
2. 进入模块的版本与来源页，确认资料对应的提交和核验范围。
3. 从官方资料地图了解接口，从开发指南了解工程步骤。
4. 通过示例索引定位 `reference-code` 中的真实工程，读取依赖、头文件与配置。
5. 根据实际板卡核实接线、供电、引脚占用及 Flash/PSRAM。把构建与硬件验证结果记回项目。

ESP32 首期入口：[版本与来源](/esp32/versions)、[ESP-IDF 地图](/esp32/official/esp-idf)、[开发流程](/esp32/guides/development-workflow)、[示例索引](/esp32/examples)。

## 识别资料性质

| 字段 | 阅读方式 |
| --- | --- |
| `provenance: curated` | 维护者整理的指南或地图，继续查看引用依据 |
| `provenance: local-note` | 本地板卡或项目记录，核实记录适用的硬件 |
| `provenance: official-excerpt` | 导入的官方资料，检查版本、来源和授权说明 |
| `reviewStatus: source-checked` | 已静态核对来源；阅读正文中的验证边界 |
| `reviewStatus: needs-review` | 内容仍待核实，包括脚手架生成的模板 |
| `sdkVersion: mixed` | 涉及多版本或兼容性未统一，逐项检查 |
| `sdkVersion: unconfirmed` | 尚未建立版本基线，不宜据此选定接口 |

## 定位代码

源码位置采用来源清单中的 `localPath` 加仓库内相对路径。例如：

```text
reference-code/
└── code-examples-esp32/esp-idf/
    └── examples/get-started/blink/
```

阅读站点与 MCP 不要求挂载完整代码仓库。维护者只有运行本地来源校验时，才需要现有 `reference-code` 或通过 `REFERENCE_CODE_ROOT` 指定等价目录。后续添加内容的方法见 [补充与扩展](/contributing)。
