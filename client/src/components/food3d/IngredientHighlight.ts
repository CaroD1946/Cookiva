import * as THREE from 'three';

const originalMaterialState = new WeakMap<
  THREE.Material,
  { opacity: number; transparent: boolean }
>();

export const IngredientHighlight = {
  apply(
    objectMap: Map<string, THREE.Object3D>,
    activeName: string | null,
    focusMode: boolean,
  ) {
    objectMap.forEach((obj, name) => {
      const isSelected = Boolean(activeName && name === activeName);
      const isDimmed = Boolean(focusMode && activeName && name !== activeName);

      obj.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh || !mesh.material) return;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

        mats.forEach((mat) => {
          if (!originalMaterialState.has(mat)) {
            originalMaterialState.set(mat, {
              opacity: mat.opacity,
              transparent: mat.transparent,
            });
          }
          const orig = originalMaterialState.get(mat)!;
          const std = mat as THREE.MeshStandardMaterial;

          if ('emissive' in std && std.emissive) {
            if (isSelected) {
              std.emissive.set('#D94F35');
              std.emissiveIntensity = 0.28;
            } else {
              std.emissive.set('#000000');
              std.emissiveIntensity = 0;
            }
          }

          if (isDimmed) {
            mat.transparent = true;
            mat.opacity = Math.min(orig.opacity, 0.28);
          } else {
            mat.transparent = orig.transparent;
            mat.opacity = orig.opacity;
          }
          mat.needsUpdate = false;
        });
      });
    });
  },
};
