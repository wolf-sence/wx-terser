// tsdown.config.ts
import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts', 'src/cli.ts'],  // 入口文件，可以多个
  outDir: 'lib',
  format: ['esm', 'cjs'],    // 输出格式：ESM + CJS
  dts: true,                 // 生成类型声明
  clean: true,               // 构建前清空输出目录
  target: 'node18',          // 或根据你支持的 Node 版本
//   external: ['esbuild'],     // 把 esbuild 设为外部依赖，不打包进来（如果你希望用户安装 esbuild）
  minify: false,             // 是否压缩
  platform: 'node',
});
