import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface LoadedFoodModel {
  scene: THREE.Group;
  objectMap: Map<string, THREE.Object3D>;
  basePositions: Map<string, THREE.Vector3>;
  dispose: () => void;
}

export const Food3DModelLoader = {
  async loadGLB(
    url: string,
    expectedNames: string[],
    onProgress?: (percent: number) => void,
    shadowsEnabled = true,
  ): Promise<LoadedFoodModel> {
    const loader = new GLTFLoader();

    const gltf = await new Promise<GLTF>((resolve, reject) => {
      loader.load(
        url,
        (result) => resolve(result),
        (evt) => {
          if (evt.lengthComputable && evt.total > 0) {
            onProgress?.(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
          } else {
            onProgress?.(55);
          }
        },
        (err) => reject(err instanceof Error ? err : new Error('Failed to load GLB model')),
      );
    });

    onProgress?.(100);

    const root = gltf.scene;
    const objectMap = new Map<string, THREE.Object3D>();
    const basePositions = new Map<string, THREE.Vector3>();

    root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = shadowsEnabled;
        mesh.receiveShadow = shadowsEnabled;
        // Clone materials per mesh so highlight/dimming never leaks across parts
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => m.clone());
        } else if (mesh.material) {
          mesh.material = mesh.material.clone();
        }
      }
    });

    for (const name of expectedNames) {
      const found = root.getObjectByName(name);
      if (found) {
        found.userData.objectName = name;
        found.traverse((desc) => {
          desc.userData.objectName = name;
        });
        objectMap.set(name, found);
        basePositions.set(name, found.position.clone());
      }
    }

    const dispose = () => {
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if (!mat) return;
          const std = mat as THREE.MeshStandardMaterial;
          std.map?.dispose();
          std.normalMap?.dispose();
          std.roughnessMap?.dispose();
          std.metalnessMap?.dispose();
          mat.dispose();
        });
      });
    };

    return { scene: root, objectMap, basePositions, dispose };
  },
};
