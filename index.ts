// build.js
import  esbuild from 'esbuild'
import { sync } from 'glob';
import { emptyDirSync, ensureDirSync, copyFileSync } from 'fs-extra';
import path from 'path';

const srcDir = 'example/main';
const outDir = 'example/dist';

// 1. 清空 dist
emptyDirSync(outDir);

// 2. 处理 JS 文件
const jsFiles = sync(`${srcDir}/**/*.js`, { nodir: true });

for (const file of jsFiles) {
  const relativePath = path.relative(srcDir, file);
  const outFile = path.join(outDir, relativePath);

  ensureDirSync(path.dirname(outFile));

  esbuild.buildSync({
    entryPoints: [file],
    outfile: outFile,
    bundle: false,      // 不打包
    minify: true,       // 压缩
    sourcemap: false,
    target: 'es2018',
  });

  console.log(`✅ JS 压缩完成：${relativePath}`);
}

// 3. 复制非 JS 文件
const otherFiles = sync(`${srcDir}/**/*`, {
  nodir: true,
  ignore: [`${srcDir}/**/*.js`],
});

for (const file of otherFiles) {
  const relativePath = path.relative(srcDir, file);
  const outFile = path.join(outDir, relativePath);

  ensureDirSync(path.dirname(outFile));
  copyFileSync(file, outFile);
  console.log(`📦 已复制：${relativePath}`);
}

console.log('🎉 构建完成！');

const sayName = function () {
  console.log('name')
}
export {
  sayName
}