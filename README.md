Mini 3D Editor — GLB Hotspot Annotator

One-line: A compact React + TypeScript mini editor that loads .glb models, lets users orbit/pan the scene, create draggable hotspots anchored to the model surface, edit/delete hotspots, and export/import hotspot sets as JSON — built as an interview-ready demo.

✅ Highlights / Features

Load .glb (local file or remote URL).

Orbit / pan / zoom via OrbitControls.

Double-click model surface to add a hotspot (sphere + HTML label).

Drag hotspots — snap to the mesh surface using raycasting.

Inline label editing (double-click on label).

Export / import annotations as JSON (includes model URL + hotspots).

Demo mode support (pre-seeded model + hotspots).

Small, modular codebase (clear components + helpers).

🧭 Tech stack

Frontend: React, TypeScript, Vite

3D: three, @react-three/fiber, @react-three/drei

Optional: DRACO decoding for compressed .glb (three/examples/jsm/loaders/DRACOLoader)

Dev DX: ESLint / Prettier (suggested), Husky (optional)

Testing (recommended): Playwright / Cypress for E2E, Jest for unit tests

📁 Project structure (high level)
src/
  components/
    Scene.tsx          // Canvas + scene orchestration
    ModelLoader.tsx    // GLTF loading with DRACO support
    Hotspot.tsx        // Hotspot sphere + Html label + drag logic
    Controls.tsx       // OrbitControls wrapper
    HotspotPanel.tsx   // Sidebar list of hotspots (edit/go/delete)
    Toolbar.tsx        // Upload / demo / import / export controls
  utils/
    frameModel.ts      // Center model & position camera
    loaders.ts         // createGLTFLoader (DRACO wiring)
  types.ts             // Hotspot type
  App.tsx
  index.tsx
public/
  demo/
    model.glb          // optional demo model
  draco/
    (decoder files)    // optional; for DRACO decoding
src/global.d.ts       // module declarations for three/examples imports

📦 JSON schema (export / import)

Exported JSON follows this schema:

{
  "model": "/demo/model.glb",    // optional (null if not set)
  "hotspots": [
    {
      "id": "uuid-1",
      "position": [0.12, 1.34, -0.2],
      "label": "Headlight"
    }
  ]
}


This makes it easy to re-load demo state or share annotations.

▶️ How to run (copy-paste)

Prereqs: Node 18+, Git (optional). Commands use pnpm (replace with npm if you prefer).

# 1. install dependencies
pnpm install
# or: npm install

# 2. add runtime libs if not already installed
pnpm add three @react-three/fiber @react-three/drei
# or: npm i three @react-three/fiber @react-three/drei

# 3. start dev server
pnpm dev
# or: npm run dev


Open the URL printed by Vite (usually http://localhost:5173).

🧩 DRACO support (optional)

If your .glb files are Draco-compressed:

Put decoder files under public/draco/ (e.g. draco_decoder.js, draco_decoder.wasm, draco_wasm_wrapper.js).

createGLTFLoader(dracoPath = "/draco/") in src/utils/loaders.ts sets decoder path for runtime decoding. Vite serves public/ automatically.

If you want, I can provide exact cp commands for your OS.

🛠 Implementation notes (how it works)

Model loading: ModelLoader uses GLTFLoader (optionally with DRACOLoader) and calls onReady(group) once loaded.

Framing: frameModel computes a bounding box, recenters the model at origin, and moves the camera to a diagonal view that fits the model.

Hotspot creation: Scene listens for dblclick on the canvas, raycasts against the model, and stores [x,y,z] world coordinates. Double-click reduces accidental creation.

Dragging: While dragging, pointermove events cast a ray through the mouse; the first hit on the mesh becomes the new hotspot position. If no hit, we project a point at the hotspot depth so dragging remains usable.

Labels: Labels are rendered using <Html> from @react-three/drei for accessible inline editing.

Persistence: Export a JSON blob containing the model URL and hotspots. Import restores the view.

🛡️ Edge cases handled

Large files show progress using useProgress() from @react-three/drei.

Invalid uploader file types are rejected with an alert.

Hotspot creation is double-click only to avoid accidental clicks.

A src/global.d.ts declaration file silences TypeScript errors for three/examples imports.