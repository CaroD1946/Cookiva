import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface CameraPreset {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

export class Food3DCameraController {
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  private readonly defaultPreset: CameraPreset;
  private tweenTargetPos: THREE.Vector3 | null = null;
  private tweenLookAt: THREE.Vector3 | null = null;

  constructor(
    domElement: HTMLElement,
    aspect: number,
    opts?: {
      position?: [number, number, number];
      target?: [number, number, number];
      minDistance?: number;
      maxDistance?: number;
    },
  ) {
    const pos = opts?.position ?? [0, 2.75, 3.65];
    const tgt = opts?.target ?? [0, 0.52, 0];

    this.camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 60);
    this.camera.position.set(pos[0], pos[1], pos[2]);

    this.controls = new OrbitControls(this.camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = opts?.minDistance ?? 1.8;
    this.controls.maxDistance = opts?.maxDistance ?? 6.8;
    this.controls.minPolarAngle = 0.18;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.06;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.controls.target.set(tgt[0], tgt[1], tgt[2]);
    this.controls.update();

    this.defaultPreset = {
      position: this.camera.position.clone(),
      target: this.controls.target.clone(),
    };
  }

  setAutoRotate(enabled: boolean) {
    this.controls.autoRotate = enabled;
    this.controls.autoRotateSpeed = 0.85;
  }

  reset() {
    this.tweenTargetPos = this.defaultPreset.position.clone();
    this.tweenLookAt = this.defaultPreset.target.clone();
  }

  focusOnObject(obj: THREE.Object3D) {
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return;
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const radius = Math.max(0.55, size.length() * 0.65);

    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    if (dir.lengthSq() < 0.001) dir.set(0, 0.65, 1).normalize();
    const dist = Math.max(2.0, Math.min(4.6, radius * 2.45));

    this.tweenLookAt = center;
    this.tweenTargetPos = center.clone().addScaledVector(dir, dist);
    this.tweenTargetPos.y = Math.max(this.tweenTargetPos.y, center.y + 0.55);
  }

  cancelTween() {
    this.tweenTargetPos = null;
    this.tweenLookAt = null;
  }

  update(aspect?: number) {
    if (aspect && aspect > 0 && Math.abs(this.camera.aspect - aspect) > 0.001) {
      this.camera.aspect = aspect;
      this.camera.updateProjectionMatrix();
    }
    if (this.tweenTargetPos && this.tweenLookAt) {
      this.camera.position.lerp(this.tweenTargetPos, 0.1);
      this.controls.target.lerp(this.tweenLookAt, 0.1);
      if (
        this.camera.position.distanceTo(this.tweenTargetPos) < 0.02 &&
        this.controls.target.distanceTo(this.tweenLookAt) < 0.02
      ) {
        this.cancelTween();
      }
    }
    this.controls.update();
  }

  dispose() {
    this.controls.dispose();
  }
}
