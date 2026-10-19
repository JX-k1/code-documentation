#!/usr/bin/env node
import { closeSync, lstatSync, mkdirSync, openSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { assertModuleRouteAvailable } from '../lib/modules.mjs';

const idPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

function statIfExists(path) {
  try {
    return lstatSync(path);
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

function frontmatter(id, title, description, kind) {
  const metadata = {
    type: 'knowledge', module: id, title, description,
    chip: `${id}-family`, framework: 'unconfirmed', sdkVersion: 'unconfirmed',
    kind, provenance: 'curated', sources: [`${id}-pending`], reviewStatus: 'needs-review',
  };
  return `---\n${Object.entries(metadata).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n')}\n---\n\n`;
}

/** Create a documentation skeleton without replacing any existing target. */
export function createModule({ root = process.cwd(), id, title, description } = {}) {
  if (typeof id !== 'string' || !idPattern.test(id) || id !== id.trim()) {
    throw new Error('非法模块 id：须以小写字母开头，仅含小写字母、数字及单个连字符分隔的段');
  }
  if (typeof title !== 'string' || !title.trim()) throw new Error('title 必须是非空字符串');
  description ??= `待补充 ${title} 的真实来源、适用版本与硬件信息。`;
  if (typeof description !== 'string' || !description.trim()) {
    throw new Error('description 必须是非空字符串');
  }
  root = resolve(root);
  assertModuleRouteAvailable(root, id);
  const home = `/${id}`;
  const versions = `${home}/versions`;
  const guide = `${home}/guides/getting-started`;
  const links = `- [模块首页](${home})\n- [版本与来源地图](${versions})\n- [入门指南](${guide})\n`;
  const notice = '此页面是待补充的模板。尚未核实任何来源、SDK/框架版本、芯片型号、板卡硬件或引脚事实，请勿据此编写硬件相关实现。\n\n'
    + `请先替换 sources/${id}.json 中的 pending 条目，记录真实来源、版本和路径，并由人工逐项核实本文事实与来源的对应关系。完成核实后才能将 reviewStatus 标为 source-checked；在此之前保持 needs-review。\n\n`;
  const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
  const files = new Map([
    [join('modules', `${id}.json`), json({
      schemaVersion: 1, id, title, description, sidebar: [home, versions, guide],
    })],
    [join('sources', `${id}.json`), json({
      schemaVersion: 1, module: id,
      sources: [{ id: `${id}-pending`, kind: 'pending', note: '补充真实来源、版本与路径后替换此条目。' }],
    })],
    [join('docs', id, 'index.md'), frontmatter(id, title, description, 'overview')
      + `# ${title}\n\n${notice}## 待补充\n\n补充模块范围、真实资料入口、适用硬件与版本约束，并明确尚未确认的事实。\n\n${links}`],
    [join('docs', id, 'versions.md'), frontmatter(id, `${title}：版本与来源`, description, 'source-map')
      + `# 版本与来源地图（待补充）\n\n${notice}## 待核实的来源与版本\n\n记录官方仓库或文档地址、提交或发布版本、本地资料路径，以及各来源适用的芯片与板卡；当前均未确认。\n\n${links}`],
    [join('docs', id, 'guides', 'getting-started.md'), frontmatter(id, `${title}：入门指南`, description, 'guide')
      + `# 入门指南（待补充）\n\n${notice}## 待核实的环境与步骤\n\n确认真实来源、硬件型号、供电与引脚要求、SDK/框架版本及工具链后，再补充安装、构建、烧录和验证步骤。当前不提供未经核实的命令或硬件参数。\n\n${links}`],
  ]);
  // Check every file and ancestor before creating even the first directory.
  for (const relative of files.keys()) {
    const target = join(root, relative);
    if (statIfExists(target)) throw new Error(`目标已存在，拒绝覆盖: ${target}`);
    for (let parent = dirname(target); ; parent = dirname(parent)) {
      const stat = statIfExists(parent);
      if (stat && !stat.isDirectory()) throw new Error(`目标父路径不是目录: ${parent}`);
      if (parent === dirname(parent)) break;
    }
  }

  const createdFiles = [];
  const createdDirectories = [];
  function ensureDirectory(directory) {
    if (statIfExists(directory)) return;
    ensureDirectory(dirname(directory));
    try {
      mkdirSync(directory);
      createdDirectories.push(directory);
    } catch (error) {
      if (error.code !== 'EEXIST' || !lstatSync(directory).isDirectory()) throw error;
    }
  }
  try {
    for (const [relative, content] of files) {
      const target = join(root, relative);
      ensureDirectory(dirname(target));
      // Exclusive creation also protects files introduced after the preflight.
      const fd = openSync(target, 'wx');
      createdFiles.push(target);
      try {
        writeFileSync(fd, content, 'utf8');
      } finally {
        closeSync(fd);
      }
    }
  } catch (error) {
    for (const file of createdFiles.reverse()) {
      try { unlinkSync(file); } catch { /* Preserve the original failure. */ }
    }
    for (const directory of createdDirectories.reverse()) {
      try { rmdirSync(directory); } catch { /* Never remove a nonempty directory. */ }
    }
    throw error;
  }
  return { id, files: [...files.keys()].map((relative) => join(root, relative)) };
}

const help = `用法: node scripts/new-module.mjs --id <id> --title <title> [--description <description>]

在当前工作目录创建模块注册、来源清单和三篇待核实的文档模板。
已有目标会导致失败，文件不会被覆盖。

选项:
  --id           模块标识（小写字母、数字和连字符）
  --title        模块名称
  --description  模块描述（可选）
  --help         显示帮助
`;

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const { values } = parseArgs({
      options: {
        id: { type: 'string' }, title: { type: 'string' },
        description: { type: 'string' }, help: { type: 'boolean' },
      },
      strict: true, allowPositionals: false,
    });
    if (values.help) process.stdout.write(help);
    else {
      const result = createModule(values);
      process.stdout.write(`已创建模块 ${result.id}（${result.files.length} 个文件，needs-review）。\n`);
    }
  } catch (error) {
    process.stderr.write(`创建模块失败: ${error.message}\n`);
    process.exitCode = 1;
  }
}
