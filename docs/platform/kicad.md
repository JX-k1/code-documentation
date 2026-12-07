---
title: "KiCad 接入"
description: "服务端 KiCad 生成链（Traceforge + kicad-cli）与本地小助手（连接器）的能力、配置、配对和边界；已移除的服务端工程作业说明。"
type: knowledge
module: platform
chip: none
framework: n/a
sdkVersion: n/a
kind: guide
provenance: curated
sources: [cloud-agent-readme, cloud-agent-kicad-preview]
reviewStatus: source-checked
---

平台有两条路径，用途不同：

| 路径 | 在哪执行 | 用途 |
| --- | --- | --- |
| 服务端生成链 | 服务器 | 从选型结果生成 KiCad 工程、跑 ERC/DRC、导出预览与制造文件 |
| 本地小助手（连接器） | 用户电脑 | 让网页读写**本机**的 KiCad 工程，继续人工设计 |

## 服务端生成链

- 入口：`/api/kicad-preview/*`（工作台与对话任务最终都走这套编译与检查）。
- 依赖：`deploy/kicad-generator`（Traceforge 生成器）+ Python venv（`traceforge-pcb`）+ `kicad-cli`；Docker 用 `docker-compose.kicad.yml`，说明见 `docs/kicad-server-deployment.md`。
- 生成器读取 `design.yaml`（由选型结果回填），编译出 `.kicad_pro` / `.kicad_sch` / `.kicad_pcb`，再由 `kicad-cli` 导出原理图 SVG、PCB PNG、网表、Gerber 并生成 ERC/DRC 报告。
- 库：本机 KiCad 官方库 + `data/kicad-curated/` 自建库 + 后台器件目录；`KICAD_EXTRA_LIB_DIRS` 可以追加目录，编译链会把它们传给 Python 侧。
- 官方 `node:22-alpine` 镜像**不含 KiCad 与 Python 生成环境**，直接用该镜像会编译失败；做法见[部署与运维](/platform/deployment)。

> 原服务端「KiCad 工程作业」（`/api/kicad/jobs`、mixelpixx MCP、`deploy/eda-worker`）已移除，只保留历史文档；`src/kicad/` 不再存在。不要再按旧文档调用这些接口。

## 本地小助手（连接器）

### 使用

1. 打开 **我的设备 → 下载小助手**，或 **使用说明 → 我要改已有的 KiCad 设计 → 下载小助手**（页面读 `GET /api/eda/connector/latest`，未发布安装包时自动隐藏）。
2. 解压后双击“启动小助手”，粘贴网页上的配对码，点“配对并启动”。
3. 窗口保持打开；网页通过 `wss://<域名>/ws/connector` 连接。

Windows 包已内置 Node 运行环境。高级用法：

```bash
jxagent-kicad pair --api=<站点地址> --code=<配对码>
jxagent-kicad run
```

配置在 `%USERPROFILE%\.jxagent-connector\config.json` 的 `apiUrl` / `cloudUrl`；也可用 `API_URL`、`CLOUD_URL` 环境变量。已安装端可执行 `jxagent-kicad update` 自更新。

### 边界

- 只操作本机 KiCad 工程；不上传整机文件到云端（除非用户显式操作）。
- 需要本机安装 KiCad 10。
- 连接器网关默认只绑定宿主机 `127.0.0.1:3012`，公网需反向代理；旧的 `ws://<IP>:3012` 直连已不可用。
- 「发送到本地 KiCad」需要小助手在线并已配对。

## 安全边界

- 服务端生成只在受控工作目录内读写；产物落 `data/hardware` 与 `data/kicad-previews`。
- 本地连接器只连用户自己的工程，配对码短期有效。
- 不在日志中输出工程敏感内容；后台器件目录的引脚表与「内部已集成」说明会进入生成提示词，不要写机密信息。

## 常见问题

| 现象 | 排查 |
| --- | --- |
| 生成报找不到解释器/`kicad-cli` | 检查 `KICAD_POC_PYTHON`、`KICAD_CLI` 与 venv；Docker 需用 KiCad 生成环境镜像 |
| 器件目录「从 KiCad 库导入」按钮禁用 | 服务端没装 KiCad 符号/封装库，改用「粘贴快照」或先装库 |
| 试跑失败 | 看返回的 DRC 明细；`malformed_courtyard` 是容忍项，其它错误要修封装或改封装来源 |
| 生成结果里出现“库外器件已替换”日志 | 模型写了库里没有的料号，服务端按类型替换；MCU/模组/连接器仍会报错 |
| 小助手连不上 | 检查 3012 映射、`wss` 路径与站点域名配置 |

## 相关页面

- [部署与运维](/platform/deployment)
- [硬件工作台](/platform/hardware-workflow)
- [design.yaml 与器件目录](/hardware/design-spec)
