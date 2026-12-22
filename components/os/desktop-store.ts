"use client";

import { useCallback, useSyncExternalStore } from "react";
import { folderIds, type FolderId, type WindowTarget } from "@/lib/os";
import type { Point } from "./os-provider";

export type DesktopItemId = FolderId | "cv" | "readme" | "contact";

export const desktopItemIds: DesktopItemId[] = [...folderIds, "cv", "readme", "contact"];

export function desktopTarget(id: DesktopItemId): WindowTarget {
  if (id === "cv") return { kind: "app", app: "preview" };
  if (id === "readme") return { kind: "app", app: "notes" };
  if (id === "contact") return { kind: "app", app: "mail" };
  return { kind: "app", app: "files", folder: id };
}

type DesktopState = {
  positions: Partial<Record<DesktopItemId, Point>>;
  trashed: DesktopItemId[];
};

const KEY = "mr-desktop";
const EVENT = "mr:desktop";
const empty: DesktopState = { positions: {}, trashed: [] };

let cachedRaw: string | null = null;
let cachedValue: DesktopState = empty;

function read(): DesktopState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? { ...empty, ...(JSON.parse(raw) as Partial<DesktopState>) } : empty;
  } catch {
    cachedValue = empty;
  }
  return cachedValue;
}

function write(next: DesktopState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useDesktop() {
  const state = useSyncExternalStore(subscribe, read, () => empty);

  const move = useCallback((positions: Partial<Record<DesktopItemId, Point>>) => {
    const current = read();
    write({ ...current, positions: { ...current.positions, ...positions } });
  }, []);

  const trash = useCallback((ids: DesktopItemId[]) => {
    const current = read();
    write({ ...current, trashed: Array.from(new Set([...current.trashed, ...ids])) });
  }, []);

  const putBack = useCallback((ids: DesktopItemId[]) => {
    const current = read();
    write({ ...current, trashed: current.trashed.filter((id) => !ids.includes(id)) });
  }, []);

  const cleanUp = useCallback(() => write({ ...read(), positions: {} }), []);

  return { ...state, move, trash, putBack, cleanUp };
}
