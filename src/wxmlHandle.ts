import { parseDocument } from 'htmlparser2';
import { selectAll } from 'css-select';
import { minify } from 'html-minifier-terser';

export function extractClassNamesFromWxml(content: string) {
  const doc = parseDocument(content, { xmlMode: true, recognizeSelfClosing: true });
  const nodes = selectAll('[class]', doc);
  const set = new Set<string>();
  for (const node of nodes) {
    const cls = (node as any).attribs?.class || '';
    cls.split(/\s+/).filter(Boolean).forEach((c: string) => set.add(c));
  }
  return set;
}

export function replaceClassNamesInWxml(content: string, mapping: Map<string, string>) {
  if (mapping.size === 0) return content;
  return content.replace(/class\s*=\s*"([^"]*)"/g, (m, g1) => {
    const replaced = g1
      .split(/\s+/)
      .filter(Boolean)
      .map((c) => mapping.get(c) || c)
      .join(' ');
    return `class="${replaced}"`;
  });
}

export async function minifyWxml(content: string) {
  return minify(content, {
    collapseWhitespace: true,
    removeComments: true,
    removeEmptyAttributes: true,
    removeOptionalTags: false,
    keepClosingSlash: false,
    caseSensitive: true,
    minifyJS: false,
    minifyCSS: false,
    ignoreCustomFragments: [
      /\{\{[\s\S]*?\}\}/,
      /<input[\s\S]*?<\/input>/, // 自闭和标签在编译器不能省略关闭标签
      /<rich-text[\s\S]*?<\/rich-text>/, // 嵌套标签不处理
      /<wxs[\s\S]*?<\/wxs>/
    ],
  });
}
