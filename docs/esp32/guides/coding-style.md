---
title: "ESP32 应用编码规范"
description: "摘录 ESP-IDF 官方格式约定，并给出应用错误处理、资源生命周期与硬件配置的审查要求。"
type: knowledge
module: esp32
chip: esp32-family
framework: esp-idf
sdkVersion: v5.5.4
kind: standard
provenance: curated
sources: [esp-idf]
reviewStatus: source-checked
---

# ESP32 应用编码规范

本页为自行整理。官方格式依据是 ESP-IDF v5.5.4 提交 `735507283d5b2f9fb363a1901172dbd9e847945d` 中的 `esp-idf/docs/en/contribute/style-guide.rst`（[固定原文][style]）；下列本地路径均以 `code-examples-esp32/` 根为基准。应用审查建议单独标出，避免当成官方原文翻译。

## 官方格式约定摘要

- C/C++ 每级缩进 4 个空格，不用 tab 缩进；通常行宽不超过 120 字符，可读性优先。
- 函数定义的左花括号独占下一行；函数内 `if`、`for` 等控制语句的左花括号放在同一行。
- 类型别名使用 `snake_case`，以 `_t` 结尾；枚举和命名细节以完整规范为准。
- 提交文件使用 LF。编辑器设置参考 `esp-idf/.editorconfig`（[原文][editor]），其中 YAML、Shell 等有不同缩进约定，不应把 C 的 4 空格规则应用于所有文件。
- 删除不用的代码；暂时禁用代码时说明原因，不用注释块长期保存旧版本。
- 修改第三方代码时沿用该项目风格，以便回馈上游。

官方文档说明使用 Astyle，配置位于 `esp-idf/tools/ci/astyle-rules.yml`（[原文][astyle]）。采用格式工具时还需对照该版本的 `esp-idf/.pre-commit-config.yaml`（[原文][precommit]），不能任意升级工具后批量改写参考目录。

## 错误检查：先判断恢复策略

官方规范要求对 `esp_err_t` 使用相应错误检查方式，不把有副作用的调用放在 `assert()` 内。断言可能被关闭，放在其中的初始化调用也可能随之不执行。

下面是简单启动流程中不可恢复错误的格式示意；`status` 代表此前取得的返回值：

```c
if (status != ESP_OK) {
    ESP_LOGE(TAG, "Initialization failed: %s", esp_err_to_name(status));
    return;
}
```

这段选择“返回”的行为是应用策略示意。实际函数若已申请其他资源，应在返回前按逆序清理；若初始化失败必须终止，可在合适的启动路径使用 `ESP_ERROR_CHECK()`。不要对预期的设备缺席、超时或重试流程一律触发终止。错误机制原文见 `esp-idf/docs/en/api-guides/error-handling.rst`（[固定原文][errors]）。

## 本库的应用审查建议

将板级 GPIO、有效电平、设备地址和时钟配置集中管理，写明来源和单位。不同板型可能采用不同配置，避免在多个任务中散落无法追溯的数字。示例值不能代替板卡原理图。

对外设句柄明确创建者、使用者和释放者。I2C 设备应先于总线删除；按键回调或工作任务可能仍使用句柄时，应先安排停止或同步，再释放。检查每次创建与注册的返回值，失败路径只清理已成功创建的对象。

驱动中断与业务逻辑分层。GPIO 示例 `esp-idf/examples/peripherals/gpio/generic_gpio/`（[原文][gpio]）展示 ISR 投递队列、任务读取事件；不要将阻塞业务直接放进 ISR。回调所在线程或中断上下文需按具体组件确认，不能把所有回调都当成 ISR。

参数名显式携带单位，例如 `timeout_ms`、`buffer_size`。新 I2C master 接口使用毫秒，UART 等接口可能使用 tick，详见[开发流程](/esp32/guides/development-workflow)。日志记录错误码、状态转换和必要上下文；避免逐字节高频打印影响时序。

## 来源与可验证边界

本页核验官方格式文件、错误说明和 GPIO 示例源码，没有运行格式工具、编译或性能测试。上述本库审查建议不是完整并发或硬件设计规范，具体线程安全和 ISR 约束仍以所选 API 的固定版本文档为准。

[style]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/en/contribute/style-guide.rst
[editor]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/.editorconfig
[astyle]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/tools/ci/astyle-rules.yml
[precommit]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/.pre-commit-config.yaml
[errors]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/docs/en/api-guides/error-handling.rst
[gpio]: https://github.com/espressif/esp-idf/tree/735507283d5b2f9fb363a1901172dbd9e847945d/examples/peripherals/gpio/generic_gpio
