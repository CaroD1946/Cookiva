import * as THREE from 'three';

export class ExplodedViewController {
  private explodeTarget = 0; // 0 = assembled, 1 = fully exploded
  private explodeCurrent = 0;
  private readonly vectors = new Map<string, THREE.Vector3>();
  private readonly tempVec = new THREE.Vector3();

  configure(items: Array<{ objectName: string; explodedPosition: [number, number, number] }>) {
    this.vectors.clear();
    for (const item of items) {
      this.vectors.set(
        item.objectName,
        new THREE.Vector3(
          item.explodedPosition[0],
          item.explodedPosition[1],
          item.explodedPosition[2],
        ),
      );
    }
  }

  setFactor(factor: number) {
    this.explodeTarget = Math.max(0, Math.min(1.5, factor));
  }

  getTargetFactor(): number {
    return this.explodeTarget;
  }

  assemble() {
    this.explodeTarget = 0;
  }

  explode(factor = 1) {
    this.explodeTarget = Math.max(0, Math.min(1.5, factor));
  }

  update(
    objectMap: Map<string, THREE.Object3D>,
    basePositions: Map<string, THREE.Vector3>,
    activeName: string | null,
    elapsed: number,
  ) {
    this.explodeCurrent += (this.explodeTarget - this.explodeCurrent) * 0.12;

    objectMap.forEach((obj, name) => {
      const base = basePositions.get(name);
      if (!base) return;
      const vec = this.vectors.get(name);
      this.tempVec.copy(base);
      if (vec) {
        this.tempVec.addScaledVector(vec, this.explodeCurrent);
      }
      if (activeName && name === activeName) {
        this.tempVec.y += 0.08 + Math.sin(elapsed * 3.0) * 0.012;
      }
      obj.position.lerp(this.tempVec, 0.16);
    });
  }
}
