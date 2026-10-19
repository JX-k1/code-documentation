import assert from "node:assert/strict";
import matter from "gray-matter";
import { loadModules } from "../lib/modules.mjs";

const base = (process.env.DOCS_BASE_URL || "http://localhost:4321").replace(/\/$/, "");
const development = process.argv.includes("--dev");
let nextId = 0;
let session;
let protocol = "2025-03-26";
async function rpc(method, params, notification = false) {
  const body = { jsonrpc: "2.0", method, ...(notification ? {} : { id: ++nextId }), ...(params ? { params } : {}) };
  const headers = { "content-type": "application/json", accept: "application/json, text/event-stream" };
  if (session) headers["mcp-session-id"] = session;
  if (method !== "initialize") headers["mcp-protocol-version"] = protocol;
  const response = await fetch(`${base}/mcp`, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(30_000) });
  assert.ok(response.ok, `${method}: HTTP ${response.status}: ${await (!response.ok ? response.text() : Promise.resolve(""))}`);
  session = response.headers.get("mcp-session-id") || session;
  const text = await response.text();
  if (notification) return;
  const messages = response.headers.get("content-type")?.includes("text/event-stream")
    ? text.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => JSON.parse(line.slice(5).trim()))
    : [JSON.parse(text)];
  const message = messages.find((item) => item.id === body.id);
  assert.ok(message, `${method}: missing JSON-RPC response`);
  assert.ok(!message.error, `${method}: ${JSON.stringify(message.error)}`);
  return message.result;
}
async function tool(name, args) {
  const result = await rpc("tools/call", { name, arguments: args });
  assert.ok(!result.isError, `${name}: ${JSON.stringify(result.content)}`);
  return result.content.filter((item) => item.type === "text").map((item) => item.text).join("\n");
}
async function get(path, expected) {
  const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(30_000) });
  assert.ok(response.ok, `${path}: HTTP ${response.status}`);
  const text = await response.text();
  assert.match(text, expected, path);
  return text;
}

