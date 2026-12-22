"use client";

import { useEffect } from "react";
import { useSite } from "@/components/providers";
import { osCopy } from "@/lib/os-copy";
import { MENU_BAR_HEIGHT, useOs, type WindowState } from "./os-provider";
import { windowTitle } from "./window-title";

export type ExposeSlot = { dx: number; dy: number; scale: number; label: { x: number; y: number } };

export function exposeLayout(windows: WindowState[]): Map<string, ExposeSlot> {
  const visible = windows.filter((w) => !w.minimized).sort((a, b) => a.id.localeCompare(b.id));
  const slots = new Map<string, ExposeSlot>();
  if (!visible.length) return slots;

  const cols = Math.ceil(Math.sqrt(visible.length));
  const rows = Math.ceil(visible.length / cols);
  const area = { x: 48, y: MENU_BAR_HEIGHT + 56, width: innerWidth - 96, height: innerHeight - MENU_BAR_HEIGHT - 190 };
  const cellW = area.width / cols;
  const cellH = area.height / rows;

  visible.forEach((w, i) => {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? visible.length - row * cols : cols;
    const col = i % cols;
    const offset = ((cols - inRow) * cellW) / 2;
    const scale = Math.min((cellW - 48) / w.width, (cellH - 64) / w.height, 0.85);
    const cx = area.x + offset + col * cellW + cellW / 2;
    const cy = area.y + row * cellH + cellH / 2 - 12;
    slots.set(w.id, {
      dx: cx - (w.x + w.width / 2),
      dy: cy - (w.y + w.height / 2),
      scale,
      label: { x: cx, y: cy + (w.height * scale) / 2 + 14 },
    });
  });
  return slots;
}

export function MissionControl() {
  const os = useOs();
  const { locale } = useSite();
  const { setExpose, expose } = os;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "F3" || (event.ctrlKey && event.key === "ArrowUp")) {
        event.preventDefault();
        setExpose(!expose);
      }
      if (event.key === "Escape" && expose) setExpose(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expose, setExpose]);

  if (!expose) return null;
  const slots = exposeLayout(os.windows);

  return (
    <>
      <div
        aria-hidden
        onPointerDown={() => setExpose(false)}
        className="fixed inset-0 bg-black/35 backdrop-blur-[6px] [animation:snap-in_300ms_ease]"
      />
      <p className="menubar-text pointer-events-none fixed inset-x-0 top-10 z-[5] text-center text-[13px] font-medium">
        {osCopy[locale].mac.missionHint}
      </p>
      {os.windows
        .filter((w) => slots.has(w.id))
        .map((w) => {
          const slot = slots.get(w.id)!;
          return (
            <span
              key={w.id}
              className="menubar-text pointer-events-none fixed z-[200] -translate-x-1/2 rounded-full bg-black/30 px-3 py-0.5 text-[12px] font-medium"
              style={{ left: slot.label.x, top: slot.label.y }}
            >
              {windowTitle(w.target, locale)}
            </span>
          );
        })}
    </>
  );
}
