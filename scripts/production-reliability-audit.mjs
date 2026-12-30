import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Run against a production preview; this never posts registrations or payments.
const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(modulePath).href : 'playwright');
const base = process.env.PREVIEW_BASE_URL || 'http://127.0.0.1:5241';
const output = process.env.AUDIT_OUTPUT || 'audit/reliability';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const rows = [];

async function context(width, canvas = false, webgl = false) {
  const c = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'no-preference' });
  await c.addInitScript(({ canvas, webgl }) => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
      if ((canvas && kind === '2d') || (webgl && /webgl/.test(kind))) return null;
      return original.call(this, kind, ...args);
    };
  }, { canvas, webgl });
  return c;
}

async function navigate(p, label, path, timeout = 10000) {
  await p.locator('.sn-crest').waitFor();
  const menu = p.getByRole('button', { name: 'Open navigation menu' });
  if (await menu.isVisible()) await menu.click();
  const start = performance.now();
  await p.getByRole('navigation', { name: 'Primary', exact: true }).getByRole('link', { name: label, exact: true }).click();
  await p.waitForURL(base + path, { timeout });
  await p.waitForFunction(path => document.querySelector('.sn-direct a[aria-current=page]')?.getAttribute('href') === path, path);
  await p.waitForFunction(() => !document.querySelector('.tx'));
  return performance.now() - start;
}

