// Runs after `vite build`. Writes a static HTML file per route (title, description,
// canonical, Open Graph, JSON-LD) so crawlers and link previews see real metadata
// without running JavaScript, and generates dist/sitemap.xml from the tool data.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const bundled = await build({
  stdin: {
    contents: `export * from './src/lib/seoPages'; export { TOOLS } from './src/constants'; export { slugify } from './src/lib/slug';`,
    resolveDir: root,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  logLevel: 'error',
});
const code = bundled.outputFiles[0].text;
const seo = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, STATIC_PAGES, toolMeta, websiteJsonLd, TOOLS, slugify } = seo;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

function render(meta, noscriptHtml = '') {
  const url = `${SITE_URL}${meta.path === '/' ? '' : meta.path}`;
  const image = `${SITE_URL}${meta.image || DEFAULT_OG_IMAGE}`;
  const tags = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="robots" content="${meta.noindex ? 'noindex, nofollow' : 'index, follow'}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...(meta.jsonLd || []).map(o => `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(meta.description)}" />`)
    .replace('</head>', `    ${tags}\n  </head>`);
  if (noscriptHtml) html = html.replace('<div id="root"></div>', `<noscript>${noscriptHtml}</noscript>\n    <div id="root"></div>`);
  return html;
}

function write(routePath, html) {
  const file = routePath === '/' ? join(dist, 'index.html') : join(dist, routePath, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const link = (href, text) => `<li><a href="${esc(href)}">${esc(text)}</a></li>`;
const pages = Object.values(STATIC_PAGES);

// Home gets a crawlable list of every tool page.
const homeNoscript =
  `<h1>${esc(STATIC_PAGES['/'].title)}</h1><p>${esc(STATIC_PAGES['/'].description)}</p>` +
  `<nav><ul>${pages.filter(p => !p.noindex).map(p => link(p.path, p.title)).join('')}</ul></nav>` +
  `<h2>All AI tools</h2><ul>${TOOLS.map(t => link(`/tool/${t.id}`, t.name)).join('')}</ul>`;

let count = 0;
for (const meta of pages) {
  const m = meta.path === '/' ? { ...meta, jsonLd: [websiteJsonLd()] } : meta;
  write(meta.path, render(m, meta.path === '/' ? homeNoscript : ''));
  count++;
}

for (const tool of TOOLS) {
  const hasPreview = existsSync(join(root, 'public', 'images', 'tools', `${slugify(tool.name)}.jpg`));
  const meta = toolMeta(tool, hasPreview);
  const related = TOOLS.filter(t => t.cat === tool.cat && t.id !== tool.id).slice(0, 6);
  const noscript =
    `<h1>${esc(tool.name)}</h1><p>${esc(tool.desc)}</p><p>Pricing: ${esc(tool.price)}. <a href="${esc(tool.url)}" rel="noopener noreferrer">Visit ${esc(tool.name)}</a></p>` +
    `<nav><a href="/">Home</a> · <a href="/browse">Browse tools</a></nav>` +
    (related.length ? `<h2>Similar tools</h2><ul>${related.map(t => link(`/tool/${t.id}`, t.name)).join('')}</ul>` : '');
  write(meta.path, render(meta, noscript));
  count++;
}

const today = new Date().toISOString().slice(0, 10);
const urls = [
  ...pages.filter(p => !p.noindex).map(p => ({ loc: p.path === '/' ? SITE_URL : SITE_URL + p.path, priority: p.path === '/' ? '1.0' : '0.8' })),
  ...TOOLS.map(t => ({ loc: `${SITE_URL}/tool/${t.id}`, priority: '0.6' })),
];
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`).join('\n') +
    `\n</urlset>\n`,
);
console.log(`prerender: wrote ${count} pages and a sitemap with ${urls.length} URLs`);
