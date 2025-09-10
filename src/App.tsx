// src/App.tsx
import React, { useCallback, useState } from "react";
import Scene from "./components/Scene";
import HotspotPanel from "./components/HotspotPanel";
import Toolbar from "./components/Toolbar";
import type { Hotspot } from "./types";

import "./index.css";

export default function App() {
  const [modelUrl, setModelUrl] = useState<string | null>(null);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [focus, setFocus] = useState<[number, number, number] | null>(null);

  const addHotspot = useCallback((h: Hotspot) => {
    setHotspots((s) => [...s, h]);
  }, []);

  const updateHotspot = useCallback((id: string, next: Partial<Hotspot>) => {
    setHotspots((list) => list.map((it) => (it.id === id ? { ...it, ...next } : it)));
  }, []);

  const deleteHotspot = useCallback((id: string) => {
    setHotspots((list) => list.filter((it) => it.id !== id));
  }, []);

  const importHotspots = useCallback((payload: { model?: string | null; hotspots?: Hotspot[] }) => {
    if (payload.model) setModelUrl(payload.model);
    if (Array.isArray(payload.hotspots)) setHotspots(payload.hotspots);
  }, []);

  return (
    <div className="app-root">
      <div className="editor-canvas">
        <Scene
          modelUrl={modelUrl}
          hotspots={hotspots}
          onAddHotspot={addHotspot}
          onUpdateHotspot={(id, p) => updateHotspot(id, p)}
          focus={focus}
          onModelRefChange={(g) => {
            // optional: we could store model ref here if needed
          }}
        />
      </div>

      <aside className="sidebar">
        <Toolbar
          onLoadModel={(url) => setModelUrl(url)}
          onUploadFile={(f) => {
            if (!f) return;
            const url = URL.createObjectURL(f);
            setModelUrl(url);
          }}
          onExport={() => {
            const payload = { model: modelUrl, hotspots };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "hotspots.json";
            a.click();
            URL.revokeObjectURL(a.href);
          }}
          onImport={(file) => {
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              try {
                const parsed = JSON.parse(reader.result as string);
                importHotspots(parsed);
              } catch {
                alert("Invalid JSON");
              }
            };
            reader.readAsText(file);
          }}
        />

        <HotspotPanel
          hotspots={hotspots}
          onFocus={(pos) => setFocus(pos)}
          onUpdate={(id, next) => updateHotspot(id, next)}
          onDelete={(id) => deleteHotspot(id)}
        />
      </aside>
    </div>
  );
}
