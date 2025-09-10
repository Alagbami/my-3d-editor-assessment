// src/components/HotspotPanel.tsx
//import React from "react";
import type { Hotspot } from "../types";

type Props = {
  hotspots: Hotspot[];
  onFocus: (pos: [number, number, number]) => void;
  onUpdate: (id: string, next: Partial<Hotspot>) => void;
  onDelete: (id: string) => void;
};

export default function HotspotPanel({ hotspots, onFocus, onUpdate, onDelete }: Props) {
  return (
    <div>
      <h4 style={{ marginTop: 0 }}>Hotspots ({hotspots.length})</h4>
      <div style={{ maxHeight: 420, overflow: "auto", paddingRight: 8 }}>
        {hotspots.length === 0 && <div style={{ color: "#666", fontSize: 13 }}>No hotspots yet. Double-click model to add one.</div>}
        {hotspots.map((h) => (
          <div key={h.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f3f4f6" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14 }}>{h.label}</div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>{h.position.map((n) => n.toFixed(2)).join(", ")}</div>
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={() => onFocus(h.position)}>Go</button>
              <button onClick={() => {
                const nextLabel = prompt("New label", h.label);
                if (nextLabel !== null) onUpdate(h.id, { label: nextLabel });
              }}>Edit</button>
              <button onClick={() => onDelete(h.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
