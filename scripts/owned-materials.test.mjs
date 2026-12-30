import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh, MeshStandardMaterial, BoxGeometry, Texture } from 'three';
import { ownActorMaterials } from '../src/dragon/ownedMaterials.ts';

test('renderer-owned materials preserve appearance and shared assets without retaining disposed renderer listeners', () => {
  const texture = new Texture();
  const original = new MeshStandardMaterial({ color: 0xc32b12, roughness: 0.43, metalness: 0.2, map: texture });
  const geometry = new BoxGeometry();
  let sourceDisposals = 0;
  original.addEventListener('dispose', () => sourceDisposals++);
  for (let i = 0; i < 20; i++) {
    const actor = new Group();
    const a = new Mesh(geometry, original), b = new Mesh(geometry, [original]);
    actor.add(a, b);
    const release = ownActorMaterials(actor);
    assert.notEqual(a.material, original);
    assert.equal(b.material[0], a.material);
    assert.equal(a.geometry, geometry);
    assert.equal(a.material.map, texture);
    assert.equal(a.material.color.getHex(), original.color.getHex());
    assert.equal(a.material.roughness, original.roughness);
    assert.equal(a.material.metalness, original.metalness);
    let disposed = 0;
    const rendererListener = () => { disposed++; a.material.removeEventListener('dispose', rendererListener); };
    a.material.addEventListener('dispose', rendererListener);
    release(); release();
    assert.equal(disposed, 1);
    assert.equal(a.material.hasEventListener('dispose', rendererListener), false);
  }
  assert.equal(sourceDisposals, 0);
  assert.equal(original.map, texture);
});
