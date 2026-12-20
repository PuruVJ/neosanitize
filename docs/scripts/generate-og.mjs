// Redraws docs/static/og.png, the card that shows when someone shares a link (1200×630),
// from the little page below, in headless Chromium. Edit and rerun:
//
//   node docs/scripts/generate-og.mjs        (or: pnpm --filter neosanitize-docs run og)
//
// Needs Playwright's Chromium once: `pnpm exec playwright-core install chromium`.
// The PNG is committed (CI doesn't redraw it).
import { writeFileSync, mkdtempSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// the page's own pieces: the fonts, and the light ground from the homepage
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const sans = here('../node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wdth-normal.woff2');
const mono = here('../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2');
const ground = here('../src/lib/art/hero-light-2880.webp');

const HTML = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  @font-face { font-family: S; src: url(file://${sans}); font-weight: 400 700; font-stretch: 75% 100%; }
  @font-face { font-family: M; src: url(file://${mono}); }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; }
  body { background: #f4f3ef; color: #0d0d0c; font-family: S; position: relative; overflow: hidden; }
  .frame { position: absolute; inset: 0; border: 1px solid #0d0d0c; }
  .labels { position: absolute; top: 34px; left: 48px; right: 48px; display: flex; justify-content: space-between;
    font: 17px M; color: #62615a; }
  h1 { position: absolute; top: 92px; left: 44px; font-stretch: 75%; font-weight: 700; font-size: 168px;
    line-height: .86; letter-spacing: -.045em; }
  .sub { position: absolute; top: 262px; left: 48px; font-stretch: 75%; font-weight: 700; font-size: 50px;
    letter-spacing: -.02em; color: #9b431d; }
  .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 300px;
    background: url(file://${ground}) 70% 100% / cover no-repeat; }
</style></head>
<body>
  <div class="labels"><span>neosanitize.puruvj.dev</span><span>zero dependencies · ~3 KB in the browser</span></div>
  <h1>neosanitize</h1>
  <div class="sub">Clean up HTML you didn't write.</div>
  <div class="ground"></div>
  <div class="frame"></div>
</body></html>`;

const tmp = join(mkdtempSync(join(tmpdir(), 'og-')), 'og.html');
writeFileSync(tmp, HTML);
const out = fileURLToPath(new URL('../static/og.png', import.meta.url));

const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(`file://${tmp}`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out });
await browser.close();

console.log('wrote', out, '(1200×630)');
