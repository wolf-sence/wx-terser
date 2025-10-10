import path from 'path';
import fs from 'fs';
import { ensureEmptyDir, readJSON, writeFile, copyFile, toDistPath, findFiles } from './file';
import { log, matchesAnyPrefix, mapFromIntersection } from './utils';
import { minifyJs, copyJs } from './jsMinify';
import { extractClassNamesFromWxml, replaceClassNamesInWxml, minifyWxml } from './wxmlHandle';
import { extractClassNamesFromWxss, replaceClassNamesInWxss } from './wxssHandle';

export interface ConfigOptions {
  root?: string; // rootDir to process
  out?: string; // dist output
  useCssTerser?: boolean; // rename classes across WXML/WXSS
  useBlankTerser?: boolean; // minify WXML structure
  skinCssPath?: string[]; // path prefixes to skip class rename
  skipJsPath?: string[]; // path prefixes to skip js minify
}

type GroupsByDir = Map<string, { wxmls: string[]; wxsss: string[] }>;

async function resolvePaths(opts: ConfigOptions) {
  if (opts.root) {
    const rootPath = path.resolve(opts.root);
    const distRoot = opts.out ? path.resolve(opts.out) : path.resolve(path.dirname(rootPath), 'dist');
    return { rootPath, distRoot };
  }
  const projectConfigPath = path.resolve('.', 'project.config.json');
  const projectConfig = await readJSON<{ miniprogramRoot: string }>(projectConfigPath);
  const { miniprogramRoot } = projectConfig;
  if (miniprogramRoot.includes('dist')) {
    throw new Error('miniprogramRoot路径请勿使用或者包含dist字符');
  } else if (!miniprogramRoot) {
    throw new Error('miniprogramRoot路径不能为空');
  }
  const rootPath = path.resolve(path.dirname(projectConfigPath), miniprogramRoot);
  const distRoot = opts.out ? path.resolve(opts.out) : path.resolve(path.dirname(rootPath), 'dist');
  return { rootPath, distRoot };
}

async function processJs(rootPath: string, distRoot: string, skipJsPath: string[]) {
  const jsFiles = await findFiles('**/*.js', { cwd: rootPath });
  for (const rel of jsFiles) {
    const abs = path.join(rootPath, rel);
    const out = toDistPath(rootPath, abs, distRoot);
    if (matchesAnyPrefix(rel, skipJsPath)) await copyJs(abs, out);
    else await minifyJs(abs, out);
  }
  return jsFiles.length;
}

async function groupByDir(rootPath: string): Promise<GroupsByDir> {
  const wxmlFiles = await findFiles('**/*.wxml', { cwd: rootPath });
  const wxssFiles = await findFiles('**/*.wxss', { cwd: rootPath });
  const byDir: GroupsByDir = new Map();
  for (const rel of wxmlFiles) {
    const dir = path.dirname(rel);
    const item = byDir.get(dir) || { wxmls: [], wxsss: [] };
    item.wxmls.push(path.join(rootPath, rel));
    byDir.set(dir, item);
  }
  for (const rel of wxssFiles) {
    const dir = path.dirname(rel);
    const item = byDir.get(dir) || { wxmls: [], wxsss: [] };
    item.wxsss.push(path.join(rootPath, rel));
    byDir.set(dir, item);
  }
  return byDir;
}

async function processTemplates(
  rootPath: string,
  distRoot: string,
  groups: GroupsByDir,
  useCssTerser: boolean,
  useBlankTerser: boolean,
  skinCssPath: string[]
) {
  for (const [dirRel, group] of groups) {
    const allowRename = useCssTerser && !matchesAnyPrefix(dirRel, skinCssPath);
    let mapping = new Map<string, string>();
    if (allowRename && group.wxmls.length && group.wxsss.length) {
      const wxmlUnion = new Set<string>();
      const wxssUnion = new Set<string>();
      for (const wxml of group.wxmls) {
        const content = await fs.promises.readFile(wxml, 'utf8');
        for (const c of extractClassNamesFromWxml(content)) wxmlUnion.add(c);
      }
      for (const wxss of group.wxsss) {
        const content = await fs.promises.readFile(wxss, 'utf8');
        for (const c of await extractClassNamesFromWxss(content)) wxssUnion.add(c);
      }
      mapping = mapFromIntersection(wxmlUnion, wxssUnion);
    }

    // WXML
    for (const wxml of group.wxmls) {
      let content = await fs.promises.readFile(wxml, 'utf8');
      if (mapping.size) content = replaceClassNamesInWxml(content, mapping);
      if (useBlankTerser) content = await minifyWxml(content);
      await writeFile(toDistPath(rootPath, wxml, distRoot), content);
    }
    // WXSS
    for (const wxss of group.wxsss) {
      const content = await fs.promises.readFile(wxss, 'utf8');
      const newContent = await replaceClassNamesInWxss(content, mapping);
      await writeFile(toDistPath(rootPath, wxss, distRoot), newContent);
    }
  }
}

async function copyOthers(rootPath: string, distRoot: string) {
  const others = await findFiles('**/*', { cwd: rootPath, ignore: ['**/*.js', '**/*.wxml', '**/*.wxss'] });
  for (const rel of others) {
    const abs = path.join(rootPath, rel);
    await copyFile(abs, toDistPath(rootPath, abs, distRoot));
  }
  return others.length;
}

export async function run(opts: ConfigOptions = {}) {
  const useCssTerser = opts.useCssTerser ?? false;
  const useBlankTerser = opts.useBlankTerser ?? false;
  const skinCssPath = opts.skinCssPath ?? [];
  const skipJsPath = opts.skipJsPath ?? [];

  const { rootPath, distRoot } = await resolvePaths(opts);
  await ensureEmptyDir(distRoot);
  log('rootPath:', rootPath, 'distRoot:', distRoot);

  const jsCount = await processJs(rootPath, distRoot, skipJsPath);
  const groups = await groupByDir(rootPath);
  await processTemplates(rootPath, distRoot, groups, useCssTerser, useBlankTerser, skinCssPath);
  const otherCount = await copyOthers(rootPath, distRoot);
  log(`JS文件处理数量: ${jsCount}`);
  log(`其他文件处理数量: ${otherCount}`);
  log('处理完成，请修改project.config.json中的miniprogramRoot路径为dist路径，然后重新打开');
}
