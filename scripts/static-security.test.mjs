import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { META_CSP, RESPONSE_CSP } from '../src/security/policy.ts';

const directives = value => Object.fromEntries(value.split(';').map(part=>part.trim().split(/\s+/)).filter(parts=>parts[0]).map(([name,...sources])=>[name,sources]));

test('CSP blocks executable inline code and inline stylesheet blocks, limiting the styling exception to attributes',()=>{
  const policy=directives(META_CSP);
  assert.deepEqual(policy['style-src'],["'self'"]);
  assert.deepEqual(policy['style-src-elem'],["'self'"]);
  assert.deepEqual(policy['style-src-attr'],["'unsafe-inline'"]);
  assert.deepEqual(policy['script-src-attr'],["'none'"]);
  assert.deepEqual(policy['connect-src'],["'self'", 'blob:', 'https://firestore.googleapis.com'], 'Only Firestore and local resources are permitted');
  assert(!policy['script-src'].includes("'unsafe-inline'"));
  assert(!policy['script-src'].includes("'unsafe-eval'"));
  assert(policy['script-src'].includes("'wasm-unsafe-eval'"), 'Only the local mesh decoder needs WebAssembly compilation');
  assert(!policy['frame-ancestors'],'Do not put unsupported response-only directives in a meta policy.');
  assert.deepEqual(directives(RESPONSE_CSP)['frame-ancestors'],["'none'"]);
});

test('Cloudflare and Apache use the same policy as the static HTML, with frame protection added as a header',async()=>{
  const headers=await readFile('public/_headers','utf8');
  const apache=await readFile('public/.htaccess','utf8');
  assert(headers.includes(`Content-Security-Policy: ${RESPONSE_CSP}`));
  assert(apache.includes(`Header set Content-Security-Policy "${RESPONSE_CSP}"`));
  for(const name of ['X-Frame-Options','Strict-Transport-Security','X-Content-Type-Options','Permissions-Policy']) {
    assert(headers.includes(`${name}:`)); assert(apache.includes(`Header set ${name} `));
  }
});

test('the obsolete registration flow and false verification copy cannot return',async()=>{
  assert(!existsSync('src/RegisterPage.tsx'));
  assert(!existsSync('src/components/RegistrationBackground.tsx'));
  async function inspect(dir){
    for(const entry of await readdir(dir,{withFileTypes:true})){
      const path=`${dir}/${entry.name}`;
      if(entry.isDirectory())await inspect(path);
      else if(path.endsWith('.tsx'))assert(!/Delegate Registration Sealed|registration for SUPRAGNA 2K27 has been successfully verified/i.test(await readFile(path,'utf8')),path);
    }
  }
  await inspect('src');
});

test('brochure has a same-origin image preview for each page instead of a blocked frame', async () => {
  const source = await readFile('src/pages/brochure/Brochure.tsx', 'utf8');
  assert(!/<iframe\b|<object\b|<embed\b/i.test(source));
  assert(source.includes('href={pdfFile}'));
  const pdf = await readFile('src/assets/Supragna2K27_Brochure.pdf');
  const manifest = JSON.parse(await readFile('src/assets/brochure-preview/manifest.json', 'utf8'));
  assert.equal(createHash('sha256').update(pdf).digest('hex'), manifest.pdfSha256, 'Regenerate previews and their manifest after changing the PDF');
  assert.deepEqual(pdf, await readFile('public/assets/Supragna2K27_Brochure.pdf'));
  assert.equal(manifest.pages.length, 5);
  for (let page = 1; page <= 5; page++) {
    assert(source.includes(`brochure-preview/page-${page}.webp`));
    const image = await readFile(`src/assets/brochure-preview/page-${page}.webp`);
    assert.equal(image.toString('ascii', 0, 4), 'RIFF');
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    const entry = manifest.pages[page - 1];
    assert.equal(createHash('sha256').update(image).digest('hex'), entry.sha256);
    const metadata = await sharp(image).metadata();
    assert.equal(metadata.width, entry.width); assert.equal(metadata.height, entry.height);
  }
});
