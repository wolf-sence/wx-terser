import path from 'path';

export function isSubPath(p: string, base: string) {
  const rel = path.relative(base, p);
  return !!rel && !rel.startsWith('..') && !path.isAbsolute(rel);
}

export function matchesAnyPrefix(target: string, prefixes: string[] = []) {
  return prefixes.some((p) => target === p || target.startsWith(p + '/'));
}

export function* shortNameGenerator() {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  let n = 0;
  while (true) {
    let x = n++;
    let s = '';
    do {
      s = chars[x % 26] + s;
      x = Math.floor(x / 26) - 1;
    } while (x >= 0);
    yield s;
  }
}

export function mapFromIntersection(a: Set<string>, b: Set<string>) {
  const inter: string[] = [];
  for (const v of a) if (b.has(v)) inter.push(v);
  const mapping = new Map<string, string>();
  const gen = shortNameGenerator();
  for (const name of inter) mapping.set(name, gen.next().value as string);
  return mapping;
}

export function normalizePagePath(p: string) {
  return p.replace(/^\/+|\/+$/g, '');
}

export function log(...args: any[]) {
  // eslint-disable-next-line no-console
  console.log('[wx-minify]', ...args);
}

