import * as THREE from 'three';

export interface ScreenPin {
  id: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
  color: string;
}

export class IngredientInteraction {
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly projVec = new THREE.Vector3();
  private downX = 0;
  private downY = 0;
  private readonly dom: HTMLElement;
  private readonly camera: THREE.Camera;
  private readonly getPickables: () => THREE.Object3D[];
  private readonly onHover: (name: string | null) => void;
  private readonly onSelect: (name: string) => void;
  private readonly onUserDrag?: () => void;

  constructor(opts: {
    domElement: HTMLElement;
    camera: THREE.Camera;
    getPickables: () => THREE.Object3D[];
    onHover: (name: string | null) => void;
    onSelect: (name: string) => void;
    onUserDrag?: () => void;
  }) {
    this.dom = opts.domElement;
    this.camera = opts.camera;
    this.getPickables = opts.getPickables;
    this.onHover = opts.onHover;
    this.onSelect = opts.onSelect;
    this.onUserDrag = opts.onUserDrag;

    this.dom.addEventListener('pointerdown', this.handlePointerDown);
    this.dom.addEventListener('pointermove', this.handlePointerMove);
    this.dom.addEventListener('pointerleave', this.handlePointerLeave);
    this.dom.addEventListener('click', this.handleClick);
  }

  private pick(clientX: number, clientY: number): string | null {
    const rect = this.dom.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const pickables = this.getPickables().filter((o) => o.visible);
    const hits = this.raycaster.intersectObjects(pickables, true);
    const hit = hits.find((h) => h.object.visible && h.object.userData?.objectName);
    return hit ? (hit.object.userData.objectName as string) : null;
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.downX = e.clientX;
    this.downY = e.clientY;
    this.onUserDrag?.();
  };

  private handlePointerMove = (e: PointerEvent) => {
    const hitName = this.pick(e.clientX, e.clientY);
    this.dom.style.cursor = hitName ? 'pointer' : 'grab';
    this.onHover(hitName);
  };

  private handlePointerLeave = () => {
    this.dom.style.cursor = 'grab';
    this.onHover(null);
  };

  private handleClick = (e: MouseEvent) => {
    const dist = Math.hypot(e.clientX - this.downX, e.clientY - this.downY);
    if (dist > 6) return;
    const hitName = this.pick(e.clientX, e.clientY);
    if (hitName) {
      this.onSelect(hitName);
    }
  };

  computePins(
    objectMap: Map<string, THREE.Object3D>,
    metaList: Array<{ objectName: string; shortLabel: string; colorHex: string; pinOffset: [number, number, number] }>,
    width: number,
    height: number,
  ): ScreenPin[] {
    const pins: ScreenPin[] = [];
    for (const item of metaList) {
      const obj = objectMap.get(item.objectName);
      if (!obj || !obj.visible) continue;
      this.projVec
        .copy(obj.position)
        .add(new THREE.Vector3(item.pinOffset[0], item.pinOffset[1], item.pinOffset[2]));
      this.projVec.project(this.camera);
      const x = (this.projVec.x * 0.5 + 0.5) * width;
      const y = (-this.projVec.y * 0.5 + 0.5) * height;
      const visible = this.projVec.z < 1 && x > 22 && x < width - 22 && y > 22 && y < height - 22;
      pins.push({
        id: item.objectName,
        label: item.shortLabel,
        x,
        y,
        visible,
        color: item.colorHex,
      });
    }
    return pins;
  }

  dispose() {
    this.dom.removeEventListener('pointerdown', this.handlePointerDown);
    this.dom.removeEventListener('pointermove', this.handlePointerMove);
    this.dom.removeEventListener('pointerleave', this.handlePointerLeave);
    this.dom.removeEventListener('click', this.handleClick);
  }
}
