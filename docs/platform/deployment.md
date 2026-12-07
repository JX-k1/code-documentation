---
title: "部署与运维"
description: "Docker Compose 部署、端口与反向代理、前端产物、KiCad 生成环境、自建器件库同步、卷与备份、健康检查与常见问题。"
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

## 架构

```text
浏览器
  → 宿主机 Nginx（443）
      ├─ /              → frontend 容器 :8080（Nginx + dist）
      ├─ /api/          → app :3000（关闭缓冲，SSE 依赖）
      ├─ /ws/executor   → app :3011
      └─ /ws/connector  → app :3012
app → MySQL / Redis
```

- `frontend` 容器只有 Nginx + 构建产物，不在 Docker 里构建。
- `app` 只提供 API，不托管静态资源。
- `mysql`、`redis` 只在 Compose 网络内使用；Nginx 模板见 `deploy/nginx-agent.aimachip.com.conf`。

## 前端构建

`vite build` 峰值内存约 2.5GB，2GB ECS 会 OOM。因此在本地/CI 构建，再同步 `frontend/dist`：

```bash
cd frontend
npm ci
npm run build
rsync -avz --delete dist/ root@<服务器>:/www/wwwroot/cloudAgent/frontend/dist/
```

`VITE_*` 变量是**打包时写入**的；生产打包前确认 `frontend/.env` 的 `VITE_API_BASE_URL=/api`。

## 硬件生成环境

生成不是纯 Node 流程：`app` 会调 Python 生成器（Traceforge）和 `kicad-cli`。

| 依赖 | 说明 |
| --- | --- |
| Python 环境 | venv 里的 `traceforge-pcb`；可用 `KICAD_POC_PYTHON` 指定解释器 |
| 生成器 | `deploy/kicad-generator/generate.py`，编译 design.yaml 并输出报告 |
| `kicad-cli` | 通过 `KICAD_CLI` 指定，或在 PATH / 常见安装路径中可找到 |
| 库 | 本机 KiCad 官方库 + `data/kicad-curated/`（`kicad_curated` 卷）+ `KICAD_EXTRA_LIB_DIRS` |

官方 `node:22-alpine` 镜像**不含 KiCad 与 Python**。要用硬件生成，叠加 `docker-compose.kicad.yml`（镜像基于 `deploy/kicad-app/Dockerfile`，带 KiCad 9 + venv + kicad-cli）：

```bash
docker compose -f docker-compose.yml -f docker-compose.kicad.yml up -d --build
sh deploy/check-kicad.sh          # 生成环境自检
```

该覆盖文件同时给 app 更高的内存限制（默认 512M 容易 OOM），并挂 `kicad_previews`、`kicad_curated` 卷；启动时把镜像内的 `/opt/kicad-curated-builtin` 合并进卷（默认只补缺失文件，`KICAD_CURATED_SYNC_FORCE=1` 覆盖同名，`KICAD_CURATED_SYNC=0` 跳过）。

## 同步自建器件库

自建模组/自建器件要同步**两部分**，缺一不可：

| 内容 | 本地 | 线上 |
| --- | --- | --- |
| 库文件 `*.kicad_sym` / `*.pretty/` | `data/kicad-curated/` | 镜像内置 → `kicad_curated` 卷 |
| 器件目录（引脚、试跑、启用） | 本地 MySQL | 线上 MySQL（种子导入） |

发布包已包含库和种子；单独更新时：

```bash
# 开发机：导出器件目录种子（含引脚、验证与启用状态）
npm run kicad:spec-parts-export

# 同步库文件与种子
rsync -av data/kicad-curated/ root@<服务器>:/www/wwwroot/cloudAgent/data/kicad-curated/
rsync -av data/spec-parts-seed.json root@<服务器>:/www/wwwroot/cloudAgent/data/

# 服务器：导入器件目录（幂等，按 lib_id 匹配）并重启让启用列表生效
docker compose -f docker-compose.yml -f docker-compose.kicad.yml exec -T app npx tsx scripts/seed-spec-parts.ts
docker compose -f docker-compose.yml -f docker-compose.kicad.yml restart app
```

然后在后台 **硬件与 EDA → 器件目录** 点「刷新库」，或调 `POST /api/admin/hardware-spec-parts/library/reload`。注意：

- 新导入的器件默认禁用，要「试跑」通过后再启用。
- 库名/符号名就是 `libId` 前缀，同步后不要改名；与官方库同名时官方库优先。
- entrypoint 默认只补缺失文件；改了同名库文件要强制覆盖（`KICAD_CURATED_SYNC_FORCE=1` 或手动 `cp -a`）。
- `docker compose down -v` 会删卷，自建库与器件目录记录全丢。

