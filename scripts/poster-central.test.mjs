import test from 'node:test';
import assert from 'node:assert/strict';
import { POSTER_CENTRAL_EVENTS } from '../src/data/posterCentralEvents.ts';

test('Home and Events share the current central lineup and registration links', () => {
  assert.deepEqual(POSTER_CENTRAL_EVENTS.map(({ event }) => event.name), ['Robo War', 'GateQuest', 'PitchCraft']);
  for (const { event, registrationHref } of POSTER_CENTRAL_EVENTS) {
    assert.equal(new URLSearchParams(registrationHref.split('?')[1]).get('event'), event.id);
    assert.ok(event.about.length > 20);
  }
});
