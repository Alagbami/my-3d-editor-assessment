// src/components/Hotspot.tsx
import { useEffect, useRef, useState } from "react";
//import { Html, useThree } from "@react-three/drei";
import { Html } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Hotspot as HotspotType } from "../types";

type Props = {
  hotspot: HotspotType;
  modelRef: THREE.Object3D | null;
  onUpdate: (id: string, pos: [number, number, number]) => void;
  onDelete: (id: string) => void;
};

/**
 * Hotspot component:
 * - renders a small sphere at hotspot.position
 * - shows an editable label (double-click)
 * - supports dragging: while dragging, raycast against modelRef to snap to surface
 */
export default function Hotspot({ hotspot, modelRef, onUpdate, onDelete }: Props) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const { camera, gl } = useThree();
  const ray = useRef(new THREE.Raycaster());
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(hotspot.label);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    setLabel(hotspot.label);
  }, [hotspot.label]);

  // pointer down on the sphere: start drag
  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    // e.event is the native PointerEvent in R3F pointer handlers
    const native = e.event as PointerEvent;
    const target = native.target as Element & {
      setPointerCapture?: (id: number) => void;
    };
    try {
      target.setPointerCapture?.(native.pointerId);
    } catch {
      /* ignore */
    }
    setDragging(true);
  };

  const handlePointerUp = (e: any) => {
    e.stopPropagation();
    const native = e.event as PointerEvent;
    const target = native.target as Element & {
      releasePointerCapture?: (id: number) => void;
    };
    try {
      target.releasePointerCapture?.(native.pointerId);
    } catch {
      /* ignore */
    }
    setDragging(false);
  };

  // pointer move while dragging: compute mouse NDC and raycast against modelRef
  useEffect(() => {
    if (!dragging) return;

    const onMove = (ev: PointerEvent) => {
      if (!modelRef) return;
      const canvas = gl.domElement;
      const rect = canvas.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      const mouse = new THREE.Vector2(x, y);
      ray.current.setFromCamera(mouse, camera);
      const hits = ray.current.intersectObject(modelRef, true);
      if (hits.length > 0) {
        const p = hits[0].point;
        // update hotspot position
        onUpdate(hotspot.id, [p.x, p.y, p.z]);
      } else {
        // if no hit, project onto a plane in front of camera at hotspot depth
        const depth = new THREE.Vector3(...hotspot.position).distanceTo(camera.position);
        const tmp = new THREE.Vector3();
        ray.current.ray.at(depth, tmp);
        onUpdate(hotspot.id, [tmp.x, tmp.y, tmp.z]);
      }
    };

    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
    // intentionally exclude some items from deps to avoid re-attaching often
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging, modelRef, camera, gl.domElement, hotspot.id, hotspot.position, onUpdate]);

  return (
    <group position={hotspot.position as any}>
      <mesh
        ref={meshRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onClick={(e) => e.stopPropagation()}
      >
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>

      <Html distanceFactor={8} center>
        <div
          style={{
            minWidth: 120,
            padding: 8,
            borderRadius: 8,
            background: "white",
            boxShadow: "0 6px 18px rgba(0,0,0,0.15)",
            fontSize: 13,
            display: "flex",
            gap: 8,
            alignItems: "center",
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            setEditing(true);
          }}
        >
          {editing ? (
            <>
              <input
                value={label}
                onChange={(ev) => setLabel(ev.target.value)}
                onBlur={() => {
                  setEditing(false);
                  onUpdate(hotspot.id, hotspot.position);
                }}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter") {
                    (ev.target as HTMLInputElement).blur();
                  }
                  if (ev.key === "Escape") {
                    setLabel(hotspot.label);
                    setEditing(false);
                  }
                }}
                autoFocus
                style={{ flex: 1, padding: 6, borderRadius: 6, border: "1px solid #e6e6e6" }}
              />
              <button
                onClick={() => {
                  setEditing(false);
                  onUpdate(hotspot.id, hotspot.position);
                }}
              >
                OK
              </button>
            </>
          ) : (
            <>
              <div style={{ flex: 1 }}>{label}</div>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditing(true);
                  }}
                >
                  ✎
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(hotspot.id);
                  }}
                >
                  🗑
                </button>
              </div>
            </>
          )}
        </div>
      </Html>
    </group>
  );
}
