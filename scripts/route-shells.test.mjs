import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROUTE_TITLES, writeRouteShells } from './route-shells.mjs';

test('each public route has crawler metadata and retains prefixed production assets', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'supragna-shell-'));
  try {
    await writeFile(join(directory, 'index.html'), '<html><head><meta property="og:title" content="old"><meta property="og:url" content="old"></head><body><script src="/supragna2k27-website/assets/app.js"></script></body></html>');
    await writeRouteShells(directory);
    for (const route of Object.keys(ROUTE_TITLES)) {
      const html = await readFile(join(directory, route, 'index.html'), 'utf8');
      assert(html.includes(`rel="canonical" href="https://supragna.in/${route}"`));
      assert(html.includes('<title data-static-metadata>'));
      assert(html.includes('/supragna2k27-website/assets/app.js'));
      assert(!html.includes('content="old"'));
      assert.equal(html.includes('rel="preload" as="image"'), route === '');
      if (!route) assert(html.includes('/supragna2k27-website/images/intro/torii.webp'));
      assert(!html.includes('supragna2k27.in'));
      const sitemap = await readFile(join(directory, 'sitemap.xml'), 'utf8');
      assert(sitemap.includes(`https://supragna.in/${route}`));
      assert(!sitemap.includes('/gallery'));
      assert((await readFile(join(directory, 'robots.txt'), 'utf8')).includes('https://supragna.in/sitemap.xml'));
    }
  } finally { await rm(directory, { recursive: true, force: true }); }
});


test('the linked schools alias can refresh directly and canonicalises to Events', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'supragna-alias-'));
  try {
    await writeFile(join(directory, 'index.html'), '<html><head></head><body><script src="/assets/app.js"></script></body></html>');
    await writeRouteShells(directory);
    const html = await readFile(join(directory, 'schools/index.html'), 'utf8');
    assert(html.includes('rel="canonical" href="https://supragna.in/events"'));
    assert(html.includes('/assets/app.js'));
    assert(!(await readFile(join(directory, 'sitemap.xml'), 'utf8')).includes('/schools<'));
  } finally { await rm(directory, { recursive: true, force: true }); }
});
