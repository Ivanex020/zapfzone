// Captures real screenshots of the live ZAPFZONE web app for the website (assets/app/<lang>/<screen>.png).
// Usage: node tools/shots.mjs <outDir> <de|en|uk|ru>   (needs playwright; convert PNG → WebP 540 px wide afterwards)
// Re-run after app updates so the website always shows the current app.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || '.';
const lang = { de: 'Deutsch', en: 'English', uk: 'Українська', ru: 'Русский' }[process.argv[3] || 'de'];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await p.goto('https://ivanex020.github.io/zapfzone-app/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
await p.getByText(lang, { exact: true }).first().click().catch(() => {});
await p.waitForTimeout(500);
await p.fill('#obName', 'Lena').catch(() => {});
await p.check('#obAge').catch(() => {}); await p.check('#obTerms').catch(() => {});
await p.click('#obGo').catch(() => {});
await p.waitForTimeout(1500);
for (const v of ['home', 'shop', 'club', 'activities', 'cart']) {
  await p.evaluate(v => { try { closeSheet && closeSheet() } catch (e) {} go(v); window.scrollTo(0, 0) }, v);
  await p.waitForTimeout(1400);
  await p.screenshot({ path: `${out}/${v}.png` });
}
await p.evaluate(() => openFinder()); await p.waitForTimeout(1200);
await p.locator('#zfChips button').first().click().catch(() => {}); await p.waitForTimeout(3500);
await p.screenshot({ path: `${out}/finder.png` });
await b.close();
