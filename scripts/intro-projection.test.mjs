import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasSeenIntro, markIntroSeen } from '../src/intro/entry.ts';
import { introLayout } from '../src/intro/stage.ts';

test('the lightweight intro retains the original sun, gate and exit projection at every viewport', () => {
  for (const [w, h] of [[320,900],[390,844],[768,1024],[1440,900],[1920,1080]]) {
    const distance = h / 2 / Math.tan(28 * Math.PI / 360);
    for (const time of [0,0.4,1,1.8,3]) for (const out of [0,0.25,0.6,1]) {
      const p = introLayout(w, h, time, out);
      const originalRadius = Math.min(w * .34, h * .27, 280);
      const radius = originalRadius * (1 + out * out * 5);
      const z = -(originalRadius * 1.1 * (1 + out * out * 2) + 60);
      const f = (distance - z) / distance;
      const ease = 1 - (1 - Math.min(1, time / 1.8)) ** 3;
      const y = h * .36 + (1 - ease) * h * .35;
      assert(Math.abs(p.y - (h / 2 + (y - h / 2) * f * distance / (distance - z))) < 1e-9);
      assert(Math.abs(p.radius - radius * f * distance / (distance - z)) < 1e-9);
      const base = w > h ? Math.min(w * .72, h * 1.3) : w * 1.04;
      const tw = base * (1 + out ** 2.2 * 9);
      const ay = h * .11 + base * 1.3 * .42;
      assert.equal(p.gateWidth, tw); assert.equal(p.gateY, ay - tw * 1.3 * .42);
      assert.equal(p.gateHeight, tw * 1.3);
      assert(p.gateOpacity >= 0 && p.gateOpacity <= 1);
    }
  }
});

test('intro entry flag survives a reload without replacing React Router state', () => {
  assert.equal(hasSeenIntro(null), false);
  assert.equal(hasSeenIntro({ supragnaIntroSeen: false }), false);
  const prior = { usr: { startAnimation: true }, key: 'route-key', idx: 3 };
  const seen = markIntroSeen(prior);
  assert.deepEqual(seen, { ...prior, supragnaIntroSeen: true });
  assert.equal(hasSeenIntro(JSON.parse(JSON.stringify(seen))), true);
  assert.equal(hasSeenIntro(prior), false);
  assert.deepEqual(markIntroSeen(null), { supragnaIntroSeen: true });
});
