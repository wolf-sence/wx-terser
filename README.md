## wx-minify / wx-terser
一个用于压缩微信小程序体积的工具，支持 JS、WXML、WXSS 的压缩；提供命令行与程序化两种使用方式。

### 功能概述
- JS：使用 esbuild 压缩（不打包，仅压缩）。
- WXML：可选结构压缩（html-minifier-terser），并支持基于 WXML/WXSS 交集的类名映射压缩。
- WXSS：使用 postcss + cssnano 压缩，类名按映射重写。
- 其他文件：按原路径复制到 dist。

### 安装
```
npm i wx-terser
```

### 使用方式一：命令行
```
npx wx-minify --root=example/main --out=example/dist
```
- `--root`：要处理的根目录；不传则读取当前目录下 `project.config.json` 的 `miniprogramRoot`。
- `--out`：输出目录；默认与 `miniprogramRoot` 同级的 `dist`。

### 使用方式二：程序化 API
```
import { build } from 'wx-terser';

await build({
  root: 'example/main',
  out: 'example/dist',
});
```

### 产物与效果
- 输出目录结构与源文件相对路径一致（例如 `example/main/pages/x` -> `example/dist/pages/x`）。
- 无匹配规则或被跳过的文件将直接复制到 `dist`。

### 提示
- `project.config.json` 的 `miniprogramRoot` 用于默认根目录定位。
- 如需更细粒度控制，欢迎在 Issue 中交流与 PR。
