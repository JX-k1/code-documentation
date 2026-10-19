---
title: Docker 部署
description: 使用官方 Node 镜像和代码挂载运行 SmartPi Code Documentation，更新内容、依赖与镜像。
type: doc
module: knowledge-base
kind: guide
---

## 运行方式

使用官方 `node:latest` 镜像，项目目录只读挂载到容器的 `/app`。Blume 官方部署文档提供 Node 适配器，本项目通过它运行页面与 MCP。Blume 依赖使用项目锁文件管理，升级时显式更新锁文件。

Compose 中有两个服务：

- `volume-init`：准备 `node_modules`、`.blume`、`dist` 三处挂载目录，并为本项目的数据卷设置所有者，完成后退出。挂载目录沿用项目目录的宿主机所有者。
- `docs`：以普通 `node` 用户安装依赖、校验内容、构建站点并启动服务。

依赖放在独立的 `dependencies` 卷，不使用宿主机的 `node_modules`；`.blume`、`dist` 和 npm 缓存也各自使用数据卷。容器不会修改挂载的项目源文件。

## 首次启动

需要 Docker Engine 和 Docker Compose **2.20.2 或更新版本**，宿主机无需安装 Node.js。在项目根目录执行：

```bash
docker compose pull
docker compose up -d --wait --wait-timeout 600
```

首次启动会安装锁定依赖，执行严格校验和框架测试，再生成站点。安装或校验失败会写入容器日志。健康检查等待 HTTP 服务可用，首次依赖下载期间需要多等一会儿。

| 入口 | 默认地址 |
| --- | --- |
| 浏览器 | `http://localhost:4322` |
| 文档 MCP | `http://localhost:4322/mcp` |
| LLM 索引 | `http://localhost:4322/llms.txt` |
| 完整 LLM 文档 | `http://localhost:4322/llms-full.txt` |
| 更新日志 | `http://localhost:4322/changelog` |
| 更新日志 Markdown | `http://localhost:4322/changelog.md` |
| 首页 Markdown | `http://localhost:4322/index.md` |

## 更新文档和代码

在宿主机编辑或同步本项目文件后，重启服务：

```bash
docker compose restart docs
docker compose up -d --wait --wait-timeout 600
```

启动脚本每次重新校验并构建挂载的内容。依赖指纹由 `package.json`、`package-lock.json`、`.npmrc`、Node 版本和运行平台组成；指纹没变时复用依赖，发生变化时执行 `npm ci`。新增模块、页面或来源不需要制作应用镜像。

运行中编辑 Markdown 不会立即发布，重启后才生成新的页面、检索索引和 LLM 索引。需要逐次编辑即时预览时，使用 [本地开发流程](/contributing)。

## 同步 GitHub 发布记录

[更新日志](/changelog) 在构建时读取 `JX-t11/code-documentation` 的正式 GitHub Releases，跳过草稿和预发布版本。发布新的 Release 或修改发布说明后，执行上面的重启和等待命令；运行中的站点不会自动轮询 GitHub。发布流程见 [版本发布](/releases)。

公共仓库可以匿名读取。需要提高 API 请求额度或认证时，在部署环境或已忽略的 `.env` 中设置 `GITHUB_TOKEN`，由 Compose 传给构建进程；令牌值不写入配置、正文或提交。修改环境变量后按下文命令重新创建容器。

Blume 把远端内容缓存到 `.blume/cache/`，该目录由项目数据卷保留。API 不可用时，单独执行 `blume build` 可能在警告后使用旧缓存，首次获取失败也可能继续构建而没有更新日志。**当前 Docker 启动先运行 `blume validate --strict`，这类远端源警告会阻止启动，即使有缓存也需要先解决网络、认证或额度问题。** 健康检查只检查首页；成功部署后还要运行完整 smoke，并用 `DOCS_EXPECT_RELEASE` 核对预期标签，不把页面可用当作发布记录已同步。

设置 `DOCS_SITE_URL` 为实际可访问的绝对地址后，构建会额外生成 `/changelog/rss.xml`。未配置该地址的本地部署保留时间线、正文和 Markdown，RSS 在配置站点地址后验证。

## 更新上游 Node 镜像

```bash
docker compose pull
docker compose up -d --wait --wait-timeout 600
```

`latest` 会随官方发布推进；拉取到新镜像后，Compose 会重建使用旧镜像的容器。Node 版本变化会触发依赖重新安装，随后重新校验和构建。日常的 `restart` 使用已有镜像，不会自行拉取更新。

## 更新 Blume 依赖

Blume 使用项目 `package.json` 与 `package-lock.json`，不在每次启动时自动升级。需要跟进官方 npm 最新版时，可在宿主机执行 `npm install --save-exact blume@latest`，或使用容器更新锁文件：

