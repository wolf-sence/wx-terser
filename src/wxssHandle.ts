import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';
import cssnano from 'cssnano';

export async function extractClassNamesFromWxss(content: string) {
  const root = await postcss().process(content, { from: undefined }).then((r) => r.root!);
  const set = new Set<string>();
  const processor = selectorParser((selectors) => {
    selectors.walkClasses((c) => set.add(c.value));
  });
  root.walkRules((rule) => {
    processor.processSync(rule.selector);
  });
  return set;
}

export async function replaceClassNamesInWxss(content: string, mapping: Map<string, string>) {
  if (mapping.size === 0) return content;
  const result = await postcss([
    {
      postcssPlugin: 'wx-minify-rename-classes',
      Once(root) {
        const processor = selectorParser((selectors) => {
          selectors.walkClasses((c) => {
            const to = mapping.get(c.value);
            if (to) c.value = to;
          });
        });
        root.walkRules((rule) => {
          rule.selector = processor.processSync(rule.selector);
        });
      },
    } as any,
    cssnano(),
  ]).process(content, { from: undefined });
  return result.css;
}
