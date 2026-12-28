// Run after tools/build.py. Only the built page and a synthetic session are served.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createServer } = require('node:http');
const { gzipSync } = require('node:zlib');

const html = gzipSync(readFileSync(join(__dirname, '../index.html')));
const server = createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Encoding': 'gzip' });
    return res.end(html);
  }
  if (req.url === '/api/session') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ user: { id: 5, login: 'Tester' }, progress: null }));
  }
  res.writeHead(404);
  res.end();
});

async function checkHome(page, width) {
  const cat = page.locator('#tosya');
  if (width === 320) {
    assert.equal(await cat.locator('canvas').count(), 0);
    assert.equal(await cat.locator('img').evaluate((img) => img.naturalWidth / img.naturalHeight), 1);
  } else {
    await page.waitForSelector('#tosya[data-model=ready] canvas');
  }
  const before = await cat.boundingBox();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const expression of ['happy', 'wink', 'surprise', 'sleepy', 'love', 'curious']) {
    await cat.click();
    assert.equal(await cat.getAttribute('data-expression'), expression);
    assert.deepEqual(await cat.boundingBox(), before);
  }
  await page.mouse.move(before.x + 10, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x + before.width - 10, before.y + before.height / 2, { steps: 5 });
  if (width === 320)
    assert.notEqual(await cat.evaluate((b) => b.style.getPropertyValue('--frame-y')), '0%');
  await page.mouse.up();
  assert.equal(await cat.getAttribute('data-expression'), 'curious');
  await page.mouse.move(before.x + before.width / 2, before.y + 10);
  await page.mouse.down();
  await page.mouse.move(before.x + before.width / 2, before.y + before.height - 10, { steps: 5 });
  if (width === 320)
    assert.ok(await cat.evaluate((b) => parseFloat(b.style.getPropertyValue('--frame-y')) <= -500));
  await page.mouse.up();
  assert.equal(await cat.getAttribute('data-expression'), 'curious');
  await cat.evaluate((button) => {
    for (let i = 0; i < 9; i++) button.click();
  });
  assert.equal(await cat.getAttribute('data-expression'), 'surprise');
  await cat.evaluate((button) => button.click());
  assert.equal(await cat.getAttribute('data-expression'), 'dizzy');
  await page.waitForSelector('#tosya[data-expression=curious]', { timeout: 4000 });
  for (const scene of ['fuji', 'tokyo', 'crane', 'daruma', 'ink', 'cat']) {
    await page.click('#homeStyle');
    assert.equal(await page.locator('.style-option').count(), 6);
    await page.click('.style-option[data-value=' + scene + ']');
    assert.equal(await page.getAttribute('#homeFeature', 'data-scene'), scene);
    assert.ok(await page.isEnabled('#smartBtn'));
    assert.equal(await cat.isVisible(), scene === 'cat');
    assert.ok(await page.locator('#home .scroll').evaluate((e) => e.scrollWidth <= e.clientWidth + 1));
  }
  const grid = page.locator('#lessons .topic');
  const first = await grid.first().boundingBox();
  assert.equal((await grid.nth(1).boundingBox()).y, first.y);
  await page.click('#lessonView [data-layout=list]');
  assert.ok((await grid.nth(1).boundingBox()).y > first.y);
  await page.click('#lessonView [data-layout=grid]');
  assert.equal(await page.getAttribute('#lessonView [aria-pressed=true]', 'data-layout'), 'grid');
}

