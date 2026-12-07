---
title: "硬件工作台"
description: "对话与工作台的生成入口、异步任务与日志、后台的硬件项目/生成任务/运行配置/Token 用量，以及器件目录的维护入口。"
type: knowledge
module: platform
chip: none
framework: n/a
sdkVersion: n/a
kind: guide
provenance: curated
sources: [cloud-agent-readme, cloud-agent-hardware-jobs, cloud-agent-kicad-design, cloud-agent-hardware-settings, cloud-agent-spec-parts]
reviewStatus: source-checked
---

平台当前的硬件生成链是 **需求 → 选型工具循环 → design.yaml → Traceforge/KiCad 编译 → 电气 lint + ERC/DRC → 自动修复 → 保存版本**。技术约束见[设计流程与边界](/hardware/overview)。

## 两个生成入口

### 对话内

确认需求简报后，纯硬件或软硬结合的需求都可以创建硬件项目：

1. 调用 `POST /api/hardware/chat/start` 建项目并入队。
2. 进程内 worker 领取任务，阶段依次为选型（规划/工具循环）、编译、检查、修复。
3. 对话卡片轮询 `GET /api/hardware/projects/:id/card` 显示阶段与轮次；`GET /api/hardware/jobs/:id/logs` 拉生成日志（器件选型过程、每轮 ERC/DRC、Traceforge/kicad-cli 关键输出）。
4. 成功后自动落成一个正式版本；卡片可下载 KiCad 工程/Gerber，或「去硬件设计查看」打开工作台。
5. 需要中止时 `POST /api/hardware/jobs/:id/cancel`：立即中断模型调用与 KiCad 子进程，worker 随即空闲。

### 工作台

`/product/:id/hardware`：

1. 输入需求（上限 20,000 字符）→ 开始生成：`POST /api/hardware/projects/:id/jobs`（`kind=preview`）入队，worker 后台生成。
2. 页面每 2 秒按 `afterId` 增量拉 `GET /api/hardware/jobs/:id/logs`，实时显示阶段切换、每轮 ERC/DRC 与选型过程；**生成中可以离开页面**，回来会恢复进度与日志。
3. 查看原理图、PCB、器件数、板框和 ERC/DRC 指标。
4. 通过后「保存版本」写入 `hardware_designs`（`design_kind='kicad'`），先弹框填备注（≤500 字，留空自动生成 `KiCad AI · N 器件 · W×H`），并归档工程、Gerber、原理图 SVG、PCB PNG 和网表。
5. 顶部「发送到本地 KiCad」把该版本工程 ZIP 通过连接器（`draft.import`）推送到本机，用 KiCad 打开 `.kicad_pro` 继续设计；需要小助手在线。

对话与工作台共用同一套生成、配额和产物归档逻辑（`hardware_generation_logs`）。

## 管理后台 · 硬件工作台

**硬件与 EDA → 硬件工作台**有四个标签：

| 标签 | 内容 |
| --- | --- |
| 硬件项目 | KPI、按设计名/用户/产品搜索、状态筛选；详情抽屉看项目摘要与版本；版本详情列产物文件名、大小、SHA-256，可下载/删除 |
| 生成任务 | 按状态/关键词（项目名、用户、需求文本）筛选；查看状态、阶段、耗时、失败原因、完整提示词、结果摘要与生成日志 |
| 运行配置 | 见下表，保存后立即生效 |
| Token 用量 | 近 7/30/90 天：今日 Token/任务数、区间总量、失败次数、每日趋势、按模型、按用户、最近 50 条记录（含失败原因） |

删除项目会级联删除版本与产物记录，**存储目录里的产物文件不会自动清理**。

### 运行配置

配置保存在 MySQL `hardware_settings` 表：

