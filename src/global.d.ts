// src/global.d.ts
// Minimal module declarations for three/examples imports so TypeScript doesn't error.
// This keeps the runtime imports working and silences the type system for example modules.

declare module "three/examples/jsm/loaders/GLTFLoader";
declare module "three/examples/jsm/loaders/DRACOLoader";
declare module "three/examples/jsm/controls/OrbitControls";
declare module "three/examples/jsm/loaders/OBJLoader";
declare module "three/examples/jsm/loaders/MTLLoader";
declare module "three/examples/jsm/loaders/FBXLoader"