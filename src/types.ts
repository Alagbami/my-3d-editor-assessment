// src/types.ts
export type Hotspot = {
  id: string;
  position: [number, number, number];
  label: string;
};

export type HotspotItemProps = Hotspot & {
  onUpdate: (id: string, p: [number, number, number], newLabel?: string) => void;
  onDelete: (id: string) => void;
};