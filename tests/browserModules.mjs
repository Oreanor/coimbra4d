// Browser modules use the @/ alias and omit extensions. Keep the same native
// TypeScript stripping as node --test wherever possible. Mixing different JS
// layouts for the same URL would make V8 coverage ranges incompatible.
import { registerHooks, stripTypeScriptTypes, createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extname } from 'node:path';

const root = new URL('../', import.meta.url);
const require = createRequire(import.meta.url);
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('@/')) specifier = new URL('src/' + specifier.slice(2), root).href;
    if (
      context.parentURL?.startsWith(root.href) &&
      !context.parentURL.includes('/node_modules/') &&
      (specifier.startsWith('.') || specifier.startsWith(root.href)) &&
      !extname(specifier)
    ) {
      for (const suffix of ['.ts', '.tsx', '/index.ts']) {
        const url = new URL(specifier + suffix, context.parentURL);
        if (existsSync(url)) return next(url.href, context);
      }
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith(root.href) && url.endsWith('.css')) {
      return {
        format: 'module',
        shortCircuit: true,
        source: 'export default new Proxy({}, {get: (_, name) => name})',
      };
    }
    if (!url.startsWith(root.href) || url.includes('/node_modules/') || !/\.tsx?$/.test(url)) {
      return next(url, context);
    }
    const fileName = fileURLToPath(url);
    const source = readFileSync(fileName, 'utf8');
    if (url.endsWith('.ts')) {
      try {
        return { format: 'module', shortCircuit: true, source: stripTypeScriptTypes(source) };
      } catch (error) {
        if (error.code !== 'ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX') throw error;
      }
    }
    // Only JSX and non-erasable syntax such as constructor parameter properties
    // need a compiler. Keep line mappings to the original source for c8.
    const ts = require('typescript');
    const { outputText } = ts.transpileModule(source, {
      fileName,
      compilerOptions: {
        target: ts.ScriptTarget.ESNext,
        module: ts.ModuleKind.ESNext,
        jsx: ts.JsxEmit.ReactJSX,
        inlineSourceMap: true,
        inlineSources: true,
      },
    });
    return { format: 'module', shortCircuit: true, source: outputText };
  },
});
