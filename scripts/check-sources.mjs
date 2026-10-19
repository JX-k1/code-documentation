import { readdirSync, readFileSync, existsSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { dirname, resolve, relative, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { z } from "zod";
import { loadModules } from "../lib/modules.mjs";
import { documentMetadata } from "../lib/content-schema.mjs";

const relativePath = z.string().min(1).refine(
  (value) => !isAbsolute(value) && !value.includes("\\") && !value.split("/").includes(".."),
  "Use a relative path without parent traversal",
);
const sourceSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    id: z.string().min(1), kind: z.literal("git"), repository: z.url(), localPath: relativePath,
    ref: z.string().regex(/^[a-f0-9]{40}$/), version: z.string().optional(),
    paths: z.array(relativePath).min(1), note: z.string().optional(),
  }),
  z.strictObject({
    id: z.string().min(1), kind: z.literal("local"), localPath: relativePath,
    sha256: z.string().regex(/^[a-f0-9]{64}$/), note: z.string().min(1),
  }),
  z.strictObject({ id: z.string().min(1), kind: z.literal("pending"), note: z.string().min(1) }),
]);
const manifestSchema = z.strictObject({
  schemaVersion: z.literal(1), module: z.string().min(1), sources: z.array(sourceSchema).min(1),
});
const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const path = resolve(directory, entry.name);
  return entry.isDirectory() ? walk(path) : /\.mdx?$/.test(entry.name) ? [path] : [];
});

function containedPath(root, child) {
  const path = resolve(root, child);
  const within = (candidate) => {
    const rel = relative(realpathSync(root), candidate);
    return rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
  };
  if (!existsSync(path)) throw new Error(`Source path does not exist: ${path}`);
  if (!within(realpathSync(path))) throw new Error(`Source path escapes its root: ${path}`);
  return path;
}

export function checkProject({ root, local = false, referenceRoot } = {}) {
  root = resolve(root || dirname(fileURLToPath(new URL("../package.json", import.meta.url))));
  referenceRoot = resolve(referenceRoot || process.env.REFERENCE_CODE_ROOT || resolve(root, "../AutoCode/dev/reference-code"));
  const modules = loadModules(root);
  const manifests = new Map();
  let sourceCount = 0;
  const warnings = [];
  for (const module of modules) {
    const path = resolve(root, "sources", `${module.id}.json`);
    const manifest = manifestSchema.parse(JSON.parse(readFileSync(path, "utf8")));
    if (manifest.module !== module.id) throw new Error(`Source module mismatch: ${path}`);
    const sources = new Map();
    for (const source of manifest.sources) {
      if (sources.has(source.id)) throw new Error(`Duplicate source ${module.id}/${source.id}`);
      sources.set(source.id, source);
      sourceCount++;
      if (source.kind === "pending") {
        warnings.push(`${module.id}/${source.id}: pending source; dependent pages must remain needs-review`);
        continue;
      }
      if (!local) continue;
      const sourcePath = containedPath(referenceRoot, source.localPath);
      if (source.kind === "git") {
        const head = execFileSync("git", ["-C", sourcePath, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
        if (head !== source.ref) throw new Error(`Source revision changed: ${source.id}: expected ${source.ref}, got ${head}`);
        for (const entry of source.paths) containedPath(sourcePath, entry);
      } else {
        const hash = createHash("sha256").update(readFileSync(sourcePath)).digest("hex");
        if (hash !== source.sha256) throw new Error(`Local source changed: ${source.id}; review it before updating sha256`);
      }
    }
    manifests.set(module.id, sources);
  }
  for (const name of readdirSync(resolve(root, "sources"))) {
    if (name.endsWith(".json") && !manifests.has(name.slice(0, -5))) throw new Error(`Unregistered source manifest: ${name}`);
  }
  const pages = walk(resolve(root, "docs"));
  for (const path of pages) {
    const { data } = matter(readFileSync(path, "utf8"));
    const metadata = documentMetadata.parse(data);
    const rel = relative(resolve(root, "docs"), path);
    if (metadata.type === "doc") {
      if (rel.includes(sep)) throw new Error(`Site-level doc must live directly under docs/: ${rel}`);
      continue;
    }
    if (!rel.startsWith(`${metadata.module}${sep}`)) throw new Error(`Document module/path mismatch: ${rel}`);
    const sources = manifests.get(metadata.module);
    if (!sources) throw new Error(`Unregistered document module: ${metadata.module}`);
    for (const id of metadata.sources) {
      const source = sources.get(id);
      if (!source) throw new Error(`Unknown source ${id} in ${rel}`);
      if (source.kind === "pending" && metadata.reviewStatus === "source-checked") {
        throw new Error(`Pending source cannot be source-checked: ${rel}`);
      }
    }
  }
  return { modules: modules.length, sources: sourceCount, pages: pages.length, local, warnings };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args.some((arg) => arg !== "--local")) throw new Error("Usage: node scripts/check-sources.mjs [--local]");
    const result = checkProject({ local: args.includes("--local") });
    for (const warning of result.warnings) console.warn(`WARN ${warning}`);
    console.log(`Checked ${result.modules} modules, ${result.sources} sources, ${result.pages} pages${result.local ? " and local references" : " (manifest/metadata only)"}.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
