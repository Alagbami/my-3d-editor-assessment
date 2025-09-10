// src/components/Toolbar.tsx
//import React from "react";

type Props = {
  onLoadModel: (url: string) => void;
  onUploadFile: (file?: File) => void;
  onExport: () => void;
  onImport: (file?: File) => void;
};

export default function Toolbar({ onLoadModel, onUploadFile, onExport, onImport }: Props) {
  return (
    <div style={{ marginBottom: 12 }}>
      <h3 style={{ marginTop: 0 }}>Toolbar</h3>

      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <button onClick={() => onLoadModel("/demo/model.glb")}>Load demo</button>

        <label style={{ display: "inline-block" }}>
          <input
            type="file"
            accept=".glb,model/gltf-binary"
            onChange={(e) => onUploadFile(e.target.files?.[0])}
            style={{ display: "none" }}
          />
          <button onClick={(ev) => {
            // trigger hidden file input (previous sibling is the input)
            const input = (ev.currentTarget.previousElementSibling as HTMLInputElement) ?? null;
            input?.click();
          }}>
            Upload .glb
          </button>
        </label>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <button onClick={onExport}>Export hotspots</button>
        <label>
          <input type="file" accept="application/json" onChange={(e) => onImport(e.target.files?.[0])} style={{ display: "none" }} />
          <button onClick={(ev) => {
            const input = (ev.currentTarget.previousElementSibling as HTMLInputElement) ?? null;
            input?.click();
          }}>Import JSON</button>
        </label>
      </div>
    </div>
  );
}
