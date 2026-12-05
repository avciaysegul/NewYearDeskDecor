// Tests: project consistency, the template, every decoration and the gallery.
//
//   npm test
//
// Needs Playwright's Chromium once: npx playwright install chromium
// (or set DESKDECOR_CHROME to an installed Chrome / Edge).
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { chromium } from 'playwright';
import { decorationIds, loadProject, path, read, versions } from '../tools/lib/project.mjs';

const MIN_FPS = Number(process.env.DESKDECOR_MIN_FPS || 15); // headless CI renders on the CPU
const page = (file, query = '') => `${pathToFileURL(path('web', file)).href}${query}`;
const ids = decorationIds();

let browser;
before(async () => {
  browser = await chromium.launch(
    process.env.DESKDECOR_CHROME ? { executablePath: process.env.DESKDECOR_CHROME } : {},
  );
});
after(async () => browser?.close());

async function open(url, viewport = { width: 900, height: 640 }) {
  const p = await browser.newPage({ viewport });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(url);
  await p.waitForTimeout(700);
  return { p, errors };
}

const fps = (p) =>
  p.evaluate(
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

/** True if any canvas inside `selector` has at least one non-transparent pixel. */
const paints = (p, selector) =>
  p.evaluate((sel) => {
    for (const c of document.querySelectorAll(`${sel} canvas`)) {
      const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) return true;
    }
    return false;
  }, selector);

describe('project', () => {
  test('versions match everywhere', () => {
    const v = versions();
    assert.equal(new Set(Object.values(v)).size, 1, `versions differ: ${JSON.stringify(v)}`);
  });

  test('tr and en have the same keys', () => {
    const { i18n } = loadProject();
    assert.deepEqual(Object.keys(i18n.tr).sort(), Object.keys(i18n.en).sort());
  });

  test('every listed decoration is registered with names, description and size', () => {
    const DD = loadProject();
    assert.deepEqual(
      Array.from(DD.decorations, (d) => d.id),
      ids,
    );
    for (const d of DD.decorations) {
      assert.ok(d.name.tr && d.name.en, `${d.id}: names`);
      assert.ok(d.description?.tr && d.description?.en, `${d.id}: description`);
      assert.ok([undefined, 'top'].includes(d.placement), `${d.id}: placement is 'top' or left out`);
    }
  });

  test('the app allows exactly the windows it creates', () => {
    const rust = read('src-tauri/src/main.rs');
    const caps = JSON.parse(read('src-tauri/capabilities/default.json'));
    const prefix = rust.match(/DECORATION_PREFIX: &str = "([^"]+)"/)[1];
    assert.ok(caps.windows.includes(`${prefix}*`), `capabilities should allow "${prefix}*"`);
    assert.ok(caps.windows.includes('gallery'));
  });
});

describe('time', () => {
  test('?time= shifts the clock decorations see', async () => {
    const { p, errors } = await open(page('gallery.html', '?time=2026-12-31T23:59:50'));
    const now = await p.evaluate(() => window.DeskDecor.now());
    await p.close();
    const expected = new Date(2026, 11, 31, 23, 59, 50).getTime();
    assert.ok(Math.abs(now - expected) < 5000, `now() = ${new Date(now).toString()}`);
    assert.deepEqual(errors, []);
  });
});

describe('isolation', () => {
  // Every decoration is its own world: its file may only register itself.
  for (const id of ids) {
    test(`${id}: registers only itself and leaks no globals`, () => {
      const sandbox = { console, navigator: { language: 'en' } };
      sandbox.window = sandbox;
      vm.createContext(sandbox);
      for (const rel of ['web/core/deskdecor.js', 'web/i18n/tr.js', 'web/i18n/en.js']) {
        vm.runInContext(read(rel), sandbox, { filename: rel });
      }
      const globalsBefore = Object.keys(sandbox).sort();
      const coreBefore = Object.keys(sandbox.DeskDecor).sort();

      vm.runInContext(read(`web/decorations/${id}/decoration.js`), sandbox);

      assert.deepEqual(Object.keys(sandbox).sort(), globalsBefore, 'no new globals');
      assert.deepEqual(Object.keys(sandbox.DeskDecor).sort(), coreBefore, 'no changes to the core');
      assert.deepEqual(
        Array.from(sandbox.DeskDecor.decorations, (d) => d.id),
        [id],
        'registers exactly one decoration, with the id of its folder',
      );
    });
  }
});

describe('template', () => {
  test('a decoration made from the template runs', async () => {
    const code = read('web/decorations/_template/decoration.js')
      .replaceAll('__ID__', 'template-check')
      .replaceAll('__NAME_TR__', 'Şablon')
      .replaceAll('__NAME_EN__', 'Template');
    const { p, errors } = await open(page('gallery.html'));
    await p.evaluate((src) => {
      new Function(src)();
      const el = document.createElement('div');
      el.id = 'check';
      el.style.cssText = 'width:220px;height:220px';
      document.body.appendChild(el);
      window.DeskDecor.mount(el, 'template-check');
    }, code);
    await p.waitForTimeout(300);
    const painted = await paints(p, '#check');
    await p.close();
    assert.deepEqual(errors, []);
    assert.ok(painted, 'template draws something');
  });
});

describe('decorations', () => {
  for (const id of ids) {
    test(`${id}: runs in its window, paints, and keeps a usable frame rate`, async () => {
      const { size } = loadProject().getDecoration(id);
      const { p, errors } = await open(page('decoration.html', `?id=${id}`), size);
      const frames = await fps(p);
      const painted = await paints(p, '#stage');
      await p.mouse.click(size.width / 2, size.height / 2); // interaction must not throw
      await p.waitForTimeout(300);
      await p.close();
      assert.deepEqual(errors, []);
      assert.ok(painted, `${id} draws something`);
      assert.ok(frames >= MIN_FPS, `${id}: ${frames} fps`);
    });
  }
});

describe('gallery', () => {
  test('dragging a decoration out of the window drops it (preview tab in a browser)', async () => {
    if (!ids.length) return;
    const { p, errors } = await open(page('gallery.html'));
    const box = await p.locator('.display').first().boundingBox();
    const popup = p.waitForEvent('popup', { timeout: 3000 });
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await p.mouse.down();
    await p.mouse.move(box.x + box.width / 2 + 40, box.y + 40, { steps: 4 });
    const ghost = await p.locator('.ghost').count();
    await p.mouse.move(-30, -30, { steps: 4 });
    await p.mouse.up();
    const opened = await popup;
    const url = opened.url();
    await opened.close();
    await p.close();
    assert.equal(ghost, 1, 'a ghost follows the cursor');
    assert.match(url, new RegExp(`decoration\\.html\\?id=${ids[0]}`));
    assert.deepEqual(errors, []);
  });

  test('a click on a preview plays it instead of dragging', async () => {
    if (!ids.length) return;
    const { p, errors } = await open(page('gallery.html'));
    let popups = 0;
    p.on('popup', () => popups++);
    await p.locator('.display').first().click();
    await p.waitForTimeout(300);
    await p.close();
    assert.equal(popups, 0);
    assert.deepEqual(errors, []);
  });

  test('shows every decoration and switches language', async () => {
    const { p, errors } = await open(page('gallery.html'));
    const cards = await p.locator('.item').count();
    await p.click('[data-lang="tr"]');
    const lang = await p.evaluate(() => document.documentElement.lang);
    await p.click('[data-lang="en"]');
    await p.close();
    assert.equal(cards, ids.length);
    assert.equal(lang, 'tr');
    assert.deepEqual(errors, []);
  });
});
