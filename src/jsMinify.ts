import esbuild from 'esbuild';
import path from 'path';
import { copyFile, writeFile } from './file';

export async function minifyJs(inputFile: string, outFile: string) {
  const res = await esbuild.build({
    entryPoints: [inputFile],
    outfile: outFile,
    bundle: false,
    minify: true,
    minifySyntax: false,
    sourcemap: false,
    target: 'es2018',
    platform: 'node',
    write: false,
    logLevel: 'error'
  });
  const out = res.outputFiles?.[0];
  if (!out) throw new Error('esbuild returned no output');
  await writeFile(outFile, out.text);
}

export async function copyJs(inputFile: string, outFile: string) {
  await copyFile(inputFile, outFile);
}

