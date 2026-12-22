import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OFFICIAL_DEPARTMENTS } from '../src/data/officialEvents.ts';
import { engineeringDepartmentsData } from '../src/data/engineeringDepartments.ts';
import { schoolsConfigMap } from '../src/data/schoolsData.ts';
import { CENTRAL_EVENTS } from '../src/data/festival.ts';
import { DOCUMENT_EVENT_GROUPS, DOCUMENT_EVENT_COUNT, filterEventGroups } from '../src/data/documentEvents.ts';
import { registrationContext } from '../src/data/registrationContext.ts';

test('the complete catalogue has 58 unique events with valid registration links', () => {
  const entries = DOCUMENT_EVENT_GROUPS.flatMap(group => group.events);
  assert.equal(DOCUMENT_EVENT_COUNT, 58);
  assert.equal(new Set(entries.map(({ event }) => event.id)).size, 58);
  for (const { event, registrationHref } of entries) {
    assert.ok(event.sourceDocument);
    assert.equal(registrationContext(new URLSearchParams(registrationHref.split('?')[1])).invalid, false);
  }
});

test('school and department counts match the supplied catalogue', () => {
  assert.equal(CENTRAL_EVENTS.length, 3);
  const counts = Object.fromEntries(Object.values(schoolsConfigMap).map(school => [
    school.id, school.departments.reduce((n, department) => n + department.events.length, 0),
  ]));
  assert.deepEqual(counts, { engineering: 36, science: 6, management: 6, 'arts-commerce': 3, law: 4 });
  for (const school of Object.values(schoolsConfigMap)) {
    for (const department of school.departments) assert.equal(department.events, OFFICIAL_DEPARTMENTS[department.id].events);
  }
});

test('catalogue schedules and eligibility are preserved', () => {
  const gatequest = CENTRAL_EVENTS.find(event => event.id === 'gatequest');
  assert.equal(gatequest.venue, 'ECE-324');
  assert.equal(gatequest.schedule, '19 Feb, 11:00 AM–12:30 PM');
  assert.equal(gatequest.eligibility, 'ECE, EIE and EEE students');
  const ai = engineeringDepartmentsData.find(department => department.id === 'ai');
  assert.deepEqual(ai.events.map(event => event.name), ['Hackathon', 'Data Detective', 'AI Escape Room', 'Mind Behind the Prompt', 'Data Heist']);
  assert.deepEqual(ai.events.map(event => event.venue), ['Lab 4', 'Lab 1', 'Lab 2', 'Lab 5', 'Lab 3']);
  assert.equal(ai.events[3].teamSize, '2–3 members');
  assert.equal(OFFICIAL_DEPARTMENTS.cse.events.length, 10);
});

test('event search finds department competitions, including Data Detective and Corporate Chanakya', () => {
  const find = query => filterEventGroups(DOCUMENT_EVENT_GROUPS, query).flatMap(group => group.entries);
  assert.deepEqual(find('  DATA   DETECTIVE ').map(entry => entry.event.id), ['ai-2']);
  assert.equal(find('data detective')[0].registrationHref, '/register?school=engineering&dept=ai&event=ai-2');
  assert.equal(find('corporate chanakya')[0].event.id, 'mba-1');
  assert.equal(find('Artificial Intelligence').filter(entry => entry.registrationHref.includes('dept=ai&')).length, 5);
  assert.equal(find('   ').length, DOCUMENT_EVENT_COUNT);
  assert.equal(find('nonexistent-event-1234').length, 0);
});
