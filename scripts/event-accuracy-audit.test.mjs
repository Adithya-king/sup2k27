import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { OFFICIAL_DEPARTMENTS } from '../src/data/officialEvents.ts';
import { registrationContext } from '../src/data/registrationContext.ts';

test('AI Hackathon uses the confirmed duration without a fabricated start time', () => {
  const event = OFFICIAL_DEPARTMENTS.ai.events[0];
  assert.match(event.schedule, /20 Feb.*3 hours/);
  assert.match(event.schedule, /start time to be confirmed/);
  assert.equal(event.venue, 'Lab 4');
  assert(!/10:00|4:30|24.hour/.test([event.schedule, ...event.rules].join(' ')));
});

test('pass limits are explicit on Home and registration', async () => {
  for (const file of ['src/home/Home.tsx', 'src/pages/registration/Registration.tsx']) {
    const text = await readFile(file, 'utf8');
    assert(!text.includes('One pass,') && !text.includes('every event'));
    assert.match(text, /₹300 for up to 3 events/);
    assert.match(text, /₹500 for up to 5 events/);
  }
});

test('removed or mismatched event links cannot resolve to an event context', () => {
  for (const query of ['school=central&event=e-revive', 'school=engineering&dept=cse&event=101', 'school=engineering&dept=ai&event=cse-1']) {
    assert.equal(registrationContext(new URLSearchParams(query)).invalid, true);
  }
});

test('Apache asset caching retains HTML revalidation, security and routing', async () => {
  const text = await readFile('public/.htaccess', 'utf8');
  for (const value of ['max-age=31536000, immutable', 'max-age=0, must-revalidate', 'Content-Security-Policy', 'RewriteRule ^ index.html [L]', '<IfModule mod_deflate.c>']) assert(text.includes(value));
});