| 配置 | 默认值 | 说明 |
| --- | --- | --- |
| 产物存储目录 | `data/hardware` | 制造文件 ZIP 的保存路径；相对路径基于服务进程工作目录。改目录后要迁移历史产物，否则旧产物无法下载/删除 |
| 每日生成上限 | 10 | 按用户统计当日生成与修复次数；0 表示不限制 |
| 对话中的硬件生成 | 开启 | 关闭后对话不再产出硬件设计（`POST /api/hardware/chat/start` 返回 409），**工作台手动生成不受影响** |
| 工具循环时限 | 600 秒（120–1800） | 器件选型工具循环只有时间上限，不限制调用次数与轮数；超时即失败并报出耗时 |
| 需求默认长度 | 600 字（100–4000） | 对话带入工作台的默认需求条数上限 |
| 网络器件库 | 开启 | 华秋公共库按需检索；也可用环境变量 `HUAQIU_SEARCH=0` 关闭（两者取与） |
| 下载配额 | 3（0–10） | 每次生成最多从网络库下载导入几个器件；已导入的缓存件不占配额 |
| 下载件试跑门禁 | `warn` | `strict` 不过就删 / `warn` 保留并告警 / `off` 不试跑 |

## 管理后台 · 器件目录

**硬件与 EDA → 器件目录**维护生成时可用的器件（详细规则见[design.yaml 与器件目录](/hardware/design-spec)）：

- 顶部「库数据」面板展示官方 KiCad 库规模与 `data/kicad-curated` 额外库内容（`GET /api/admin/hardware-library`）。
- 录入方式：从 KiCad 库导入、按料号拉取（`easyeda2kicad`）、手工新增、粘贴快照。
- 新增/导入的都是**候选**，必须「试跑」（单器件编译 + DRC）通过才能启用；改引脚或封装会重置试跑状态。
- 「内部已集成」字段会随检索结果注入生成提示词（`integration` + `duplicateWarning`），用于避免重复设计（例如语音模组已内置麦克风/功放）；写死目录模式下则进入「后台补充器件」组。
- 列表服务端分页（默认 50、最大 200），关键词下推到 SQL；列表不返回完整引脚表，编辑时按 id 拉详情。

接口：`GET/POST /api/admin/hardware-spec-parts`、`PUT/DELETE /api/admin/hardware-spec-parts/:id`、`POST /api/admin/hardware-spec-parts/:id/verify`、`GET /api/admin/hardware-spec-parts/library/status|search`、`POST .../library/import|reload`、`GET/POST .../lcsc/status|fetch`、`POST /api/admin/hardware-spec-parts/import`。

## 配额与 Token 记账

- 每次生成/自动修复都会记录输入、输出、总计和 `usage_json`，写入 `hardware_generation_logs`。
- **失败也记账、也占次数**（模型调用已发生）：选型超时、模型报错、保存版本失败都会落一条 `status='failed'` 记录；只有「额度已满、一次模型都没调用」和「用户主动取消」不记账。
- 硬件设计页展示当前模型（后台模型配置中 `scope=hardware` 的默认模型）、今日已用/剩余次数和今日 Token；结果区显示本次消耗。
- 达到每日上限时返回 429，并提示明天再试或由管理员调整运行配置。

## 版本与产物

保存版本时归档以下文件，并记录 SHA-256：

| 产物 | 内容 |
| --- | --- |
| KiCad 工程 | `.kicad_pro`、`.kicad_sch`、`.kicad_pcb` 等 |
| Gerber | kicad-cli 导出的制造文件 |
| 原理图 / PCB | SVG 与 PNG 预览 |
| 网表 | `.net` |
| 报告 | ERC/DRC 报告 |

版本备注可在工作台「版本历史」里修改任意历史版本（`PATCH /api/hardware/designs/:id`）；产品归档后只读。制造文件的验证边界见[DRC 与制造验证](/hardware/verification)。

## 已知限制

- 只支持 2 层板与库内/已收录器件；库外器件要先导入并试跑，不能直接生成。
- 自动布线/自动修复通过 ERC/DRC 不等于可制造或已硬件实测。
- 生成与预览依赖 Python 生成器与 `kicad-cli`；官方 Node Docker 镜像未内置 KiCad，部署时需要单独准备运行环境。
- 发送到本地 KiCad 需要小助手在线并已配对。

## 相关页面

- [设计流程与边界](/hardware/overview)
- [design.yaml 与器件目录](/hardware/design-spec)
- [DRC 与制造验证](/hardware/verification)
- [KiCad 接入](/platform/kicad)
- [部署与运维](/platform/deployment)