try {
  await get("/", /SmartPi Code Documentation/);
  await get("/agent-access.md", /search_docs/);
  const changelogHtml = await get("/changelog", /Changelog/);
  const changelogMarkdown = await get("/changelog.md", /Changelog/);
  // Blume emits LLM index files during build; its dev server exposes pages and MCP.
  if (!development) {
    await get("/llms.txt", /esp32/);
    await get("/llms-full.txt", /GPIO48/);
  }
  const init = await rpc("initialize", { protocolVersion: protocol, capabilities: {}, clientInfo: { name: "documentation-smoke", version: "1.0.0" } });
  assert.ok(init.capabilities.tools, "MCP tools capability missing");
  assert.equal(init.serverInfo.name, "smartpi-code-documentation", "MCP server name");
  protocol = init.protocolVersion;
  await rpc("notifications/initialized", undefined, true);
  const { tools } = await rpc("tools/list");
  for (const name of ["list_pages", "search_docs", "get_page", "get_navigation"]) {
    assert.ok(tools.some((item) => item.name === name), `Missing tool ${name}`);
  }
  for (const module of loadModules()) {
    const pages = JSON.parse(await tool("list_pages", { contentTypes: ["knowledge"], filters: { module: module.id } }));
    assert.ok(pages.some((page) => page.route === `/${module.id}`), `Missing module overview: ${module.id}`);
    assert.ok(pages.every((page) => page.facets.module === module.id), "Module filter leaked");
  }
  const filtered = JSON.parse(await tool("list_pages", {
    filters: { module: "esp32", framework: "esp-idf", sdkVersion: "v5.5.4", reviewStatus: "source-checked" },
  }));
  assert.ok(filtered.length > 0, "No version-filtered ESP-IDF pages");
  assert.ok(filtered.every((page) => page.facets.framework === "esp-idf" && page.facets.sdkVersion === "v5.5.4"), "Version/framework filters leaked");
  assert.deepEqual(JSON.parse(await tool("list_pages", { filters: { module: "absent-module" } })), []);
  const hits = JSON.parse(await tool("search_docs", { query: "GPIO48", filters: { module: "esp32", chip: "esp32-s3" }, limit: 5 }));
  assert.ok(hits.length > 0 && hits.every((hit) => hit.facets.module === "esp32" && hit.facets.chip === "esp32-s3"), "Search/filter failed");
  const chineseHits = JSON.parse(await tool("search_docs", { query: "板卡", filters: { module: "esp32" }, limit: 5 }));
  assert.ok(chineseHits.length > 0, "Chinese search failed");
  const markdown = await tool("get_page", { route: "/esp32/boards/third-party-esp32-s3" });
  assert.match(markdown, /GPIO48/);
  assert.match(markdown, /local-note/);
  assert.match(await tool("get_navigation", {}), /esp32/);

  const releases = JSON.parse(await tool("list_pages", { contentTypes: ["changelog"] }));
  assert.ok(releases.length > 0, "No GitHub releases imported; inspect API warnings and cached source data");
  assert.ok(releases.every((page) => page.contentType === "changelog" && page.route.startsWith("/changelog/")), "Release content type or route leaked");
  assert.ok(releases.every((page) => !page.facets?.module && !page.facets?.reviewStatus), "Release records must not claim chip review facets");
  // GitHub release lastModified is its publication date; list_pages itself sorts by route.
  assert.ok(releases.every((page) => Number.isFinite(Date.parse(page.lastModified))), "Release publication date missing");
  releases.sort((a, b) => Date.parse(b.lastModified) - Date.parse(a.lastModified));
  const expectedVersion = process.env.DOCS_EXPECT_RELEASE?.replace(/^[vV]/, "");
  let release;
  let releaseMarkdown;
  for (const page of releases) {
    const markdown = await tool("get_page", { route: page.route });
    if (!expectedVersion || matter(markdown).data.changelog?.version === expectedVersion) {
      release = page;
      releaseMarkdown = markdown;
      break;
    }
  }
  assert.ok(release, `Expected release ${process.env.DOCS_EXPECT_RELEASE} was not imported; cached data may be stale`);
  assert.ok(changelogHtml.includes(release.route), "Timeline HTML is missing release link");
  assert.ok(changelogMarkdown.includes(release.route), "Timeline Markdown is missing release link");
  assert.ok((await tool("get_page", { route: "/changelog" })).includes(release.route), "MCP timeline is missing release link");
  const metadata = matter(releaseMarkdown).data;
  assert.equal(metadata.type, "changelog");
  assert.ok(metadata.changelog?.version, "Release tag missing from page metadata");
  assert.equal(metadata.changelog.category, "Release", "Draft or prerelease imported");
  assert.ok(matter(releaseMarkdown).content.trim(), "Release notes are empty");
  const rawRelease = await get(`${release.route}.md`, /changelog/);
  assert.equal(matter(rawRelease).data.changelog?.version, metadata.changelog.version, "HTTP and MCP release tags disagree");
  const releaseHtml = await get(release.route, /SmartPi Code Documentation/);
  const releaseSidebar = releaseHtml.match(/<aside\b(?=[^>]*\bdata-blume-nav-drawer\b)[^>]*>([\s\S]*?)<\/aside>/)?.[1] ?? "";
  assert.ok(releaseSidebar.includes(`href="${release.route}"`), "Release sidebar is missing its version entry");
  assert.ok(!releaseSidebar.includes('href="/getting-started"') && !releaseSidebar.includes('href="/esp32/versions"'), "Release sidebar fell back to the documentation tree");
  const releaseHits = JSON.parse(await tool("search_docs", { query: `${release.title} ${metadata.changelog.version}`, contentTypes: ["changelog"], limit: 20 }));
  assert.ok(releaseHits.some((hit) => hit.route === release.route) && releaseHits.every((hit) => hit.contentType === "changelog"), "Release search did not return the selected release");
  assert.deepEqual(JSON.parse(await tool("list_pages", { contentTypes: ["changelog"], filters: { module: "esp32" } })), [], "Chip facets leaked into releases");
  if (!development) {
    assert.ok((await get("/llms.txt", /changelog/)).includes(release.route), "Release missing from LLM index");
    assert.ok((await get("/llms-full.txt", /changelog/)).includes(release.title), "Release missing from full LLM document");
  }
  if (!development && process.env.DOCS_SITE_URL) {
    const rss = await get("/changelog/rss.xml", /<rss[\s>]/);
    // Blume's default feed retains the newest 50 releases; an explicitly selected old tag may be outside it.
    const rssRelease = releases.indexOf(release) < 50 ? release : releases[0];
    const releaseUrl = `${process.env.DOCS_SITE_URL.replace(/\/$/, "")}${rssRelease.route}`;
    assert.ok(rss.includes(releaseUrl), "RSS is missing recent release link for configured site URL");
  }
  console.log(`Smoke passed: pages, Markdown, ${development ? "dev mode (LLM index files require build)" : "LLM index files"}, 4 MCP tools, module/framework/version/chip filters, Chinese search, GitHub release timeline and entries${process.env.DOCS_SITE_URL && !development ? ", RSS" : ""} (${base}).`);
} catch (error) {
  console.error(error.stack || error.message);
  process.exitCode = 1;
}