```bash
docker run --rm \
  --user "$(id -u):$(id -g)" \
  --volume "$PWD:/app:rw" \
  --workdir /app \
  --env npm_config_cache=/tmp/npm-cache \
  node:latest npm install blume@latest --save-exact --package-lock-only --ignore-scripts --no-audit --no-fund

docker compose restart docs
docker compose up -d --wait --wait-timeout 600
```

上面的独立临时容器以宿主机用户更新 `package.json` 和 `package-lock.json`，退出后自动删除。重新启动服务后按更新的锁文件安装依赖并完成校验。

## 配置端口与公开地址

需要修改默认值时，复制根目录示例后编辑：

```bash
cp .env.example .env
```

已有 `.env` 时直接编辑，保留当前环境的其他配置。

```dotenv
DOCS_BIND_HOST=127.0.0.1
DOCS_PORT=4322
DOCS_SITE_URL=
```

`DOCS_BIND_HOST` 和 `DOCS_PORT` 控制宿主机的发布地址。容器内监听 `0.0.0.0:4321`。本机浏览保持默认值；需要局域网访问时，可以把 `DOCS_BIND_HOST` 改为 `0.0.0.0`，客户端使用服务器的实际地址和发布端口。

有公开域名时，把 `DOCS_SITE_URL` 设为实际站点 URL，例如 `https://docs.example.com`。修改 `.env` 后执行：

```bash
docker compose up -d --force-recreate --wait --wait-timeout 600
```

容器在启动构建时读取站点 URL，生成绝对链接与站点元数据。仅使用 `restart` 不会重新加载 `.env`，需要上面的容器重建命令。

通过反向代理发布 HTTPS 时，将请求转发到发布端口，保留 `/mcp` 路由和 HTTP 方法。MCP 使用 Streamable HTTP，代理需要允许流式响应，并合理设置缓冲与超时。访问控制按实际部署环境在代理层配置。

## Agent 连接

宿主机上的 Agent 使用：

```json
{
  "mcpServers": {
    "smartpi-code-documentation": {
      "url": "http://localhost:4322/mcp"
    }
  }
}
```

同一 Compose 网络中的其他容器使用 `http://docs:4321/mcp`。其他独立 Compose 项目中的容器需要先加入共同网络，再使用可解析的服务名；容器内的 `localhost` 指向该容器自身。远程客户端使用实际服务器地址或公开域名。工具与筛选参数见 [Agent 接入](/agent-access)。

## 验证和查看日志

```bash
docker compose ps -a
docker compose logs --tail=100 docs
```

在已完成 `npm ci` 的宿主机可以执行完整检查：

```bash
DOCS_BASE_URL=http://localhost:4322 npm run test:smoke
```

也可以直接在运行容器中验证，无需宿主机 Node.js：

```bash
docker compose exec -e DOCS_BASE_URL=http://127.0.0.1:4321 docs npm run test:smoke
```

该检查覆盖页面、Markdown、LLM 索引、MCP 四个工具、中文检索和更新日志。设置了 `DOCS_SITE_URL` 时还会检查 RSS；使用宿主机命令时，需把与构建时相同的 `DOCS_SITE_URL` 一并传入。需要确认某次发布已经同步时，可额外设置 `DOCS_EXPECT_RELEASE=v0.1.0`（替换为本次标签）。HTTP 健康检查只确认页面可访问。

## 停止服务

```bash
docker compose down
```

源文件和数据卷保留，再次启动可以复用依赖与缓存。运行环境不需要挂载 `reference-code`，源码核对继续使用现有代码检索工具；内容校验不依赖本地参考仓库。

## Docker 默认地址池耗尽

运行很多 Compose 项目的主机可能在创建网络时报告 `all predefined address pools have been fully subnetted`。先查看已有 Docker 网络及宿主机路由，选取未占用且不与局域网或 VPN 冲突的私有网段，然后在 `.env` 中启用可选覆盖文件。以下网段仅为示例，需要按所在环境核对：

```dotenv
COMPOSE_FILE=compose.yaml:compose.network.yaml
DOCS_NETWORK_SUBNET=10.76.27.0/24
```

再次执行普通的 `docker compose up -d --wait --wait-timeout 600`。Compose 会为本项目创建指定网段的默认网络，服务名与容器间访问方式保持一致。停止和查看日志仍使用普通的 `docker compose` 命令。

## 常见问题

- **宿主机端口已占用**：修改 `.env` 中的 `DOCS_PORT` 后重新创建容器，并同步修改客户端地址。
- **服务暂时未健康**：查看 `docker compose logs --tail=100 docs`，区分正常的依赖安装与校验、构建、启动错误。
- **首次下载较慢**：依赖和 npm 缓存保存在卷中。下载成功后，普通内容更新会复用它们。
- **仍显示旧内容**：确认宿主机修改位于挂载的项目目录，再重启 `docs`，并等待它重新构建完成。
- **运行中修改依赖**：通过锁文件更新依赖，再重启服务，不直接改动运行卷中的包文件。
