import { defineConfig } from "blume";
import { node } from "blume/deploy";
import { filesystem, githubReleases } from "blume/sources";
import { contentTypes } from "./lib/content-schema.mjs";
import { loadModules, moduleSidebar } from "./lib/modules.mjs";

const modules = loadModules();

export default defineConfig({
  title: "SmartPi Code Documentation",
  description: "面向开发 Agent 的芯片、SDK、板卡资料与代码示例索引。",
  content: {
    types: contentTypes,
    sources: [
      filesystem({ root: "docs" }),
      githubReleases({
        prefix: "changelog",
        owner: "JX-t11",
        repo: "code-documentation",
        drafts: false,
        prereleases: false,
      }),
    ],
  },
  changelog: {
    title: "Changelog",
    description: "SmartPi Code Documentation 的正式发布、资料补充与框架改进，按发布时间排列。",
  },
  i18n: {
    defaultLocale: "zh-CN",
    locales: [{ code: "zh-CN", label: "简体中文" }],
    hideDefaultLocalePrefix: true,
  },
  navigation: {
    tabs: [
      { label: "Guides", path: "/" },
      ...modules.map(({ id, title }) => ({ label: title, path: `/${id}` })),
      { label: "Changelog", path: "/changelog" },
    ],
    sidebar: [
      "/",
      {
        label: "使用知识库",
        items: ["/getting-started", "/agent-access", "/contributing", "/releases", "/deployment"],
      },
      ...moduleSidebar(modules),
    ],
  },
  search: {
    indexing: { includeCodeBlocks: true },
    popular: [
      { href: "/agent-access", label: "Agent 与 MCP 接入" },
      { href: "/esp32/versions", label: "ESP32 来源与版本" },
      { href: "/esp32/examples", label: "源码与示例索引" },
      { href: "/changelog", label: "项目更新日志" },
    ],
  },
  agents: {
    llmsTxt: true,
    mcp: {
      enabled: true,
      route: "/mcp",
      name: "smartpi-code-documentation",
      instructions: [
        "这是供开发 Agent 使用的多芯片文档知识库，当前首期收录 ESP32。",
        "先 list_pages 发现模块与 facets，再用 search_docs 的 filters 限定 module、framework、sdkVersion 等。",
        "filters 是区分大小写的精确匹配，chip=esp32-family 的通用资料不会自动包含在 chip=esp32-s3 的结果中。",
        "sdkVersion 是资料适用基线，不代表已编译或硬件验证；mixed 表示需逐项核对，另行发现这些资料。",
        "先读版本与来源页；未知芯片、框架或版本时不要假定，必要时向项目上下文核对。",
        "用 get_page 读取完整来源与适用边界，再用现有代码检索工具核对 reference-code 中的签名和实现。",
        "本地板卡记录与官方资料需要区别，source-checked 仅表示静态来源核对。",
        "项目发布记录用 contentTypes: [\"changelog\"] 查询；其发布版本不等于 SDK 基线或站点归档，也没有芯片资料的审核 facets。",
        "发布记录用于了解变化；技术结论仍以当前知识资料的适用范围、来源和验证记录为准。",
      ].join("\n"),
    },
  },
  ai: { openInChat: false },
  seo: { og: { enabled: false } },
  deployment: node({ site: process.env.DOCS_SITE_URL || undefined }),
});
