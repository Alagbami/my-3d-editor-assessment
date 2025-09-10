// src/utils/frameModel.ts
import * as THREE from "three";

/**
 * Center and frame a loaded model in the scene.
 * - object: the loaded group/scene
 * - camera: the scene camera (PerspectiveCamera expected)
 * - controls (optional): OrbitControls instance to set the target
 */
export function frameModel(object: THREE.Object3D, camera: THREE.Camera, controls?: { target?: THREE.Vector3 | { set: (x:number,y:number,z:number) => void } }) {
  if (!object) return;
  const box = new THREE.Box3().setFromObject(object);
  const size = new THREE.Vector3();
  box.getSize(size);
  const center = new THREE.Vector3();
  box.getCenter(center);

  // center object at origin
  object.position.x -= center.x;
  object.position.y -= center.y;
  object.position.z -= center.z;

  const maxSize = Math.max(size.x, size.y, size.z);
  const fov = (camera as THREE.PerspectiveCamera).fov ?? 50;
  const fovInRad = (fov * Math.PI) / 180;
  const distance = (maxSize / 2) / Math.tan(fovInRad / 2);

  if (camera instanceof THREE.PerspectiveCamera) {
    const offset = distance * 1.6 + 0.5;
    camera.position.set(offset, offset, offset);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  if (controls && (controls as any).target && typeof (controls as any).target.set === "function") {
    try {
      (controls as any).target.set(0, 0, 0);
    } catch {}
  }
}
