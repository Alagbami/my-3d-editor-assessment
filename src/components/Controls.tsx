// src/components/Controls.tsx
//import React from "react";
import { OrbitControls } from "@react-three/drei";

type Props = {
  enablePan?: boolean;
  enableRotate?: boolean;
  enableZoom?: boolean;
};

/**
 * Simple wrapper for OrbitControls so usage is concise and typed.
 */
export default function Controls({ enablePan = true, enableRotate = true, enableZoom = true }: Props) {
  return <OrbitControls makeDefault enablePan={enablePan} enableRotate={enableRotate} enableZoom={enableZoom} />;
}
