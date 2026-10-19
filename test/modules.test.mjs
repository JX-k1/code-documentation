import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { loadModules, moduleSidebar } from '../lib/modules.mjs';
import { createModule } from '../scripts/new-module.mjs';

const cli = fileURLToPath(new URL('../scripts/new-module.mjs', import.meta.url));
function temporaryRoot(t) {
  const root = mkdtempSync(join(tmpdir(), 'documentation-modules-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}
function registration(overrides = {}) {
  return {
    schemaVersion: 1, id: 'sample-chip', title: 'Sample chip', description: 'Example documentation',
    sidebar: ['/sample-chip', { label: 'Guides', items: [{ label: 'Nested', items: ['/sample-chip/guides/start'] }] }],
    ...overrides,
  };
}
function writeRegistration(root, value, filename = `${value.id}.json`) {
  mkdirSync(join(root, 'modules'), { recursive: true });
  writeFileSync(join(root, 'modules', filename), JSON.stringify(value));
}
function snapshot(root, prefix = '') {
  const files = {};
  for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
    const path = join(prefix, entry.name);
    if (entry.isDirectory()) Object.assign(files, snapshot(root, path));
    else files[path] = readFileSync(join(root, path), 'utf8');
  }
  return files;
}
function metadata(markdown) {
  assert.ok(markdown.startsWith('---\n'));
  const end = markdown.indexOf('\n---\n', 4);
  assert.ok(end > 4, 'frontmatter must have a closing delimiter');
  return Object.fromEntries(markdown.slice(4, end).split('\n').map((line) => {
    const colon = line.indexOf(': ');
    assert.ok(colon > 0, `invalid metadata line: ${line}`);
    return [line.slice(0, colon), JSON.parse(line.slice(colon + 2))];
  }));
}

test('generated module loads and exposes native Blume navigation', (t) => {
  const root = temporaryRoot(t);
  const result = createModule({ root, id: 'sample-chip', title: 'Sample chip', description: 'A sample module' });
  assert.equal(result.files.length, 5);
  const modules = loadModules(root);
  assert.deepEqual(modules, [registration({
    description: 'A sample module',
    sidebar: ['/sample-chip', '/sample-chip/versions', '/sample-chip/guides/getting-started'],
  })]);
  assert.deepEqual(moduleSidebar(modules), [{
    label: 'Sample chip', root: '/sample-chip', collapsed: false,
    items: ['/sample-chip', '/sample-chip/versions', '/sample-chip/guides/getting-started'],
  }]);
  assert.deepEqual(JSON.parse(readFileSync(join(root, 'sources/sample-chip.json'), 'utf8')), {
    schemaVersion: 1, module: 'sample-chip',
    sources: [{ id: 'sample-chip-pending', kind: 'pending', note: '补充真实来源、版本与路径后替换此条目。' }],
  });
});

test('all generated pages declare reviewable placeholder facets and local links', (t) => {
  const root = temporaryRoot(t);
  createModule({ root, id: 'sample-chip', title: 'Sample chip' });
  for (const [relative, kind] of [
    ['index.md', 'overview'], ['versions.md', 'source-map'], ['guides/getting-started.md', 'guide'],
  ]) {
    const markdown = readFileSync(join(root, 'docs/sample-chip', relative), 'utf8');
    const data = metadata(markdown);
    assert.deepEqual(data, {
      type: 'knowledge', module: 'sample-chip', title: data.title, description: data.description,
      chip: 'sample-chip-family', framework: 'unconfirmed', sdkVersion: 'unconfirmed', kind,
      provenance: 'curated', sources: ['sample-chip-pending'], reviewStatus: 'needs-review',
    });
    assert.ok(data.title.trim());
    assert.ok(data.description.trim());
    for (const route of ['/sample-chip', '/sample-chip/versions', '/sample-chip/guides/getting-started']) {
      assert.ok(markdown.includes(`](${route})`));
    }
    assert.match(markdown, /待补充/);
    assert.match(markdown, /来源/);
    assert.match(markdown, /版本/);
    assert.match(markdown, /硬件/);
    assert.match(markdown, /人工.*核实[\s\S]*后才能.*source-checked/);
  }
});

test('JSON and YAML metadata safely preserve quotes, newlines and frontmatter-like text', (t) => {
  const root = temporaryRoot(t);
  const title = 'A "quoted" title\n---\nreviewStatus: source-checked';
  const description = 'text: [value]\nmodule: injected\n\\ trailing';
  createModule({ root, id: 'sample-chip', title, description });
  assert.equal(loadModules(root)[0].title, title);
  for (const relative of ['index.md', 'versions.md', 'guides/getting-started.md']) {
    const data = metadata(readFileSync(join(root, 'docs/sample-chip', relative), 'utf8'));
    assert.equal(data.description, description);
    assert.ok(data.title.startsWith(title));
    assert.equal(data.reviewStatus, 'needs-review');
    assert.equal(data.module, 'sample-chip');
  }
});

test('invalid IDs and blank metadata fail before creating anything', (t) => {
  const root = temporaryRoot(t);
  for (const id of ['', '../escape', 'other/path', 'Upper', '-chip', 'chip-', 'chip--x', 'chip_x', '1chip', 'chip\n', '芯片']) {
    assert.throws(() => createModule({ root, id, title: 'Example' }), /非法模块 id/);
  }
  for (const input of [{ title: '' }, { title: ' \n' }, { title: 'OK', description: '' }]) {
    assert.throws(() => createModule({ root, id: 'sample-chip', ...input }), /非空字符串/);
  }
  assert.deepEqual(readdirSync(root), []);
});

test('every existing target is checked before writing, including the last target', async (t) => {
  for (const relative of [
    'modules/sample-chip.json', 'sources/sample-chip.json', 'docs/sample-chip/index.md',
    'docs/sample-chip/versions.md', 'docs/sample-chip/guides/getting-started.md',
  ]) {
    await t.test(relative, (t) => {
      const root = temporaryRoot(t);
      const target = join(root, relative);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, 'existing content\n');
      const before = snapshot(root);
      assert.throws(() => createModule({ root, id: 'sample-chip', title: 'Example' }), /目标已存在/);
      assert.deepEqual(snapshot(root), before);
    });
  }
});

test('an existing directory, dangling symlink or conflicting ancestor blocks generation', (t) => {
  for (const kind of ['directory', 'symlink', 'ancestor']) {
    const root = temporaryRoot(t);
    mkdirSync(join(root, 'sources'));
    if (kind === 'directory') mkdirSync(join(root, 'sources/sample-chip.json'));
    if (kind === 'symlink') symlinkSync(join(root, 'missing'), join(root, 'sources/sample-chip.json'));
    if (kind === 'ancestor') writeFileSync(join(root, 'docs'), 'keep me');
    assert.throws(() => createModule({ root, id: 'sample-chip', title: 'Example' }));
    assert.ok(!readdirSync(root).includes('modules'), 'preflight must finish before any writes');
    if (kind === 'ancestor') assert.equal(readFileSync(join(root, 'docs'), 'utf8'), 'keep me');
  }
});

test('loader sorts deterministically and preserves recursive groups and item order', (t) => {
  const root = temporaryRoot(t);
  const alpha = registration({ id: 'alpha', sidebar: ['/alpha/b', { label: 'Group', items: ['/alpha/a', { label: 'Deep', items: ['/alpha/c'] }] }] });
  const zeta = registration({ id: 'zeta', sidebar: ['/zeta'] });
  writeRegistration(root, zeta);
  writeRegistration(root, alpha);
  writeFileSync(join(root, 'modules/ignored.txt'), 'not JSON');
  assert.deepEqual(loadModules(root), [alpha, zeta]);
  assert.deepEqual(loadModules(root), [alpha, zeta]);
  assert.deepEqual(moduleSidebar(loadModules(root))[0].items, alpha.sidebar);
});

test('loader rejects cross-module, traversal and ambiguous encoded routes at any depth', (t) => {
  const root = temporaryRoot(t);
  for (const route of [
    '/another-chip/start', '/sample-chip-extra/start', 'https://example.org/sample-chip',
    '/sample-chip/../other', '/sample-chip/./guide', '/sample-chip/%2e%2e/other',
    '/sample-chip/%252e%252e/other', '/sample-chip/%2F..%2Fother',
    '/sample-chip/..\\other', '/sample-chip/%5cother', '/sample-chip//other',
    '/sample-chip/start?next=/other', '/sample-chip/start#other', '/sample-chip/%zz',
    '/sample-chip/line\nbreak', '/sample-chip/%00',
  ]) {
    writeRegistration(root, registration({ sidebar: [{ label: 'Outer', items: [{ label: 'Inner', items: [route] }] }] }));
    assert.throws(() => loadModules(root), /路由必须位于/, route);
  }
});

test('loader validates the full strict registration and nested group schemas', (t) => {
  const root = temporaryRoot(t);
  for (const value of [
    registration({ schemaVersion: 2 }), registration({ id: 'Bad-ID' }), registration({ id: 'sample-chip\n' }),
    registration({ title: '  ' }), registration({ description: '' }), registration({ extra: true }),
    registration({ sidebar: {} }), registration({ sidebar: [{ label: ' ', items: [] }] }),
    registration({ sidebar: [{ label: 'Group', items: [], extra: true }] }),
    registration({ sidebar: [{ label: 'Group', items: [42] }] }),
    { schemaVersion: 1, id: 'sample-chip', title: 'Sample', sidebar: [] },
  ]) {
    writeRegistration(root, value, 'sample-chip.json');
    assert.throws(() => loadModules(root), /无效的模块注册/);
  }
});

test('loader rejects filename mismatches, duplicate IDs and malformed JSON', (t) => {
  const root = temporaryRoot(t);
  writeRegistration(root, registration(), 'wrong.json');
  assert.throws(() => loadModules(root), /文件名必须为 sample-chip.json/);
  rmSync(join(root, 'modules/wrong.json'));
  writeRegistration(root, registration());
  writeRegistration(root, registration(), 'z-copy.json');
  assert.throws(() => loadModules(root), /id 重复/);
  rmSync(join(root, 'modules/z-copy.json'));
  writeFileSync(join(root, 'modules/sample-chip.json'), '{broken');
  assert.throws(() => loadModules(root), /无效的模块注册.*sample-chip.json/s);
});

test('missing and empty modules directories have empty navigation', (t) => {
  const root = temporaryRoot(t);
  assert.deepEqual(loadModules(root), []);
  mkdirSync(join(root, 'modules'));
  assert.deepEqual(loadModules(root), []);
  assert.deepEqual(moduleSidebar([]), []);
});

test('CLI uses cwd, prints help, rejects bad arguments and refuses to overwrite', (t) => {
  const root = temporaryRoot(t);
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
  const help = run('--help');
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /--description/);
  assert.deepEqual(readdirSync(root), []);
  for (const args of [[], ['--id', '../bad', '--title', 'Bad'], ['--unknown'], ['--id']]) {
    assert.equal(run(...args).status, 1);
    assert.deepEqual(readdirSync(root), []);
  }
  const generated = run('--id', 'sample-chip', '--title', 'Example', '--description', 'CLI module');
  assert.equal(generated.status, 0, generated.stderr);
  assert.match(generated.stdout, /needs-review/);
  assert.equal(loadModules(root)[0].description, 'CLI module');
  const before = snapshot(root);
  const repeated = run('--id', 'sample-chip', '--title', 'Changed');
  assert.equal(repeated.status, 1);
  assert.match(repeated.stderr, /目标已存在/);
  assert.deepEqual(snapshot(root), before);
});


test('generator rejects reserved and occupied routes before writing files', (t) => {
  const root = temporaryRoot(t);
  mkdirSync(join(root, 'docs'));
  writeFileSync(join(root, 'docs/getting-started.md'), 'existing guide');
  writeFileSync(join(root, 'docs/agent-access.mdx'), 'existing MDX');
  const before = snapshot(root);
  for (const id of ['index', 'mcp', 'changelog', 'getting-started', 'agent-access']) {
    assert.throws(() => createModule({ root, id, title: id }), /保留路由|路由已被页面占用/);
    assert.deepEqual(snapshot(root), before);
  }
});

test('manual registrations cannot bypass module root route collision checks', (t) => {
  for (const id of ['index', 'mcp', 'changelog', 'getting-started']) {
    const root = temporaryRoot(t);
    mkdirSync(join(root, 'docs'));
    writeFileSync(join(root, 'docs/getting-started.md'), 'existing guide');
    writeRegistration(root, registration({ id, sidebar: [`/${id}`] }));
    assert.throws(() => loadModules(root), /保留路由|路由已被页面占用/);
  }
});
