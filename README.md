## wx-minify
一个用于压缩微信小程序体积的工具，在最大限度维持原代码逻辑的基础上进行代码压缩，实现体积压缩

支持 JS、WXML、WXSS 的压缩；提供命令行与程序化两种使用方式。

### 功能概述
- JS：使用 esbuild 压缩（不打包，仅压缩）。
- WXML：可选结构压，并支持基于 WXML/WXSS 交集的类名映射压缩。
- WXSS：使用 postcss压缩，类名重写。
- 其他文件：按原路径复制到 dist。

### 安装
```
npm i wx-minify
```

### 使用方式一：命令行
在project.config.json同级目录下运行即可
```
npx wx-minify
```
脚手架会自动寻找project.config.json中的miniprogramRoot字段做压缩处理

### 使用方式而：命令行指定目录
```
npx wx-minify --root=example/main --out=example/dist
```
- `--root`：要处理的根目录；不传则读取当前目录下 `project.config.json` 的 `miniprogramRoot`。
- `--out`：输出目录；默认与 `miniprogramRoot` 同级的 `dist`。

### 使用方式三：程序化 API
```javascript
import { build } from 'wx-minify';

await build({
  root: 'example/main',
  out: 'example/dist',
  skipJsPath: [],
});
```
> 如果项目中有使用miniprogram_npm，建议将npm路径加入skipJsPath跳过压缩，避免引发未知问题

### 产物与效果
- 输出目录结构与源文件相对路径一致（例如 `example/main/pages/x` -> `example/dist/pages/x`）。
- 无匹配规则或被跳过的文件将直接复制到 `dist`。

压缩前后效果对比
| 类型 | 压缩前 | 压缩后 |
| -----|-----| ----- |
| 整包| 7.55M | 5.36M | 
| 主包| 2.57M | 1.68M | 

### 最后
- 暂不支持第三方如uni框架等，仅支持小程序原生压缩
- 如需更细粒度控制，欢迎在 Issue 中交流与 PR。