try {
  if (process.env.REPRODUCE_BASELINE === 'true') {
    const c = await context(390, true);
    const p = await c.newPage();
    const errors = [];
    p.on('pageerror', error => errors.push(error.message));
    await p.goto(base + '/events/');
    let recovered = true;
    const start = performance.now();
    try { await navigate(p, 'Sponsors', '/sponsors', 6000); }
    catch { recovered = false; }
    rows.push({ scenario: 'persistent Canvas2D failure', recovered, elapsedMs: performance.now() - start, errors, remainingPhase: await p.locator('.tx').getAttribute('data-phase').catch(() => null) });
    await c.close();
  } else {
    for (const width of [390, 1440]) {
      const c = await context(width, true);
      const p = await c.newPage();
      const errors = [];
      p.on('pageerror', error => errors.push(error.message));
      await p.goto(base + '/events/');
      const elapsed = [];
      for (const [label, path] of [['Sponsors','/sponsors'], ['Support','/support'], ['About','/aboutus'], ['Contact','/contact'], ['Events','/events']]) {
        const time = await navigate(p, label, path);
        assert(time < 4500, 'Canvas recovery depended on the five-second watchdog');
        elapsed.push(time);
      }
      await p.setViewportSize({ width: width === 390 ? 844 : 1920, height: width === 390 ? 390 : 1080 });
      elapsed.push(await navigate(p, 'Support', '/support'));
      await p.goBack(); await p.waitForURL(base + '/events');
      await p.goForward(); await p.waitForURL(base + '/support');
      await p.waitForFunction(() => !document.querySelector('.tx'));
      await p.evaluate(() => {
        document.querySelector('.sn-direct a[href="/aboutus"]').click();
        document.querySelector('.sn-direct a[href="/contact"]').click();
      });
      await p.waitForFunction(() => !document.querySelector('.tx') && ['/aboutus','/contact'].includes(location.pathname));
      await navigate(p, 'Events', '/events');
      assert.deepEqual(errors, []);
      assert.equal(await p.getByRole('alert').count(), 0);
      rows.push({ scenario: 'Canvas2D unavailable throughout repeated navigation', width, elapsedMs: elapsed, orientation: true, rapidClicks: true, history: true, errors });
      await c.close();
    }

    for (const width of [390, 1440]) {
      const c = await context(width, false, true);
      const p = await c.newPage();
      const errors = [];
      p.on('pageerror', error => errors.push(error.message));
      await p.goto(base + '/events/');
      await p.locator('.dragon-fallback').waitFor();
      const elapsedMs = await navigate(p, 'Sponsors', '/sponsors');
      assert(elapsedMs < 4500);
      assert.deepEqual(errors, []);
      rows.push({ scenario: 'WebGL unavailable', width, elapsedMs, staticImage: true, errors });
      await c.close();
    }

    const c = await context(390);
    const p = await c.newPage();
    await p.route('**/assets/MobileTransition-*.js', route => route.abort());
    await p.goto(base + '/events/');
    rows.push({ scenario: 'renderer module download failure', elapsedMs: await navigate(p, 'Sponsors', '/sponsors') });
    assert.equal(await p.getByRole('alert').count(), 0);
    await c.close();

    const brokenPage = await context(390);
    const bp = await brokenPage.newPage();
    await bp.route('**/assets/Home-*.js', route => route.abort());
    await bp.goto(base + '/');
    await bp.getByRole('button', { name: 'Enter', exact: true }).click();
    await bp.getByRole('alert').waitFor();
    assert.match(await bp.getByRole('alert').innerText(), /Reload to retry/);
    await bp.unroute('**/assets/Home-*.js');
    await bp.getByRole('button', { name: 'Reload', exact: true }).click();
    await bp.locator('main').waitFor();
    rows.push({ scenario: 'home chunk failure', recoveryControls: true, reloadRecovered: true });
    await brokenPage.close();

    const rotating = await context(390);
    const rp = await rotating.newPage();
    await rp.goto(base + '/events/');
    await rp.locator('.sn-crest').waitFor();
    await rp.getByRole('button', { name: 'Open navigation menu' }).click();
    await rp.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Sponsors', exact: true }).click();
    await rp.locator('.tx').waitFor();
    await rp.setViewportSize({ width: 844, height: 390 });
    await rp.waitForURL(base + '/sponsors', { timeout: 12000 });
    await rp.waitForFunction(() => !document.querySelector('.tx'));
    assert.equal(await rp.getByRole('alert').count(), 0);
    rows.push({ scenario: 'normal transition rotated mid-flight', completed: true });
    await rotating.close();

    for (const width of [390, 1440]) {
      const history = await context(width);
      const hp = await history.newPage();
      await hp.goto(base + '/events/');
      await navigate(hp, 'Support', '/support');
      const beginSponsors = async () => {
        const menu = hp.getByRole('button', { name: 'Open navigation menu' });
        if (await menu.isVisible()) await menu.click();
        await hp.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Sponsors', exact: true }).click();
        await hp.locator('.tx').waitFor();
      };
      await beginSponsors();
      await hp.goBack();
      await hp.waitForTimeout(3200);
      assert.match(new URL(hp.url()).pathname, /^\/events\/?$/);
      assert.equal(await hp.locator('.tx').count(), 0);
      await hp.goForward();
      await hp.waitForURL(base + '/support');
      await navigate(hp, 'Contact', '/contact');
      await hp.goBack();
      await hp.waitForURL(base + '/support');
      await beginSponsors();
      await hp.goForward();
      await hp.waitForTimeout(3200);
      assert.equal(new URL(hp.url()).pathname, '/contact');
      assert.equal(await hp.locator('.tx').count(), 0);
      assert.equal(await hp.getByRole('alert').count(), 0);
      rows.push({ scenario: 'Back and Forward interrupt active transition', width, staleNavigationPrevented: true });
      await history.close();
    }

    for (const width of [390, 1440]) {
      const failedModel = await context(width);
      const fp = await failedModel.newPage();
      await fp.route('**/models/*.glb*', route => route.abort());
      await fp.goto(base + '/events/');
      await fp.locator('.dragon-fallback').waitFor({ state: 'visible' });
      const elapsedMs = await navigate(fp, 'Sponsors', '/sponsors');
      assert(elapsedMs < 4500);
      assert.equal(await fp.getByRole('alert').count(), 0);
      rows.push({ scenario: 'model download failure', width, elapsedMs, staticFallback: true });
      await failedModel.close();
    }

    const delayed = await context(390, true);
    const dp = await delayed.newPage();
    await dp.route('**/assets/Sponers-*.js', async route => {
      await new Promise(resolve => setTimeout(resolve, 6500));
      await route.continue().catch(() => {});
    });
    await dp.goto(base + '/events/');
    await dp.locator('.sn-crest').waitFor();
    await dp.getByRole('button', { name: 'Open navigation menu' }).click();
    await dp.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Sponsors', exact: true }).click();
    await dp.getByRole('alert').waitFor({ timeout: 8000 });
    await dp.waitForTimeout(2500);
    assert.match(new URL(dp.url()).pathname, /^\/events\/?$/);
    assert.equal(await dp.locator('.tx').count(), 0);
    await navigate(dp, 'Support', '/support');
    assert.equal(await dp.getByRole('alert').count(), 0);
    rows.push({ scenario: 'late download after watchdog', staleNavigationPrevented: true, subsequentNavigationRecovered: true });
    await delayed.close();

    const stalled = await context(390);
    await stalled.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const sp = await stalled.newPage();
    await sp.goto(base + '/events/');
    await sp.locator('.sn-crest').waitFor();
    await sp.getByRole('button', { name: 'Open navigation menu' }).click();
    const start = performance.now();
    await sp.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Sponsors', exact: true }).click();
    await sp.getByRole('alert').waitFor({ timeout: 8000 });
    assert.equal(await sp.locator('.tx').count(), 0);
    rows.push({ scenario: 'stalled renderer watchdog', elapsedMs: performance.now() - start, retryControls: await sp.getByRole('alert').getByRole('button').count() });
    await stalled.close();
  }
} finally {
  await browser.close();
  await writeFile(`${output}/results.json`, JSON.stringify(rows, null, 2));
}
console.log(JSON.stringify(rows, null, 2));
