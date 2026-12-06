#!/usr/bin/env node
// Images for the README, all rendered from the real code:
//   docs/decorations/<id>.png   transparent preview of each decoration (2× its design size)
//   docs/showcase-<lang>.jpg    decorations on a desktop (tools/showcase.html)
//   docs/gallery-<lang>.png     the gallery window
//
//   npm run screenshots              everything
//   npm run screenshots -- <id> …    only these decorations' previews
//
// Needs Playwright's Chromium once: npx playwright install chromium
// (or set DESKDECOR_CHROME to an installed Chrome / Edge).
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { decorationIds, loadProject, path } from './lib/project.mjs';

const only = process.argv.slice(2);
const DD = loadProject();
const ids = decorationIds().filter((id) => !only.length || only.includes(id));
const url = (...p) => pathToFileURL(path(...p)).href;
const LOCALES = { en: 'en-US', tr: 'tr-TR' };
mkdirSync(path('docs', 'decorations'), { recursive: true });

const browser = await chromium.launch(
  process.env.DESKDECOR_CHROME ? { executablePath: process.env.DESKDECOR_CHROME } : {},
);
try {
  // English labels in the previews, so the README tables match.
  const en = await browser.newContext({ locale: LOCALES.en });
  for (const id of ids) {
    const { width, height } = DD.getDecoration(id).size;
    const page = await en.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    await page.setViewportSize({ width, height });
    await page.goto(`${url('web', 'decoration.html')}?id=${id}&transparent=1`);
    await page.waitForTimeout(1500); // let the animation settle
    await page.screenshot({ path: path('docs', 'decorations', `${id}.png`), omitBackground: true });
    await page.close();
    console.log(`✓ docs/decorations/${id}.png`);
  }
  await en.close();

  if (!only.length) {
    for (const [lang, locale] of Object.entries(LOCALES)) {
      const ctx = await browser.newContext({ locale, viewport: { width: 1600, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(url('tools', 'showcase.html'));
      await page.waitForTimeout(2500);
      await page.screenshot({ path: path('docs', `showcase-${lang}.jpg`), type: 'jpeg', quality: 86 });
      console.log(`✓ docs/showcase-${lang}.jpg`);

      await page.setViewportSize({ width: 960, height: 640 });
      await page.goto(url('web', 'gallery.html'));
      await page.waitForTimeout(1500);
      // show the snow on the cases fully settled, not just starting to build up
      await page.evaluate(
        "document.getAnimations().forEach((a) => a.animationName === 'settle' && a.finish())",
      );
      await page.screenshot({ path: path('docs', `gallery-${lang}.png`) });
      console.log(`✓ docs/gallery-${lang}.png`);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
