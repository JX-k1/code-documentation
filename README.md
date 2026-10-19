# SmartPi Code Documentation

面向开发 Agent / AI 的多芯片文档知识库，使用 [Blume](https://useblume.dev/docs/deployment) 提供页面、Markdown 和统一的文档 MCP 入口。人可以浏览页面、抽查内容和核对来源。

当前已搭建本地开发与 Docker 运行框架，以 ESP32 为首个模块验证内容组织。后续先补充资料，再逐步加入其他芯片；域名、反向代理和访问控制按部署环境配置。这份 README 记录共同约定与实际使用方式。

## 定位与分工

| 部分 | 位置 | 用途 |
| --- | --- | --- |
| 代码参考库 | [AutoCode/dev/reference-code](../AutoCode/dev/reference-code/) | 上游仓库、驱动、官方示例、完整工程及其自带资料；核对真实 API、实现和配置 |
| 文档知识库 | 本项目 | 官方资料地图、开发指南、规范、板卡记录、排错与代码索引；理解方法、限定适用范围并追溯来源 |

`reference-code` 现有内容完整保留，包括上游自带的 `docs/`。本轮未修改该目录。文档引用仓库标识、相对路径和固定提交链接，源码与实例工程继续通过现有代码检索工具查询。

首期围绕 `reference-code/code-examples-esp32/` 的 `esp-idf`、`esp-iot-solution`、`esp-box`、`board-info` 整理内容。官方资料先建立可追溯的地图与示例索引，按需要逐项导入或转换。

## 本地开发

环境要求：Node.js **≥22.19.0**，建议使用 Node 22；npm 10。Blume 固定为 `2.2.4`，依赖通过 `package-lock.json` 固定。

```bash
cd llm_train/code-workplace/code-documentation
npm ci
npm run dev -- --host 127.0.0.1 --port 4321
```

打开 `http://localhost:4321`；文档 MCP 地址为 `http://localhost:4321/mcp`。如端口已占用，可指定其他端口，并同步调整客户端地址。

项目 `.npmrc` 设置 `legacy-peer-deps=true`，用于避免 Blume 固定的 React 插件与 Astro React 集成的 peer 范围触发 npm 反复解析；此设置随项目保存，安装时保持一致。

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 本地热更新 |
| `npm run check` | Blume 严格校验及模块、来源、页面元数据检查 |
| `npm run check:local` | 另行核对本地来源的 HEAD、路径和本地文件摘要 |
| `npm test` | 模块框架与来源约束测试 |
| `npm run build` | 构建 Node 服务与静态资源 |
| `npm run preview -- --host 127.0.0.1 --port 4321` | 预览构建产物 |
| `npm start` | 运行构建产物的 Node 入口 |
| `npm run test:smoke` | 检查运行站点的页面、Markdown、LLM 索引、MCP 与筛选能力 |
| `npm run new:module -- --help` | 查看新增模块脚手架 |

开发服务运行后，在另一终端执行 `npm run test:smoke -- --dev`，检查页面、Markdown 和 MCP。Blume 在构建阶段生成 `/llms.txt` 与 `/llms-full.txt`；检查全部入口时，先 `npm run build`，再启动预览或 Node 服务，执行 `npm run test:smoke`。如果使用其他地址：

```bash
DOCS_BASE_URL=http://localhost:4322 npm run test:smoke
```

来源清单和元数据检查不依赖本地代码参考库；本地来源检查默认定位到 `../AutoCode/dev/reference-code`。可指定等价目录：

```bash
REFERENCE_CODE_ROOT=/path/to/reference-code npm run check:local
```

## Docker 运行

在本项目根目录执行，首次构建不需要宿主机安装 Node.js：

```bash
docker compose pull
docker compose up -d --wait --wait-timeout 600
```

使用**官方 `node:latest` 镜像 + 项目代码挂载**。项目目录只读挂载到 `/app`；依赖、Blume 生成文件、构建产物和 npm 缓存分别保存在数据卷中，不使用宿主机的 `node_modules`。`volume-init` 准备挂载目录并为数据卷设置所有者后退出，`docs` 以普通 `node` 用户运行。

启动时根据锁文件和 Node 版本检查依赖，发生变化时执行 `npm ci`，然后严格校验、运行框架测试、构建并启动站点。修改内容后重启即可发布，依赖没有变化时复用缓存；不需要构建应用镜像。

默认页面为 `http://localhost:4322`，MCP 为 `http://localhost:4322/mcp`，与本地开发的 `4321` 端口可以同时使用。`/llms.txt`、`/llms-full.txt` 和页面 Markdown 均由启动时生成的站点提供。

```bash
# 修改文档或代码后重新生成站点
docker compose restart docs
docker compose up -d --wait --wait-timeout 600

# 查看状态和验证完整功能
docker compose ps -a
docker compose logs --tail=100 docs
docker compose exec -e DOCS_BASE_URL=http://127.0.0.1:4321 docs npm run test:smoke

# 停止服务，保留依赖和缓存数据卷
docker compose down
```

更新上游镜像时重新执行 `docker compose pull` 和启动命令。Blume 固定为 `2.2.4`，由项目锁文件管理；依赖升级使用 `npm install --save-exact blume@latest`，也可以按 [Docker 部署说明](docs/deployment.md) 使用单次容器更新锁文件。

需要修改监听地址、端口或站点域名时，复制 `.env.example` 为 `.env` 后编辑；已有 `.env` 时直接修改，保留当前环境配置：

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `DOCS_BIND_HOST` | `127.0.0.1` | 宿主机监听地址；需要局域网访问时可设为 `0.0.0.0` |
| `DOCS_PORT` | `4322` | 宿主机端口，容器内固定为 `4321` |
| `DOCS_SITE_URL` | 空 | 容器构建时的实际站点绝对 URL；本地可用 `http://localhost:4322`，未配置时不生成 RSS |
| `GITHUB_TOKEN` | 空（可选） | 构建时读取 GitHub Releases API；公开仓库可匿名读取，令牌用于提高限额，不写入文档或配置代码 |

修改 `.env` 后执行 `docker compose up -d --force-recreate --wait --wait-timeout 600`，重新创建容器以加载新环境并生成站点。远程客户端把 `localhost` 换成实际服务器地址；同一 Docker 网络中的客户端使用 `http://docs:4321/mcp`。

如果宿主机报告 `all predefined address pools have been fully subnetted`，可以在 `.env` 中启用 `COMPOSE_FILE=compose.yaml:compose.network.yaml`，并将 `DOCS_NETWORK_SUBNET` 设置为已核对未占用的网段。普通环境无需启用此覆盖文件。完整操作和排错见 [Docker 部署说明](docs/deployment.md)。

## 项目发布与更新日志

Git 远端 `origin` 为 [JX-t11/code-documentation](https://github.com/JX-t11/code-documentation)，fetch / push URL 均为 `https://github.com/JX-t11/code-documentation.git`。初始发布 `v0.1.0` 的 tag 对应提交 `45d9e37877e476bf3efc6051abfc35f4a835660f`。后续提交、推送和发布按维护者授权范围执行，普通资料修改不会自动创建新 tag 或 Release，也不会改写已有发布。

站点顶部使用英文导航：`Guides` 进入通用使用与维护指南，`ESP32` 进入芯片资料，`Changelog` 进入 `/changelog`；左侧目录随栏目切换。芯片栏目由 `modules/*.json` 自动生成，新增模块时沿用同一结构。列表页标题为 `Changelog`，由 Blume 原生 `githubReleases({ prefix: "changelog", owner: "JX-t11", repo: "code-documentation" })` 读取**本项目**的 GitHub Releases，默认仅收录正式发布（排除 draft / prerelease），最多读取 100 条，filesystem `docs/` 文档源继续保留。`Guides` 侧栏的 `/releases` 是[发布维护指南](docs/releases.md)，不是另一份发布记录；不在 `docs/changelog/` 手工复制 Release，也不跟踪 Blume 上游发布。

Release 自动映射为内置 `type: changelog`；例如 tag `v0.1.0` 归一化为 `changelog.version: "0.1.0"`，条目路由为 `/changelog/v0-1-0`。发布记录不附加 `module`、`chip`、`sdkVersion`、`reviewStatus` 等知识资料 facets。发布版本标记项目变化，SDK 基线继续读当前 `knowledge` 页面、来源与验证记录；当前没有启用 Blume `versions`，发布不需要复制整站。

Releases 在构建时读取 API，运行中的站点不会自动获得新 Release。发布后需要重新构建；Compose 使用上文的 `docker compose restart docs` 再 `docker compose up -d --wait --wait-timeout 600`。独立 `blume build` 在 API 失败时可能告警后继续，使用 `.blume` 旧缓存，首次无缓存时也可能空列表构建成功；但当前 Docker 启动先执行 `npm run check`，其中 `blume validate --strict` 会将远端 source 的离线 / 不可用告警视为失败，即使有缓存也会停止启动，缓存不保证重启成功。保留该严格策略。验收使用 `DOCS_EXPECT_RELEASE=v0.1.0`（新发布时换为实际 tag）的 smoke 核对真实版本与正文，不能只看健康状态。RSS 在 `DOCS_SITE_URL` 设置为实际绝对地址并重新构建后可用；本地可用 `http://localhost:4322` 验证，公开部署使用正式地址。

MCP `list_pages` / `search_docs` 返回各 Release 条目，自动 `/changelog` 索引仅可通过 `get_page` 读取；`llms.txt` 列出 Release 链接，`llms-full.txt` 收录去掉 frontmatter 的正文，原始元数据通过条目 Markdown 核对。

发布原则、版本递增、正文模板、授权后的安全命令与验收步骤见 [docs/releases.md](docs/releases.md)。`npm run check` 的来源清单检查只扫描本地 `docs/`，远端 Release 不替代资料来源审核。

## 框架结构

```text
code-documentation/
├── compose.yaml                # 官方 Node 镜像、代码挂载、缓存卷与健康检查
├── compose.network.yaml        # 地址池耗尽时的可选网段覆盖
├── .env.example                # Compose 配置示例
├── blume.config.ts             # Blume、中文、原生 MCP、Node adapter
├── lib/
│   ├── modules.mjs             # 模块加载和导航生成
│   └── content-schema.mjs      # 页面字段与检索 facets 的统一定义
├── modules/esp32.json          # 模块注册与侧栏
├── sources/esp32.json          # 来源 ID、提交、相对路径与文件摘要
├── templates/knowledge.md      # 通用内容模板
├── scripts/
│   ├── new-module.mjs          # 生成新模块骨架
│   ├── check-sources.mjs       # 来源、页面元数据和可选本地引用校验
│   ├── smoke.mjs               # 对运行服务做端到端检查
│   └── docker-start.sh         # 依赖指纹、校验、构建和启动
├── test/                       # 临时目录中的框架测试
└── docs/
    ├── index.md                # 知识库入口
    ├── getting-started.md      # 阅读与检索流程
    ├── agent-access.md         # MCP 接入与筛选约定
    ├── contributing.md         # 新增资料、来源和模块的操作规范
    ├── releases.md             # 项目版本、Release 正文与发布验证指南
    ├── deployment.md           # Docker 启动、更新和部署约定
    └── esp32/
        ├── index.md
        ├── versions.md
        ├── official/           # 官方资料地图与后续导入内容
        ├── guides/             # 开发流程与编码规范
        ├── boards/             # 板卡资料和硬件约束
        ├── examples/           # 源码与示例索引
        └── troubleshooting/    # 排错方法
```

一个模块由注册清单、来源清单和文档组成。导航从 `modules/*.json` 自动加载，公共字段在 `lib/content-schema.mjs` 维护；新增芯片沿用同一 MCP 和检索索引。各模块可以按需要增加目录，无需机械复制相同结构。

## 补充内容与新增模块

在现有模块补充页面时，复制 `templates/knowledge.md`，填写元数据、适用范围、正文和来源；必要时扩展 `sources/<id>.json`，然后把页面路由加入模块侧栏或索引。

新增芯片使用脚手架，以下仅为命令示例，仓库尚未添加该示例模块：

```bash
npm run new:module -- --id sample-chip --title "Sample Chip" --description "待补充的开发资料"
```

生成五个文件：模块注册、来源清单、概览页、版本页和入门指南。目标已存在、模块名占用保留路由或与已有页面冲突时拒绝生成。新来源为 `pending`，页面为 `needs-review`；补充真实依据并核对后再更新审核状态。注册清单加载后会进入侧栏；新增或修改模块清单后重启开发服务，发布前重新构建。知识库首页入口仍需按实际内容维护。

共同元数据：

| 字段 | 说明 |
| --- | --- |
| `type` | 模块资料使用 `knowledge`，站点说明使用 `doc`；远端发布记录使用 Blume 内置 `changelog` |
| `module` / `chip` / `framework` | 所属模块、适用芯片与 SDK/框架 |
| `sdkVersion` | 资料基线；跨版本为 `mixed`，未知为 `unconfirmed` |
| `kind` | 概览、地图、指南、板卡、排错、示例索引或规范 |
| `provenance` | `curated` 整理、`local-note` 本地记录、`official-excerpt` 官方导入 |
| `sources` | 本模块来源清单中的 ID 数组 |
| `reviewStatus` | `needs-review` 或 `source-checked` |

表中的技术字段用于模块知识资料，Release 不填写这些 facets，也不伪造 `sources` 登记。`source-checked` 只表示静态来源核对。编译、烧录、硬件验证和未确认事项必须在正文分别记录。不能把示例参数或官方 BOX 硬件配置泛化成当前第三方板事实。

详细字段、来源契约和更新流程见 [docs/contributing.md](docs/contributing.md)。

## Agent 与 MCP

```text
开发 Agent
├── 文档 MCP：smartpi-code-documentation /mcp
│   ├── list_pages / get_navigation：发现模块和字段
│   ├── search_docs：全文搜索与精确筛选
│   └── get_page：读取完整 Markdown 与来源
└── 现有代码检索工具
    └── reference-code：核对源码、驱动和实例工程
```

采用 Blume 原生 HTTP MCP。`module`、`chip`、`framework`、`sdkVersion`、`kind`、`provenance`、`reviewStatus` 作为 facets，使用工具参数 `filters` 筛选。不同键同时满足，值精确匹配。`sources` 保留在页面元数据和正文中。

例如搜索 ESP-IDF 基线资料：

```json
{
  "query": "I2C 超时",
  "filters": { "module": "esp32", "framework": "esp-idf", "sdkVersion": "v5.5.4" }
}
```

先 `list_pages` 发现字段值，读取版本页，再检索和读取正文。`chip=esp32-s3` 不会包含 `esp32-family`；`sdkVersion=v5.5.4` 不会包含 `mixed`，必要时分别查询。Blume 的 `version` 参数用于站点归档，SDK 版本使用 `filters.sdkVersion`。

同时提供 `/llms.txt`、`/llms-full.txt` 和各页面的 `.md` 路由。客户端配置及完整示例见 [docs/agent-access.md](docs/agent-access.md)。

## 当前内容与边界

ESP32 来源提交：

| 来源 | 固定版本 |
| --- | --- |
| ESP-IDF | `v5.5.4` / `735507283d5b2f9fb363a1901172dbd9e847945d` |
| esp-iot-solution | `f9b13846558db1e793f548ebce741eae76b53665` |
| esp-box | `aae1b7a6d193d968cf53e42f291a60c4ca1c622c` |
| board-info | 本地未提交记录，来源清单保存 SHA-256 |

初始 10 页覆盖资料地图、版本、开发流程、风格、第三方 S3 板、示例与排错。现有参考仓库含行尾差异；HEAD 一致不表示干净 checkout。本地来源检查核对 Git HEAD 和路径，本地记录另外核对摘要，不替代工作区差异审查。

第三方板目前只确认本地记录写了 ESP32-S3 和 WS2812 GPIO48；具体板型及其他硬件规格仍待核实。IoT/BOX 资料需逐工程核对依赖，当前未做固件编译、烧录或硬件验证。

## 后续扩展

1. 根据实际开发问题补充 ESP32 页面、板卡事实和验证记录。
2. 确定官方资料导入范围，保留版本、授权、图片与链接，逐项处理 RST 转换。
3. 按需求添加其他芯片模块，沿用来源、元数据和校验约定。
4. 根据实际部署环境配置域名、反向代理和访问控制，沿用官方 Node 镜像与项目挂载方式。
5. 沿用现有 Git 远端与 Release 流程维护资料更新记录，按需求完善协作与检索能力。

部署时可通过 `DOCS_SITE_URL` 设置站点的绝对 URL；修改后重新构建。当前本地阶段无需配置域名或模型 API Key。
