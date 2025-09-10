// src/utils/loaders.ts
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader";

/**
 * Create a GLTFLoader and optionally configure DRACO decoding.
 * Use this function when you want to create a loader instance and set draco decoding path.
 */
export function createGLTFLoader(dracoPath = "/draco/") {
  const loader = new GLTFLoader();
  // Configure DRACO (if you want to support draco-compressed .glb)
  try {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(dracoPath); // ensure these files are served from public/draco/
    loader.setDRACOLoader(dracoLoader);
  } catch {
    // if DRACO imports not available, ignore
  }
  return loader;
}
