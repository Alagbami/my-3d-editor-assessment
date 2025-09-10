// src/components/Scene.tsx
import  { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Html, useProgress } from "@react-three/drei";
import * as THREE from "three";
import ModelLoader from "./ModelLoader";
import Controls from "./Controls";
import Hotspot from "./Hotspot";
import { frameModel } from "../utils/frameModel";
import type { Hotspot as HotspotType } from "../types";
import { useThree } from "@react-three/fiber";

/**
 * Loader overlay inside the Canvas
 */
function LoaderOverlay() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div style={{
        padding: 12,
        background: "rgba(0,0,0,0.7)",
        color: "white",
        borderRadius: 8
      }}>
        Loading {Math.round(progress)}%
      </div>
    </Html>
  );
}

type Props = {
  modelUrl: string | null;
  hotspots: HotspotType[];
  onAddHotspot: (h: HotspotType) => void;
  onUpdateHotspot: (id: string, next: Partial<HotspotType>) => void;
  focus?: [number, number, number] | null;
  onModelRefChange?: (g: THREE.Group | null) => void;
};

/**
 * Scene component that wraps the Canvas and drives interactions.
 */
export default function Scene({ modelUrl, hotspots, onAddHotspot, onUpdateHotspot, focus = null, onModelRefChange }: Props) {
  return (
    <Canvas camera={{ position: [2, 2, 3], fov: 50 }} style={{ width: "100%", height: "100%" }}>
      <SceneContents
        modelUrl={modelUrl}
        hotspots={hotspots}
        onAddHotspot={onAddHotspot}
        onUpdateHotspot={onUpdateHotspot}
        focus={focus}
        onModelRefChange={onModelRefChange}
      />
    </Canvas>
  );
}

function SceneContents({ modelUrl, hotspots, onAddHotspot, onUpdateHotspot, focus, onModelRefChange }: Props) {
  const modelGroup = useRef<THREE.Group | null>(null);
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [internalModelUrl, setInternalModelUrl] = useState<string | null>(modelUrl);

  // track camera & dom
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setInternalModelUrl(modelUrl);
  }, [modelUrl]);

  // expose modelRef to parent if requested
  useEffect(() => {
    if (onModelRefChange) onModelRefChange(modelGroup.current);
  }, [onModelRefChange]);

  // double-click to add hotspot (raycast against loaded model)
  useEffect(() => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    canvasRef.current = canvas as HTMLCanvasElement;

    const onDbl = (ev: MouseEvent) => {
      if (!modelGroup.current) return;
      const rect = (canvas as HTMLCanvasElement).getBoundingClientRect();
      mouse.current.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.current.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.current.setFromCamera(mouse.current, (cameraRef.current as any) ?? (window as any)._three_camera_placeholder);
      const hits = raycaster.current.intersectObject(modelGroup.current!, true);
      if (hits.length === 0) return;
      const p = hits[0].point;
      const id = crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
      onAddHotspot({ id, position: [p.x, p.y, p.z], label: "New hotspot" });
    };

    canvas.addEventListener("dblclick", onDbl);
    return () => canvas.removeEventListener("dblclick", onDbl);
  }, [onAddHotspot]);

  // when a model loads, frame it
  const onModelReady = (g: THREE.Group) => {
    modelGroup.current = g;
    // try to frame using camera (get camera from global if available in three fiber)
    // We'll attempt to read camera from window placeholder (set by CameraFrameEffect below)
    const cam = (window as any)._three_camera_placeholder as THREE.PerspectiveCamera | undefined;
    if (cam) frameModel(g, cam);
  };

  // camera jump on focus changes (simple lerp)
  useEffect(() => {
    if (!focus) return;
    // push focus into window so CameraFrameEffect can see it
    (window as any)._three_focus_target = new THREE.Vector3(...focus);
    // clean up after a short while
    const t = setTimeout(() => { (window as any)._three_focus_target = null; }, 1200);
    return () => clearTimeout(t);
  }, [focus]);

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[6, 10, 6]} intensity={1} castShadow />

      <Controls />

      <Suspense fallback={<LoaderOverlay />}>
        {internalModelUrl ? (
          <group ref={modelGroup as any}>
            <ModelLoader url={internalModelUrl} onReady={onModelReady} />
          </group>
        ) : null}
      </Suspense>

      {/* Render hotspots */}
      {hotspots.map((h) => (
        <Hotspot
          key={h.id}
          hotspot={h}
          modelRef={modelGroup.current}
          onUpdate={(id, pos) => onUpdateHotspot(id, { position: pos })}
          onDelete={(id) => onUpdateHotspot(id, { label: "deleted" }) /* deletion handled by parent panel */}
        />
      ))}

      {/* small hidden effect: capture camera and implement focus lerp */}
      <CameraFrameEffect onCamera={(cam) => (cameraRef.current = cam)} />
    </>
  );
}

/**
 * CameraFrameEffect - grabs camera reference and performs a small lerp to focus to window._three_focus_target if set.
 */
function CameraFrameEffect({ onCamera }: { onCamera?: (cam: THREE.PerspectiveCamera) => void }) {
  const { camera } = useThree() as { camera: THREE.PerspectiveCamera };
  useEffect(() => {
    onCamera?.(camera);
    // put camera globally for other effects (small pragmatic approach)
    (window as any)._three_camera_placeholder = camera;
    return () => {
      (window as any)._three_camera_placeholder = null;
    };
  }, [camera, onCamera]);

  useEffect(() => {
    let raf = 0;
    let t = 0;
    const duration = 0.6; // seconds
    const startPos = camera.position.clone();
    const animate = () => {
      raf = requestAnimationFrame(() => {
        const target: THREE.Vector3 | null = (window as any)._three_focus_target ?? null;
        if (!target) {
          // no target => reset startPos baseline periodically
          t = 0;
          return;
        }
        t += 1 / 60;
        const alpha = Math.min(1, t / (duration));
        camera.position.lerpVectors(startPos, new THREE.Vector3(target.x + 1.2, target.y + 1.2, target.z + 1.2), alpha);
        camera.lookAt(target.x, target.y, target.z);
        camera.updateProjectionMatrix();
        if (alpha < 1) animate();
      });
    };
    animate();
    return () => cancelAnimationFrame(raf);
  }, [camera]);

  return null;
}
