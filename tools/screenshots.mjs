#!/usr/bin/env node
// Transparent PNG previews of decorations for the README:
//   docs/decorations/<id>.png   at 2× the design size
//
//   npm run screenshots              every decoration
//   npm run screenshots -- <id> …    only some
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
mkdirSync(path('docs', 'decorations'), { recursive: true });

const browser = await chromium.launch(
  process.env.DESKDECOR_CHROME ? { executablePath: process.env.DESKDECOR_CHROME } : {},
);
try {
  for (const id of ids) {
    const { width, height } = DD.getDecoration(id).size;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    const url = `${pathToFileURL(path('web', 'decoration.html')).href}?id=${id}&transparent=1`;
    await page.goto(url);
    await page.waitForTimeout(1500); // let the animation settle
    await page.screenshot({ path: path('docs', 'decorations', `${id}.png`), omitBackground: true });
    await page.close();
    console.log(`✓ docs/decorations/${id}.png`);
  }
} finally {
  await browser.close();
}
