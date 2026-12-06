// Takes a screenshot of every tool's website and saves it to public/images/tools/<slug>.jpg
//
// One-time setup:   npm install        then        npx playwright install chromium
// Run:              npm run previews                 (only tools without an image yet)
//                   npm run previews -- --force      (redo all)
//                   npm run previews -- chatgpt elevenlabs   (only these tools, by name or slug)
//
// Then commit public/images/tools and push. The tool pages pick the images up automatically.

import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'images', 'tools');
const CONCURRENCY = 3;
const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter(a => !a.startsWith('--')).map(a => a.toLowerCase());

// Keep in sync with src/lib/slug.ts
const slugify = name =>
  name.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const source = readFileSync(join(root, 'src', 'constants.ts'), 'utf8');
const tools = [...source.matchAll(/name: "([^"]+)"[\s\S]*?url: "([^"]+)"/g)]
  .map(m => ({ name: m[1], url: m[2], slug: slugify(m[1]) }))
  .filter((t, i, all) => all.findIndex(o => o.slug === t.slug) === i);

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('Playwright is not installed. Run: npm install && npx playwright install chromium');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const queue = tools.filter(t => {
  if (only.length && !only.includes(t.slug) && !only.includes(t.name.toLowerCase())) return false;
  const file = join(outDir, `${t.slug}.jpg`);
  return force || !existsSync(file) || statSync(file).size === 0;
});
const total = queue.length;
console.log(`${total} of ${tools.length} tools to capture`);

const browser = await chromium.launch();
const failed = [];
let done = 0;

async function capture(tool) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  });
  const page = await context.newPage();
  try {
    await page.goto(tool.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    // Best effort: dismiss common cookie banners so they do not cover the page
    for (const label of ['Accept all', 'Accept All', 'Accept', 'I agree', 'Got it', 'Allow all']) {
      const btn = page.getByRole('button', { name: label, exact: true }).first();
      if (await btn.isVisible().catch(() => false)) { await btn.click().catch(() => {}); break; }
    }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: join(outDir, `${tool.slug}.jpg`), type: 'jpeg', quality: 72 });
    console.log(`[${++done}/${total}] ok      ${tool.name}`);
  } catch (err) {
    failed.push(tool.name);
    console.log(`[${++done}/${total}] FAILED  ${tool.name} (${String(err.message).split('\n')[0]})`);
  } finally {
    await context.close();
  }
}

const workers = Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length) await capture(queue.shift());
});
await Promise.all(workers);
await browser.close();

if (failed.length) console.log(`\nFailed (${failed.length}): ${failed.join(', ')}\nRe-run to retry them.`);
console.log('\nDone. Review the images in public/images/tools, then commit and push.');
