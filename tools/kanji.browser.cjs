// Run after tools/build.py with playwright-core and Chrome. All requests are intercepted.
const { chromium } = require('playwright-core');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 720 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (route) => {
      if (route.request().isNavigationRequest())
        return route.fulfill({ path: path.resolve(__dirname, '../index.html') });
      if (route.request().url().includes('/api/'))
        return route.fulfill({ json: { user: { id: 5, login: 'Tester' }, progress: null } });
      return route.abort();
    });
    await page.addInitScript(() => {
      // Keep course traversal silent and independent of graphics hardware.
      window.OffscreenCanvas = undefined;
      if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
    });
    await page.goto('http://127.0.0.1:8765/#debug');
    await page.waitForSelector('#profileCard:not([hidden])', { state: 'attached' });
    page.setDefaultTimeout(4000);
    await page.evaluate(() => {
      window.__tango.state().passed['kanji:山:1'] = '2026-01-01';
    });
    await page.tap('[data-tab=kanjiCatalog]');
    const visited = await page.evaluate(() => {
      const byId = (id) => document.getElementById(id);
      const seen = [];
      for (const group of document.querySelectorAll('#kanjiGroups .kanji-group')) {
        const tiles = group.querySelectorAll('.kanji-tile');
        tiles[0].click();
        for (const tile of tiles) {
          const symbol = tile.firstChild.textContent;
          if (byId('flashcard').dataset.symbol !== symbol) throw Error('Wrong omamori ' + symbol);
          const glyph = document.querySelector('.flash-front svg');
          if (!glyph || !byId('introMeaning').textContent || !byId('introReadings').textContent)
            throw Error('Missing info ' + symbol);
          for (const part of glyph.querySelectorAll('use'))
            if (!byId(part.getAttribute('href').slice(1))) throw Error('Missing art ' + symbol);
          const reading = document.querySelector('#introExample > .jp span').textContent;
          byId('charmQuiz').click();
          const answers = Array.from(byId('testChoices').children, (b) => b.textContent);
          if (new Set(answers).size !== 3 || !answers.includes(reading))
            throw Error('Bad readings ' + symbol);
          byId('charmQuiz').click();
          byId('charmNext').click();
          seen.push(symbol);
        }
        if (byId('flashcard').dataset.symbol !== tiles[0].firstChild.textContent)
          throw Error('Crossed lesson boundary');
        byId('introClose').click();
      }
      return seen;
    });
    assert.equal(new Set(visited).size, 43);
    const tile = page.locator('#kanjiCatalog .kanji-tile').filter({ hasText: '人' });
    await tile.tap();
    const card = page.locator('#flashcard');
    await card.tap();
    assert.equal(await card.getAttribute('aria-pressed'), 'true');
    const rect = await card.boundingBox();
    await page.mouse.move(rect.x + 20, rect.y + 50);
    await page.mouse.down();
    await page.mouse.move(rect.x + rect.width - 20, rect.y + 50, { steps: 10 });
    await page.mouse.up();
    assert.equal(await card.getAttribute('aria-pressed'), 'false');
    assert.equal(await card.getAttribute('data-symbol'), '本');
    await page.tap('#charmNext');
    assert.equal(await card.getAttribute('data-symbol'), '人');
    const reading = await page.locator('#introExample > .jp span').textContent();
    const before = await page.evaluate(() => JSON.stringify(window.__tango.state()));
    await page.tap('#charmQuiz');
    const choices = page.locator('#testChoices button');
    const options = await choices.allTextContents();
    assert.equal(new Set(options).size, 3);
    await choices.nth(options.findIndex((s) => s !== reading)).tap();
    assert.equal(await page.locator('#testChoices [data-answer=wrong]').count(), 1);
    await choices.nth(options.indexOf(reading)).tap();
    assert.ok(await page.isVisible('#charmSeal'));
    assert.equal(await page.locator('#testChoices :disabled').count(), 3);
    assert.equal(await page.evaluate(() => JSON.stringify(window.__tango.state())), before);
    await page.tap('#introStart');
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, point) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: point ? [{ x: point[0], y: point[1] }] : [],
      });
    const counts = { trace: 0, guided: 0, write: 0, missing: 0 };
    const board = page.locator('.kanji-pad');
    const visible = (selector) => board.locator(selector + ':visible').count();
    async function draw(q) {
      counts[q.mode]++;
      assert.equal(await page.isVisible('#act'), false);
      const before = await board.boundingBox();
      const gap = q.mode === 'missing';
      const lines = await board.evaluate((svg) => {
        const transform = svg.getScreenCTM();
        return Array.from(svg.querySelectorAll('path:is(.reference,.hint,.ink)'), (path) =>
          Array.from({ length: 12 }, (_, i) => {
            const point = path
              .getPointAtLength((i * path.getTotalLength()) / 11)
              .matrixTransform(transform);
            return [point.x, point.y];
          })
        );
      });
      assert.equal(await visible('path.reference'), q.mode === 'trace' ? lines.length - 1 : 0);
      assert.equal(await visible('path.ink'), gap ? lines.length - 1 : 0);
      assert.equal(await visible('path.hint'), gap || q.mode === 'write' ? 0 : 1);
      if (gap || (q.mode === 'write' && counts.write === 1)) {
        const r = await board.boundingBox();
        for (let n = 1; n <= 3; n++) {
          await page.touchscreen.tap(r.x + 18, r.y + 18);
          assert.equal(await visible('.stroke-origin'), n === 3 ? 1 : 0);
          assert.equal(await visible('path.hint'), n === 3 ? 1 : 0);
        }
      }
      for (const [k, line] of lines.entries()) {
        if (gap && k !== q.missing) continue;
        await touch('touchStart', line[0]);
        for (const point of line.slice(1)) await touch('touchMove', point);
        await touch('touchEnd');
        if (!gap && k < lines.length - 1) {
          assert.equal(await visible('path.ink'), k + 1);
          if (q.mode === 'write') assert.equal(await visible('.stroke-origin'), 0);
        }
      }
      if (await page.isVisible('#lesson')) {
        assert.deepEqual(await board.boundingBox(), before, 'feedback moved the writing board');
      }
    }
    for (let i = 0; i < 15; i++) {
      try {
        await page.waitForFunction((index) => {
          const { L } = window.__tango;
          return L.i === index && !L.answered;
        }, i);
      } catch (error) {
        const state = await page.evaluate(() => {
          const { i, answered, action, queue } = window.__tango.L;
          const { hidden, disabled } = document.querySelector('#act');
          return { i, answered, action, type: queue[i]?.type, hidden, disabled };
        });
        throw new Error(`Expected question ${i}, got ${JSON.stringify({ state, errors })}`, {
          cause: error,
        });
      }
      const q = await page.evaluate(() => {
        const { L } = window.__tango;
        return L.queue[L.i];
      });
      if (q.type === 'characterWrite') await draw(q);
      else {
        if (q.target) {
          for (const tile of q.target)
            await page
              .locator('.bank .tile:not(.ghost)')
              .getByText(tile, { exact: true })
              .first()
              .click();
        } else await page.locator('.opt[data-v="' + q.answer + '"]').click();
        await page.locator('#act').click();
      }
      if (i < 14) await page.locator('#foot.ok #act').click();
    }
    await page.waitForSelector('#result');
    assert.deepEqual(counts, { trace: 3, guided: 3, write: 4, missing: 1 });
    const result = await page.evaluate(() => {
      const { state, L } = window.__tango;
      return {
        right: L.right,
        hearts: L.hearts,
        xp: L.xp,
        days: Object.keys(state().days).length,
        passed: state().passed,
      };
    });
    assert.equal(await page.getAttribute('#result [role=meter]', 'aria-valuenow'), '1');
    assert.equal(result.right, 15);
    assert.equal(result.hearts, 5);
    assert.ok(result.xp > 0 && result.days === 1 && result.passed['kanji:人:1']);
    assert.equal(result.passed['kanji:山:1'], '2026-01-01');
    await page.locator('#rDetails').click();
    await page.locator('#streakGo').click();
    await tile.click();
    assert.equal(await page.getAttribute('#flashMeter', 'aria-valuenow'), '1');
    await page.locator('#introStart').click();
    assert.equal(await page.evaluate(() => window.__tango.L.kanji.stage), 2);
    assert.deepEqual(errors, []);
    console.log('Kanji session passed', counts);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
