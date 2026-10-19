import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createModule } from "../scripts/new-module.mjs";
import { checkProject } from "../scripts/check-sources.mjs";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "docs-sources-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  createModule({ root, id: "sample-chip", title: "Sample Chip", description: "Test module" });
  return root;
}

test("generated module passes manifest checks with explicit pending-source warning", (t) => {
  const result = checkProject({ root: fixture(t) });
  assert.equal(result.modules, 1);
  assert.equal(result.sources, 1);
  assert.equal(result.pages, 3);
  assert.equal(result.warnings.length, 1);
});

test("pending source cannot be presented as source-checked", (t) => {
  const root = fixture(t);
  const file = join(root, "docs/sample-chip/index.md");
  writeFileSync(file, readFileSync(file, "utf8").replace("needs-review", "source-checked"));
  assert.throws(() => checkProject({ root }), /Pending source cannot be source-checked/);
});

test("document source IDs must exist in the owning module", (t) => {
  const root = fixture(t);
  const file = join(root, "docs/sample-chip/index.md");
  writeFileSync(file, readFileSync(file, "utf8").replace("sample-chip-pending", "unknown-source"));
  assert.throws(() => checkProject({ root }), /Unknown source/);
});

test("document module must match its directory", (t) => {
  const root = fixture(t);
  const file = join(root, "docs/sample-chip/index.md");
  writeFileSync(file, readFileSync(file, "utf8").replace(/module:.*\n/, "module: other-chip\n"));
  assert.throws(() => checkProject({ root }), /module\/path mismatch/);
});
