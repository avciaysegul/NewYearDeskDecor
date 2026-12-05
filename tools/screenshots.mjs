#!/usr/bin/env node
// Takes preview images with a headless browser:
//   scenes/<id>/preview.jpg   1920×1080, one per scene
//   docs/cover.jpg            1280×720, first scene — used as the Lively / Wallpaper Engine thumbnail
//
//   npm run screenshots              all scenes
//   npm run screenshots -- yayla     only some scenes
//
// Needs Playwright's Chromium once: npx playwright install chromium
// (or set AYAZ_CHROME to the path of an installed Chrome / Edge).
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { path, sceneIdsFromIndex } from './lib/project.mjs';

const only = process.argv.slice(2);
const ids = sceneIdsFromIndex().filter((id) => !only.length || only.includes(id));
const url = (q) => `${pathToFileURL(path('index.html')).href}?${new URLSearchParams(q)}`;

const browser = await chromium.launch(
  process.env.AYAZ_CHROME ? { executablePath: process.env.AYAZ_CHROME } : {},
);
try {
  for (const id of ids) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.goto(url({ scene: id, lang: 'en' }));
    await page.waitForTimeout(2500); // let snow and ambient motion settle in
    await page.screenshot({ path: path('scenes', id, 'preview.jpg'), type: 'jpeg', quality: 86 });
    await page.close();
    console.log(`✓ scenes/${id}/preview.jpg`);
  }

  if (!only.length || only.includes(sceneIdsFromIndex()[0])) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(url({ scene: sceneIdsFromIndex()[0], lang: 'en' }));
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path('docs', 'cover.jpg'), type: 'jpeg', quality: 85 });
    await page.close();
    console.log('✓ docs/cover.jpg');
  }
} finally {
  await browser.close();
}
