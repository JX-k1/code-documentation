import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const nonempty = z.string().refine((value) => value.trim().length > 0, '不能为空白');
const sidebarItem = z.lazy(() => z.union([
  nonempty,
  z.strictObject({ label: nonempty, items: z.array(sidebarItem) }),
]));

function isModuleRoute(route, id) {
  if (route !== `/${id}` && !route.startsWith(`/${id}/`)) return false;
  if (/[\\?#\s\u0000-\u001f\u007f]/u.test(route)) return false;
  return route.slice(1).split('/').every((segment, index, segments) => {
    // A trailing slash is harmless; internal empty segments and encoded URL
    // delimiters are not canonical document routes.
    if (!segment) return index === segments.length - 1;
    try {
      const decoded = decodeURIComponent(segment);
      return decoded !== '.' && decoded !== '..'
        && !/[/\\?#%\s\u0000-\u001f\u007f]/u.test(decoded);
    } catch {
      return false;
    }
  });
}

const moduleSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/)
    .refine((value) => value === value.trim(), 'id 不可包含空白'),
  title: nonempty,
  description: nonempty,
  sidebar: z.array(sidebarItem),
}).superRefine((module, ctx) => {
  function check(items, path) {
    items.forEach((item, index) => {
      const itemPath = [...path, index];
      if (typeof item === 'string') {
        if (!isModuleRoute(item, module.id)) {
          ctx.addIssue({
            code: 'custom', path: itemPath,
            message: `路由必须位于 /${module.id} 下，且不可包含路径遍历或 URL 分隔符`,
          });
        }
      } else {
        check(item.items, [...itemPath, 'items']);
      }
    });
  }
  check(module.sidebar, ['sidebar']);
});

/** Reject module roots that would collide with site pages or server routes. */
export function assertModuleRouteAvailable(root, id) {
  if (['index', 'mcp', 'changelog'].includes(id)) {
    throw new Error(`模块 id 使用了保留路由: ${id}`);
  }
  for (const extension of ['md', 'mdx']) {
    const page = join(root, 'docs', `${id}.${extension}`);
    if (existsSync(page)) throw new Error(`模块根路由已被页面占用: /${id} (${page})`);
  }
}

/** Load and validate module registrations in deterministic filename order. */
export function loadModules(root = projectRoot) {
  const directory = join(root, 'modules');
  let entries;
  try {
    entries = readdirSync(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const filenames = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => entry.name).sort();
  const ids = new Set();
  return filenames.map((filename) => {
    const file = join(directory, filename);
    let module;
    try {
      module = moduleSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
    } catch (error) {
      throw new Error(`无效的模块注册 ${file}: ${error.message}`, { cause: error });
    }
    if (ids.has(module.id)) throw new Error(`模块 id 重复: ${module.id} (${file})`);
    if (filename !== `${module.id}.json`) {
      throw new Error(`模块文件名必须为 ${module.id}.json: ${file}`);
    }
    assertModuleRouteAvailable(root, module.id);
    ids.add(module.id);
    return module;
  });
}

/** Adapt validated registrations to Blume's native navigation groups. */
export function moduleSidebar(modules) {
  return modules.map(({ id, title, sidebar }) => ({
    label: title,
    root: `/${id}`,
    collapsed: false,
    items: sidebar,
  }));
}
