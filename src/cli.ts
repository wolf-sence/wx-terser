#!/usr/bin/env node
import { build } from './index';

async function main() {
  const args = process.argv.slice(2);
  const opts: any = {};
  // Flags: --no-css, --blank, --skipJsPath=a,b --skinCssPath=a,b --root= --out=
  for (const a of args) {
    if (a === '--no-css') opts.useCssTerser = false;
    else if (a === '--blank') opts.useBlankTerser = true;
    else if (a.startsWith('--skipJsPath=')) opts.skipJsPath = a.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--skinCssPath=')) opts.skinCssPath = a.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--root=')) opts.root = a.split('=')[1];
    else if (a.startsWith('--out=')) opts.out = a.split('=')[1];
  }

  await build({
    root: opts.root,
    out: opts.out,
    useCssTerser: opts.useCssTerser,
    useBlankTerser: opts.useBlankTerser,
    skinCssPath: opts.skinCssPath,
    skipJsPath: opts.skipJsPath,
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
