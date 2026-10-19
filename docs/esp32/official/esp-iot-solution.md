---
title: "ESP IoT Solution 官方资料地图"
description: "索引 button、i2c_bus 和按键节能示例，标注当前接口与新旧驱动选择条件。"
type: knowledge
module: esp32
chip: esp32-family
framework: mixed
sdkVersion: mixed
kind: source-map
provenance: curated
sources: [esp-iot-solution, esp-idf]
reviewStatus: source-checked
---

# ESP IoT Solution 官方资料地图

本页为自行整理的组件地图。IoT Solution 固定提交为 `f9b13846558db1e793f548ebce741eae76b53665`；涉及 IDF 参数单位时对照 `v5.5.4` 提交 `735507283d5b2f9fb363a1901172dbd9e847945d`。本地路径均以 `code-examples-esp32/` 根为基准。

## 常用组件入口

| 入口 | 本地路径和固定原文 | 用途与前提 |
| --- | --- | --- |
| button | `esp-iot-solution/components/button/`，[目录][button]、[清单][button-deps] | 组件 4.2.1；GPIO、ADC、矩阵按键；清单声明 IDF >=4.0 |
| GPIO 按键创建 | `esp-iot-solution/components/button/include/button_gpio.h`，[头文件][button-gpio] | 配置 GPIO、有效电平、上下拉与节能选项 |
| 按键事件接口 | `esp-iot-solution/components/button/include/iot_button.h`，[头文件][button-h] | 事件回调、注销与删除 |
| i2c_bus | `esp-iot-solution/components/i2c_bus/`，[目录][bus]、[清单][bus-deps] | 组件 1.5.2；多设备总线封装及可选软件 I2C |
| 总线封装 API | `esp-iot-solution/components/i2c_bus/include/i2c_bus.h`，[头文件][bus-h] | 使用前核对实际驱动路径与配置结构 |
| 按键节能示例 | `esp-iot-solution/examples/get-started/button_power_save/`，[目录][power]、[主程序][power-main] | 事件注册与 light sleep 配置；示例默认按键脚并非当前板事实 |

## button：以当前头文件为准

README 中仍可见历史 `button_create()` 名称；当前 GPIO 创建入口为 `iot_button_new_gpio_device()`。以下是已核验的声明，供检查已有代码，不是完整应用：

```c
// button_gpio.h
esp_err_t iot_button_new_gpio_device(const button_config_t *button_config,
                                    const button_gpio_config_t *gpio_config,
                                    button_handle_t *ret_button);

// iot_button.h
esp_err_t iot_button_register_cb(button_handle_t btn_handle, button_event_t event,
                                button_event_args_t *event_args,
                                button_cb_t cb, void *usr_data);
esp_err_t iot_button_delete(button_handle_t btn_handle);
```

回调类型为 `void (*button_cb_t)(void *button_handle, void *usr_data)`。单击注册用法可参照主程序：`iot_button_register_cb(btn, BUTTON_SINGLE_CLICK, NULL, callback, NULL)`。按键 GPIO 和有效电平需要板卡证据；示例中 GPIO0/9 与低电平配置仅属于其默认设置。

接入时先检查创建返回值，再注册事件；注册失败应清理已创建句柄。删除前安排好回调与任务的生命周期，回调中避免长时间阻塞。这里的错误处理建议为本库整理要求，不是已完成的硬件验收。

## i2c_bus：先判断驱动分支

`esp-iot-solution/components/i2c_bus/CMakeLists.txt`（[固定原文][bus-cmake]）的条件是：

- IDF 小于 5.3，或启用 `CONFIG_I2C_BUS_BACKWARD_CONFIG`：选择 `i2c_bus.c` 和旧驱动。
- 其余情况：选择 `i2c_bus_v2.c`；IDF >=5.3 默认走此路径。
- `CONFIG_I2C_BUS_SUPPORT_SOFTWARE` 控制是否加入软件 I2C 源文件。

因此“组件支持 IDF >=4.0”不能推导出所有 IDF 版本都使用同一内部实现。移植时应记录 IDF 版本、上述配置和实际解析的组件版本，不要同时复制两套实现。

IDF 新 `i2c_master_transmit_receive()` 的超时单位为毫秒（[头文件][idf-i2c]）；旧 `i2c_master_cmd_begin()` 使用 tick（[头文件][idf-legacy]）。使用封装层时还需看封装接口的注释和实现，不能仅因为底层驱动更换就机械替换所有参数单位。

## 来源与可验证边界

本页只核对组件清单、头文件、CMake 条件及示例源程序，没有在 IDF v5.5.4 下编译或测试 button、睡眠唤醒、软件 I2C。本地组件版本也不等于项目从组件注册表最终解析的版本。BOX BSP 仍声明另一代 button 依赖，迁移请对照[BOX 地图](/esp32/official/esp-box)。

本轮保留官方目录作为后续章节导入入口，不将本页摘要标为官方译文。选择工程可继续查看[示例索引](/esp32/examples)。

[button]: https://github.com/espressif/esp-iot-solution/tree/f9b13846558db1e793f548ebce741eae76b53665/components/button
[button-deps]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/components/button/idf_component.yml
[button-gpio]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/components/button/include/button_gpio.h
[button-h]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/components/button/include/iot_button.h
[bus]: https://github.com/espressif/esp-iot-solution/tree/f9b13846558db1e793f548ebce741eae76b53665/components/i2c_bus
[bus-deps]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/components/i2c_bus/idf_component.yml
[bus-h]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/components/i2c_bus/include/i2c_bus.h
[bus-cmake]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/components/i2c_bus/CMakeLists.txt
[power]: https://github.com/espressif/esp-iot-solution/tree/f9b13846558db1e793f548ebce741eae76b53665/examples/get-started/button_power_save
[power-main]: https://github.com/espressif/esp-iot-solution/blob/f9b13846558db1e793f548ebce741eae76b53665/examples/get-started/button_power_save/main/main.c
[idf-i2c]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/components/esp_driver_i2c/include/driver/i2c_master.h
[idf-legacy]: https://github.com/espressif/esp-idf/blob/735507283d5b2f9fb363a1901172dbd9e847945d/components/driver/i2c/include/driver/i2c.h
