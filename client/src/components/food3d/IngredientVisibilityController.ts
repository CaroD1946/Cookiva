import * as THREE from 'three';

export const IngredientVisibilityController = {
  apply(
    objectMap: Map<string, THREE.Object3D>,
    hiddenNames: Set<string>,
    isolatedName: string | null,
  ) {
    objectMap.forEach((obj, name) => {
      if (isolatedName) {
        obj.visible = name === isolatedName;
      } else {
        obj.visible = !hiddenNames.has(name);
      }
    });
  },
};