## 启动

```bash
docker compose up -d --build
docker compose up -d --build app       # 只重建后端
docker compose up -d --build frontend  # 只重建前端（需先同步 dist）
```

端口默认只绑定宿主机 `127.0.0.1`；需要执行器/连接器直连时再改为 `0.0.0.0` 并放行安全组。

## 关键环境变量

| 变量 | 用途 |
| --- | --- |
| `MYSQL_*` / `REDIS_*` | 数据库/缓存连接 |
| `FRONTEND_PORT` | 前端容器映射端口，默认 8080 |
| `SMARTPI_DOCS_*` | 文档站 MCP 的**兜底默认值**；日常在后台「知识与工具」配置（数据库优先） |
| `KICAD_CLI` / `KICAD_POC_PYTHON` | 生成器的命令行与 Python 解释器 |
| `KICAD_EXTRA_LIB_DIRS` | 额外的 KiCad 库目录（多个用系统路径分隔符），编译链会传给 Python 侧 |
| `KICAD_SPEC_MODE` | 选型模式：`auto`（默认，库不可用时回退基线目录）/ `autonomous`（强制检索）/ `catalog`（只用基线目录 + 后台器件） |
| `KICAD_SPEC_AGENT` | `0` 关闭工具循环（省 token） |
| `KICAD_AUTO_ROUNDS` | 自动修复轮次上限（2–8，默认 5） |
| `HUAQIU_SEARCH` | `0` 关闭华秋网络器件库检索（与后台开关取与） |
| `EASYEDA2KICAD_BIN` | `easyeda2kicad` 可执行文件路径（按料号补库用） |
| `GITHUB_TOKEN` 等 | 若启用发布记录等外部读取，按需配置 |
| `CORS_ORIGINS` / `RATE_LIMIT_*` | 跨域与限流 |
| `LOG_LEVEL` | 日志级别 |

模型、短信、平台品牌、硬件运行参数、文档站 MCP、软件固件生成配置都**不再从 `.env` 读取**，统一在管理后台维护；环境变量只作为兜底默认值。

## 健康检查与日志

- `GET /api/health`：MySQL/Redis 状态；失败返回 503。
- 日志结构化输出；容器日志用 `docker compose logs -f app` 查看。
- 反向代理要关闭 `/api` 的响应缓冲以支持 SSE，并为长连接设置足够超时。
- 生成排队与执行在 `app` 进程内，单次编译/检查耗时受 KiCad 与板子复杂度影响；KiCad 覆盖文件已给更高内存，仍要留足 CPU/磁盘。

## 备份与升级

- 定期备份 MySQL；备份文件加密并限制访问。
- 卷：`hardware_data`（正式产物）、`connector_data`（小助手安装包）、`software_data`（产品版本 JSON 等）、`kicad_curated`（自建库）、`kicad_previews`（预览临时目录，可按需清理）、`mysql_data`、`redis_data`。
- 升级顺序：备份 → 构建/同步（含 `vendor/productjson-ts/` 与 `data/kicad-curated/`）→ `docker compose up -d` → 健康检查 → 冒烟（`sh deploy/check-kicad.sh`、`COMPOSE_OVERLAY=kicad sh deploy/check-software.sh`）。
- 数据库迁移必须可重复执行；破坏性变更分两次发布。

## 常见问题

| 现象 | 排查 |
| --- | --- |
| `COPY failed: dist: not found` | 服务器 `frontend/dist` 不存在或为空 |
| 前端 404 | Nginx SPA 回退或 `/api` 代理配置错误 |
| SSE 卡住/一次性返回 | 代理缓冲未关闭、超时太短 |
| 连接器连不上 | 3012 未映射/未放行，或 `wss` 路径不对 |
| 文档工具全超时 | 后台「文档站 MCP 接入」地址填错，或容器内用 `localhost` 访问宿主端口 |
| 硬件生成报找不到解释器/`kicad-cli` | 没叠加 `docker-compose.kicad.yml`，或 `KICAD_CLI`/`KICAD_POC_PYTHON` 不对 |
| 器件目录「从 KiCad 库导入」禁用 | 服务端没装 KiCad 符号/封装库；改用粘贴快照或先装库 |
| 生成提示词里没有新器件 | 器件未启用、未试跑通过，或导入后没 `restart app` |

## 相关页面

- [平台能力与边界](/platform/overview)
- [KiCad 接入](/platform/kicad)
- [知识与工具](/platform/knowledge-and-tools)
- [硬件工作台](/platform/hardware-workflow)
