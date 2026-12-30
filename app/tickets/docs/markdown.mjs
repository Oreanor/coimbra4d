import MarkdownIt from 'markdown-it';
import { posix } from 'node:path';
import { mediaType, resolveLink } from './index.mjs';

const md = new MarkdownIt({ html: false, linkify: false });
export const escape = md.utils.escapeHtml;
// Older source tables use explicit anchors inside cells. Support only those
// empty anchors and line breaks, with raw HTML disabled for every other tag.
md.inline.ruler.before('html_inline', 'project_reference', (state, silent) => {
  if (state.src[state.pos] !== '<') return false;
  const match = /^(?:<a\s+(?:id|name)="([\p{L}\d_.:-]+)"\s*><\/a>|<br\s*\/?>)/iu.exec(
    state.src.slice(state.pos),
  );
  if (!match) return false;
  if (!silent) {
    if (match[1]) state.push('project_anchor', 'span', 0).content = match[1];
    else state.push('hardbreak', 'br', 0);
  }
  state.pos += match[0].length;
  return true;
});
md.renderer.rules.project_anchor = (tokens, i) => '<span id="' + escape(tokens[i].content) + '"></span>';
export const url = (path) => '/tickets/docs?page=' + encodeURIComponent(path);
const slug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\p{M} _-]/gu, '')
    .replace(/ /g, '-');
function target(href, path, docs, image) {
  if (!href || href.startsWith('//')) return null;
  if (href.startsWith('#')) return image ? null : href;
  if (/^https?:\/\//i.test(href)) return image ? null : href.replace(/^http:\/\/localhost:3100\//, '/');
  if (/^(mailto:|codex:\/\/threads\/)/i.test(href)) return image ? null : href;
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return null;
  if (!image && /^\/(tickets|status|catalog)(?:$|[?#/])/.test(href)) return href;
  const [base, anchor] = href.split('#');
  let file;
  try {
    file = resolveLink(path, base);
  } catch {
    return null;
  }
  if (mediaType(file))
    return docs.get(path)?.pictures?.has(file) ? '/tickets/docs?image=' + encodeURIComponent(file) : null;
  if (image) return null;
  if (!docs.has(file)) file = posix.join(file, 'README.md');
  if (docs.has(file)) return url(file) + (anchor ? '#' + anchor : '');
  return null;
}

md.renderer.rules.image = (tokens, i, options, env) => {
  const token = tokens[i],
    alt = escape(token.content);
  const src = target(token.attrGet('src'), env.path, env.docs, true);
  return src
    ? '<a href="' + escape(src) + '"><img loading="lazy" src="' + escape(src) + '" alt="' + alt + '"></a>'
    : alt;
};

export function render(source, path, docs) {
  const env = { path, docs },
    toc = [],
    ids = new Set();
  const tokens = md.parse(
    source.replace(/<!--[\s\S]*?-->/g, (s) => s.replace(/[^\n]/g, '')),
    env,
  );
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'paragraph_open' && !token.hidden && token.map)
      token.attrSet('id', 'L' + (token.map[0] + 1));
    if (token.type === 'heading_open') {
      const label = tokens[i + 1].children
        .filter((t) => t.type === 'text' || t.type === 'code_inline')
        .map((t) => t.content)
        .join('');
      const base = slug(label) || 'section';
      let id = base,
        n = 1;
      while (ids.has(id)) id = base + '-' + n++;
      ids.add(id);
      token.attrSet('id', id);
      if (token.tag === 'h2' || token.tag === 'h3' || (token.tag === 'h1' && i > 0))
        toc.push({ label, id, level: token.tag });
    }
    if (!token.children) continue;
    for (const link of token.children) {
      if (link.type !== 'link_open') continue;
      const href = link.attrGet('href');
      const to = target(href, path, docs, false);
      if (to) link.attrSet('href', to);
      else {
        link.attrs = [
          ['title', href || ''],
          ['class', 'reference'],
        ];
      }
    }
  }
  const html = md.renderer
    .render(tokens, md.options, env)
    .replaceAll('<table>', '<div class="table"><table>')
    .replaceAll('</table>', '</table></div>');
  return { html, toc };
}
