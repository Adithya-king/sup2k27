import { Material, Mesh, type Object3D } from 'three';

/** A renderer owns its material listeners; original geometry/textures stay shared. */
export function ownActorMaterials(actor: Object3D) {
  const copies = new Map<Material, Material>();
  const copy = (material: Material) => {
    let owned = copies.get(material);
    if (!owned) { owned = material.clone(); copies.set(material, owned); }
    return owned;
  };
  actor.traverse(node => {
    if (node instanceof Mesh) node.material = Array.isArray(node.material) ? node.material.map(copy) : copy(node.material);
  });
  return () => { copies.forEach(material => material.dispose()); copies.clear(); };
}
