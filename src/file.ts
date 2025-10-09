import fs from 'fs';
import fse from 'fs-extra';
import path from 'path';
import { glob } from 'glob';

export async function readJSON<T = any>(p: string): Promise<T> {
  const s = await fs.promises.readFile(p, 'utf8');
  return JSON.parse(s) as T;
}

export async function writeFile(p: string, content: string | Buffer) {
  await fse.ensureDir(path.dirname(p));
  await fs.promises.writeFile(p, content);
}

export async function copyFile(src: string, dest: string) {
  await fse.ensureDir(path.dirname(dest));
  await fs.promises.copyFile(src, dest);
}

export async function findFiles(pattern: string, options: { cwd?: string; ignore?: string[] } = {}) {
  return glob(pattern, { cwd: options.cwd, nodir: true, ignore: options.ignore });
}

export function toDistPath(root: string, target: string, outRoot: string) {
  const rel = path.relative(root, target);
  return path.join(outRoot, rel);
}

export async function ensureEmptyDir(dir: string) {
  await fse.emptyDir(dir);
}


// console.log('---', findFiles('**/*.js', { cwd: '/Users/dutny/code/wps/wxminiprogram'}))