// Smoke tests: every scene opens without errors, keeps a usable frame rate,
// scene switching is clean, the New Year flow works, the host bridges work,
// and the generated host files are current.
//
//   npm test
//
// Needs Playwright's Chromium once: npx playwright install chromium
// (or set AYAZ_CHROME to an installed Chrome / Edge).
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { buildManifests } from '../tools/build-manifests.mjs';
import { loadProject, path, sceneIdsFromIndex } from '../tools/lib/project.mjs';

const MIN_FPS = Number(process.env.AYAZ_MIN_FPS || 15); // headless CI renders on the CPU
const url = (q = {}) => `${pathToFileURL(path('index.html')).href}?${new URLSearchParams(q)}`;
const sceneIds = sceneIdsFromIndex();

let browser;
before(async () => {
  browser = await chromium.launch(process.env.AYAZ_CHROME ? { executablePath: process.env.AYAZ_CHROME } : {});
});
after(async () => browser?.close());

async function open(query) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url(query));
  await page.waitForTimeout(800);
  return { page, errors };
}

const measureFps = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        const tick = () => {
          frames++;
          if (performance.now() - start < 1000) requestAnimationFrame(tick);
          else resolve(frames);
        };
        requestAnimationFrame(tick);
      }),
  );

describe('project', () => {
  test('host manifests are up to date', () => {
    for (const [rel, obj] of Object.entries(buildManifests())) {
      const current = readFileSync(path(rel), 'utf8').replace(/\r\n/g, '\n');
      assert.equal(
        current,
        `${JSON.stringify(obj, null, 2)}\n`,
        `${rel} is stale — run npm run build:manifests`,
      );
    }
  });

  test('every scene in index.html is registered, with both names', () => {
    const Ayaz = loadProject();
    assert.deepEqual(
      Array.from(Ayaz.scenes, (s) => s.id), // copy out of the sandbox realm
      sceneIds,
    );
    for (const s of Ayaz.scenes) assert.ok(s.name.tr && s.name.en, `${s.id} needs tr and en names`);
  });

  test('tr and en have the same interface keys', () => {
    const { i18n } = loadProject();
    const keys = (o) => Object.keys(o).sort();
    assert.deepEqual(keys(i18n.tr), keys(i18n.en));
    for (const group of ['labels', 'hints', 'options'])
      assert.deepEqual(keys(i18n.tr[group]), keys(i18n.en[group]));
  });
});

describe('scenes', () => {
  for (const id of sceneIds) {
    test(`${id}: renders without errors at a usable frame rate`, async () => {
      const { page, errors } = await open({ scene: id });
      const fps = await measureFps(page);
      const active = await page.evaluate(() => Ayaz.env.scene.id);
      await page.close();
      assert.equal(active, id);
      assert.deepEqual(errors, []);
      assert.ok(fps >= MIN_FPS, `${id}: ${fps} fps`);
    });
  }

  test('switching between all scenes leaves no errors', async () => {
    const { page, errors } = await open({});
    for (let round = 0; round < 2; round++) {
      for (const id of sceneIds) {
        await page.evaluate((s) => Ayaz.settings.set('scene', s), id);
        await page.waitForTimeout(250);
      }
    }
    await page.close();
    assert.deepEqual(errors, []);
  });
});

describe('new year', () => {
  test('final seconds, then the celebration', async () => {
    const { page, errors } = await open({ demo: 'final' });
    assert.equal(await page.isVisible('#final-view'), true);
    await page.waitForTimeout(8000);
    assert.equal(await page.isVisible('#celebrate-view'), true);
    const year = await page.textContent('#celebrate-year');
    await page.close();
    assert.match(year, /^\d{4}$/);
    assert.deepEqual(errors, []);
  });
});

describe('hosts', () => {
  test('Lively Wallpaper bridge', async () => {
    const { page, errors } = await open({});
    const result = await page.evaluate(() => {
      window.livelyPropertyListener('lang', 2); // dropdown index → 'en'
      window.livelyPropertyListener('showSeconds', false);
      return {
        host: document.body.classList.contains('host'),
        lang: document.documentElement.lang,
        noSeconds: document.getElementById('hud').classList.contains('no-seconds'),
      };
    });
    await page.close();
    assert.deepEqual(result, { host: true, lang: 'en', noSeconds: true });
    assert.deepEqual(errors, []);
  });

  test('Wallpaper Engine bridge', async () => {
    const { page, errors } = await open({});
    const result = await page.evaluate(() => {
      window.wallpaperPropertyListener.applyUserProperties({
        showclock: { value: false },
        position: { value: 'bottom-right' },
      });
      const hud = document.getElementById('hud').classList;
      return {
        host: document.body.classList.contains('host'),
        clock: !hud.contains('hide-clock'),
        br: hud.contains('pos-bottom-right'),
      };
    });
    await page.close();
    assert.deepEqual(result, { host: true, clock: false, br: true });
    assert.deepEqual(errors, []);
  });
});
