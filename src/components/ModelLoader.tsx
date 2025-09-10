// src/components/ModelLoader.tsx
import { useEffect, useRef } from "react";
import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader";
import * as THREE from "three";
import { createGLTFLoader } from "../utils/loaders";

type Props = {
  url: string;
  onReady?: (group: THREE.Group) => void;
  dracoPath?: string;
};

/**
 * ModelLoader: loads a glb/gltf and renders its scene as a primitive.
 * - uses useLoader with GLTFLoader and configures DRACOLoader if dracoPath provided
 */
export default function ModelLoader({ url, onReady, dracoPath = "/draco/" }: Props) {
  // create a loader configured with DRACO support
  //const loader = useRef<typeof GLTFLoader | null>(null);
  const loader = useRef<typeof GLTFLoader | null>(null);
  if (!loader.current) {
    loader.current = createGLTFLoader(dracoPath);
  }

  // useLoader accepts a loader and optional onProgress config via the third param
  // const gltf = useLoader(GLTFLoader, url, (l) => {
  //   try {
  //     const draco = new DRACOLoader();
  //     draco.setDecoderPath(dracoPath);
  //     (l as GLTFLoader).setDRACOLoader(draco);
  //   } catch {
  //     // ignore
  //   }
  // }) as any;
const gltf = useLoader(GLTFLoader, url, (l) => {
  try {
    const draco = new DRACOLoader();
    draco.setDecoderPath(dracoPath);
    (l as any).setDRACOLoader(draco); // <- changed to `any`
  } catch {
    // ignore
  }
}) as any;
  const group = gltf?.scene ? (gltf.scene as THREE.Group) : null;

  useEffect(() => {
    if (!group) return;
    if (onReady) onReady(group);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group]);

  if (!group) return null;
  return <primitive object={group} />;
}