async function checkProfileTilt(page) {
  const card = page.locator('#profileCard');
  const avatar = page.locator('#avatar');
  const waitForTilt = (tilted) =>
    page.waitForFunction((expected) => {
      const transform = getComputedStyle(document.getElementById('profileCard')).transform;
      if (!expected) return transform === 'none';
      return transform !== 'none' && !new DOMMatrix(transform).isIdentity;
    }, tilted);
  await avatar.hover({ position: { x: 12, y: 20 } });
  await waitForTilt(true);
  const parts = card.locator('#avatar, #avatar img, #profileLogin, .profile-landscape, #pStats');
  assert.equal(await parts.count(), 5);
  assert.ok(
    await parts.evaluateAll((els) => els.every((el) => getComputedStyle(el).transform === 'none'))
  );
  await page.mouse.move(0, 0);
  await waitForTilt(false);
  await card.hover({ position: { x: 48, y: 40 } });
  await waitForTilt(true);
  await avatar.click();
  await page.waitForSelector('#avatarPalette');
  await waitForTilt(false);
  await avatar.click();
  await page.waitForSelector('#avatarPalette', { state: 'hidden' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await card.hover({ position: { x: 48, y: 40 } });
  const reduced = await card.evaluate(async (el) => {
    await new Promise(requestAnimationFrame);
    return getComputedStyle(el).transform;
  });
  assert.equal(reduced, 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
}

async function check(browser, width, height, colorScheme) {
  const page = await browser.newPage({
    viewport: { width, height },
    colorScheme,
    hasTouch: width < 600,
    isMobile: width < 600,
  });
  const errors = [];
  if (process.env.DEBUG_LAYOUT)
    page.on('console', (m) => {
      if (m.text().startsWith('shift:')) console.log(m.text());
    });
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(15000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 563,
    downloadThroughput: 200000,
    uploadThroughput: 90000,
  });
  if (width === 320)
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === 'webgl2' && args[0]?.powerPreference === 'low-power'
          ? null
          : getContext.call(this, type, ...args);
      };
    });
  await page.addInitScript(() => {
    window.shifts = [];
    new PerformanceObserver((entries) => {
      for (const e of entries.getEntries())
        if (!e.hadRecentInput) {
          window.shifts.push(e.value);
          console.log(
            'shift:',
            Math.round(e.startTime),
            e.value,
            JSON.stringify(
              e.sources.map((s) => [
                s.node?.nodeName,
                s.node?.id || s.node?.className,
                s.node?.parentElement?.id || s.node?.parentElement?.className,
                s.previousRect.y,
                s.currentRect.y,
                s.previousRect.height,
                s.currentRect.height,
              ])
            )
          );
        }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  if (process.env.DEBUG_LAYOUT) {
    await cdp.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 75,
      maxWidth: 440,
      maxHeight: 680,
    });
    let i = 0;
    cdp.on('Page.screencastFrame', async (e) => {
      if (i < 75)
        require('node:fs').writeFileSync(
          join(process.env.DEBUG_LAYOUT, width + '-' + String(i++).padStart(3, '0') + '.jpg'),
          Buffer.from(e.data, 'base64')
        );
      await cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {});
    });
  }
  await page.route('https://**', (route) => route.abort());
  await page.goto('http://127.0.0.1:' + server.address().port + '/#debug');
  await page.waitForSelector('#profileCard:not([hidden])', { state: 'attached' });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000); // capture late font, account and glass paints
  if (process.env.DEBUG_LAYOUT) {
    await cdp.send('Page.stopScreencast');
  }
  assert.equal(await page.locator('#tabs[data-lg-surface], #tabs [data-lg-canvas]').count(), 0);
  await page.evaluate(() => {
    const { passed } = window.__tango.state();
    for (let i = 1; i <= 6; i++) passed['kanji:本:' + i] = '2026-01-01';
    for (let i = 1; i <= 2; i++) passed['kanji:月:' + i] = '2026-01-01';
  });
  assert.equal(await page.locator('#nowSub').innerText(), '5 слов');
  assert.equal(await page.locator('#smartBtn').innerText(), 'Учить слова');
  assert.equal(await page.locator('#mistBtn').isVisible(), false);
  assert.equal(await page.locator('.daily-post button:visible').count(), 2);
  assert.ok(await page.isEnabled('#smartBtn'));
  await checkHome(page, width);
  const tile = (c) => page.locator('#kanjiGroups .kanji-tile').filter({ hasText: c });
  const card = page.locator('#flashcard');
  const dialog = page.locator('#kanjiIntro');
  for (const [language, title] of [
    ['ru', 'Занятие 3 из 6'],
    ['en', 'Session 3 of 6'],
    ['ja', 'れんしゅう 3 / 6'],
  ]) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'no-preference' });
    await page.click('[data-tab=profile]');
    if (width === 1440 && language === 'ru') await checkProfileTilt(page);
    const earned = page.locator('#profileCharms .profile-charm');
    assert.equal(await earned.count(), 1);
    await earned.first().click();
    assert.equal(await card.getAttribute('data-symbol'), '本');
    assert.equal(await page.getAttribute('#flashMeter', 'aria-valuenow'), '6');
    await page.keyboard.press('Escape');
    await page.click('#profileSettings');
    assert.equal(await page.locator('#profilePreferences canvas').count(), 0);
    await page.click('[data-lang=' + language + ']');
    await page.keyboard.press('Escape');
    await page.click('[data-tab=kanjiCatalog]');
    await page.waitForSelector('#kanjiGroups .kanji-tile');
    assert.equal(await tile('本').getAttribute('data-state'), 'mastered');
    assert.equal(await tile('月').getAttribute('data-state'), 'learning');
    assert.equal(await tile('日').getAttribute('data-state'), 'new');
    const trigger = tile('月');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await dialog.waitFor();
    assert.ok((await page.getAttribute('#introStart', 'aria-label')).endsWith(title));
    assert.equal(await page.getAttribute('#flashMeter', 'aria-valuenow'), '2');
    assert.equal(await page.getAttribute('#flashMeter', 'aria-valuemax'), '6');
    assert.equal(await dialog.locator('#flashMeter i').count(), 1);
    assert.ok(
      await dialog
        .locator('#flashMeter i')
        .evaluate((el) => Math.abs(new DOMMatrix(getComputedStyle(el).transform).a - 1 / 3) < 0.001)
    );
    assert.ok(await card.evaluate((node) => node === document.activeElement));
    await page.waitForFunction(
      () =>
        new DOMMatrix(getComputedStyle(document.getElementById('flashcardBody')).transform).isIdentity
    );
    assert.ok(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth + 1));
    const box = await dialog.boundingBox();
    assert.ok(
      box.x >= 0 && box.x + box.width <= width + 1 && box.y >= 0 && box.y + box.height <= height + 1
    );
    const bad = await dialog.evaluate((d) =>
      [...d.querySelectorAll('button')]
        .filter((b) => b.getClientRects().length)
        .filter((b) => {
          const r = b.getBoundingClientRect();
          return r.width < 44 || r.height < 44 || b.scrollWidth > b.clientWidth + 1;
        })
        .map((b) => b.id || b.className)
    );
    assert.deepEqual(bad, []);
    await page.keyboard.press('ArrowRight');
    assert.equal(await card.getAttribute('data-symbol'), '火');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await card.getAttribute('data-symbol'), '月');
    await page.keyboard.press('Space');
    assert.equal(await card.getAttribute('aria-pressed'), 'true');
    assert.equal(await card.getAttribute('aria-labelledby'), 'introMeaning flipLabel');
    assert.deepEqual(await dialog.boundingBox(), box);
    await page.keyboard.press('Escape');
    assert.ok(await trigger.evaluate((n) => document.activeElement === n));
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await tile('本').click();
    assert.equal(await dialog.locator('#flashMeter .done').count(), 1);
    assert.equal(await page.getAttribute('#flashMeter', 'aria-valuenow'), '6');
    assert.equal(await card.getAttribute('aria-pressed'), 'false');
    await page.keyboard.press('Space');
    assert.equal(await card.getAttribute('aria-pressed'), 'true');
    assert.equal(await dialog.evaluate((d) => d.getAnimations({ subtree: true }).length), 0);
    await page.keyboard.press('Escape');
  }
  await tile('月').click();
  await page.click('#introStart');
  await page.waitForSelector('.kanji-pad');
  const progress = page.getByRole('progressbar');
  assert.equal(await progress.getAttribute('aria-valuenow'), '0');
  assert.equal(await progress.getAttribute('aria-valuemax'), '9');
  assert.ok(await progress.getAttribute('aria-label'));
  assert.ok(await page.locator('#hearts').getAttribute('aria-label'));
  assert.deepEqual(errors, []);
  const shift = await page.evaluate(() => window.shifts.reduce((a, b) => a + b, 0));
  console.log(width, colorScheme, 'unexpected layout shift sum', shift);
  assert.ok(shift < 0.1);
  await page.close();
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    for (const [width, height, theme] of [
      [320, 568, 'dark'],
      [390, 844, 'light'],
      [1440, 900, 'dark'],
    ]) {
      await check(browser, width, height, theme);
    }
  } finally {
    server.close();
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
