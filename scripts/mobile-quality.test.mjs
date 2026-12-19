import assert from 'node:assert/strict';
import test from 'node:test';
import { initialMobileTier, isPhone, LiteFrameGate, MobileFrameHealth } from '../src/dragon/mobileQuality.ts';

test('low-resource hints begin in Lite, not static; unknown hints do not force Lite', () => {
  assert.equal(initialMobileTier({ deviceMemory: 2 }), 'lite');
  assert.equal(initialMobileTier({ hardwareConcurrency: 4 }), 'lite');
  assert.equal(initialMobileTier({ saveData: true }), 'lite');
  assert.equal(initialMobileTier({ deviceMemory: 8, hardwareConcurrency: 8 }), 'full');
  assert.equal(initialMobileTier({}), 'full');
});
test('mobile policy does not include regular desktop or large tablets', () => {
  assert.equal(isPhone(390, 844, true), true);
  assert.equal(isPhone(844, 390, true), true);
  assert.equal(isPhone(1280, 720, false), false);
  assert.equal(isPhone(1920, 1080, false), false);
  assert.equal(isPhone(1024, 768, true), false);
});
test('Lite performs 30 full updates per second at common native refresh rates', () => {
  for (const hz of [30, 60, 90, 120, 144]) {
    const gate = new LiteFrameGate();
    let count = 0;
    for (let i = 0; i < hz * 4; i++) if (gate.take(i * 1000 / hz)) count++;
    assert.ok(Math.abs(count - 120) <= 1, `${hz}Hz: ${count} updates`);
  }
});
function slowFrames(health, mode, start, step, count, active = true) {
  let changeAt;
  for (let i = 0; i < count; i++) {
    const now = start + step * i;
    if (health.observe(now, mode, active)) { changeAt = now; break; }
  }
  return changeAt;
}
test('sustained poor frame times turn full into Lite, then static only if Lite stays slow', () => {
  const health = new MobileFrameHealth();
  assert.equal(slowFrames(health, 'full', 0, 70, 35), undefined);
  const liteAt = slowFrames(health, 'full', 2450, 70, 100);
  assert.ok(liteAt >= 5000 && liteAt < 5500);
  // Switching modes requires two new windows; a partial previous window is not reused.
  assert.equal(slowFrames(health, 'lite', liteAt + 70, 70, 35), undefined);
  const staticAt = slowFrames(health, 'lite', liteAt + 2520, 70, 100);
  assert.ok(staticAt - liteAt >= 5000 && staticAt - liteAt < 5500);
});
test('smooth Lite and a short hitch never trigger static', () => {
  const health = new MobileFrameHealth();
  assert.equal(slowFrames(health, 'lite', 0, 33.33, 300), undefined);
  assert.equal(slowFrames(health, 'lite', 10000, 80, 15), undefined);
  assert.equal(slowFrames(health, 'lite', 11200, 16.67, 500), undefined);
});
test('loading, offscreen, hidden and transition samples cannot trigger a downgrade', () => {
  const health = new MobileFrameHealth();
  assert.equal(slowFrames(health, 'full', 0, 200, 500, false), undefined);
  assert.equal(slowFrames(health, 'full', 100000, 16.67, 300), undefined);
  assert.equal(slowFrames(health, 'full', 105000, 70, 40), undefined);
  health.reset();
  assert.equal(slowFrames(health, 'full', 200000, 70, 40), undefined);
});
