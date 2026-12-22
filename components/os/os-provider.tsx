"use client";

import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from "react";
import { windowId, windowSizes, type WindowTarget } from "@/lib/os";

export type Point = { x: number; y: number };
export type Bounds = { x: number; y: number; width: number; height: number };
export type Tile = "fill" | "center" | "left" | "right" | "top-left" | "top-right" | "bottom-left" | "bottom-right";

export type WindowState = Bounds & {
  id: string;
  target: WindowTarget;
  z: number;
  minimized: boolean;
  tile: Tile | null;
  saved: Bounds | null;
  origin: Point | null;
  launch: number;
};

export type Notice = {
  id: number;
  title: string;
  body: string;
  action?: { label: string; run: () => void };
};

export type QuickLookItem = { name: string; target: WindowTarget };

type State = {
  windows: WindowState[];
  z: number;
  launches: number;
  spotlight: boolean;
  expose: boolean;
  quickLook: QuickLookItem | null;
  notices: Notice[];
};

type Action =
  | { type: "open"; target: WindowTarget; bounds: Bounds; origin: Point | null }
  | { type: "close"; id: string }
  | { type: "focus"; id: string }
  | { type: "minimize"; id: string }
  | { type: "minimizeAll" }
  | { type: "restore"; id: string; origin: Point | null }
  | { type: "tile"; id: string; tile: Tile; bounds: Bounds }
  | { type: "untile"; id: string }
  | { type: "bounds"; id: string; bounds: Bounds }
  | { type: "spotlight"; open: boolean }
  | { type: "expose"; open: boolean }
  | { type: "quickLook"; item: QuickLookItem | null }
  | { type: "notify"; notice: Notice }
  | { type: "dismiss"; id: number };

export const MENU_BAR_HEIGHT = 28;
export const DOCK_RESERVE = 84;
const GAP = 8;
const CASCADE = 28;

function update(state: State, id: string, patch: (w: WindowState) => Partial<WindowState>): WindowState[] {
  return state.windows.map((w) => (w.id === id ? { ...w, ...patch(w) } : w));
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "open": {
      const id = windowId(action.target);
      const z = state.z + 1;
      const launch = state.launches + 1;
      if (state.windows.some((w) => w.id === id)) {
        return {
          ...state,
          z,
          launches: launch,
          expose: false,
          windows: update(state, id, (w) => ({
            target: action.target,
            z,
            minimized: false,
            origin: w.minimized ? action.origin : null,
            launch: w.minimized ? launch : w.launch,
          })),
        };
      }
      const created: WindowState = {
        ...action.bounds,
        id,
        target: action.target,
        z,
        minimized: false,
        tile: null,
        saved: null,
        origin: action.origin,
        launch,
      };
      return { ...state, z, launches: launch, expose: false, windows: [...state.windows, created] };
    }
    case "close":
      return { ...state, windows: state.windows.filter((w) => w.id !== action.id) };
    case "focus": {
      const top = state.windows.reduce((max, w) => Math.max(max, w.z), 0);
      const current = state.windows.find((w) => w.id === action.id);
      if (!current || current.z === top) return state;
      const z = state.z + 1;
      return { ...state, z, windows: update(state, action.id, () => ({ z })) };
    }
    case "minimize":
      return { ...state, windows: update(state, action.id, () => ({ minimized: true })) };
    case "minimizeAll":
      return { ...state, windows: state.windows.map((w) => ({ ...w, minimized: true })) };
    case "restore": {
      const z = state.z + 1;
      const launch = state.launches + 1;
      return {
        ...state,
        z,
        launches: launch,
        windows: update(state, action.id, () => ({ minimized: false, z, origin: action.origin, launch })),
      };
    }
    case "tile":
      return {
        ...state,
        windows: update(state, action.id, (w) => ({
          ...action.bounds,
          tile: action.tile === "center" ? null : action.tile,
          saved: w.saved ?? { x: w.x, y: w.y, width: w.width, height: w.height },
        })),
      };
    case "untile":
      return {
        ...state,
        windows: update(state, action.id, (w) => ({ ...(w.saved ?? {}), tile: null, saved: null })),
      };
    case "bounds":
      return { ...state, windows: update(state, action.id, () => ({ ...action.bounds, tile: null, saved: null })) };
    case "spotlight":
      return { ...state, spotlight: action.open };
    case "expose":
      return { ...state, expose: action.open && state.windows.some((w) => !w.minimized) };
    case "quickLook":
      return { ...state, quickLook: action.item };
    case "notify":
      return { ...state, notices: [...state.notices.slice(-2), action.notice] };
    case "dismiss":
      return { ...state, notices: state.notices.filter((n) => n.id !== action.id) };
  }
}

function sizeFor(target: WindowTarget) {
  if (target.kind === "app") return windowSizes[target.app];
  return windowSizes[target.kind];
}

function workArea(): Bounds {
  return {
    x: GAP,
    y: MENU_BAR_HEIGHT + GAP,
    width: window.innerWidth - GAP * 2,
    height: window.innerHeight - MENU_BAR_HEIGHT - DOCK_RESERVE - GAP,
  };
}

export function tileBounds(tile: Tile, current: Bounds): Bounds {
  const area = workArea();
  const halfW = (area.width - GAP) / 2;
  const halfH = (area.height - GAP) / 2;
  const right = area.x + halfW + GAP;
  const bottom = area.y + halfH + GAP;

  switch (tile) {
    case "fill":
      return area;
    case "center":
      return {
        ...current,
        x: Math.round(area.x + (area.width - current.width) / 2),
        y: Math.round(area.y + Math.max(0, (area.height - current.height) / 2)),
      };
    case "left":
      return { x: area.x, y: area.y, width: halfW, height: area.height };
    case "right":
      return { x: right, y: area.y, width: halfW, height: area.height };
    case "top-left":
      return { x: area.x, y: area.y, width: halfW, height: halfH };
    case "top-right":
      return { x: right, y: area.y, width: halfW, height: halfH };
    case "bottom-left":
      return { x: area.x, y: bottom, width: halfW, height: halfH };
    case "bottom-right":
      return { x: right, y: bottom, width: halfW, height: halfH };
  }
}

function placement(target: WindowTarget, count: number): Bounds {
  const size = sizeFor(target);
  const width = Math.min(size.width, window.innerWidth - 32);
  const height = Math.min(size.height, window.innerHeight - MENU_BAR_HEIGHT - 110);
  const offset = (count % 6) * CASCADE;
  return {
    width,
    height,
    x: Math.max(16, Math.round((window.innerWidth - width) / 2) - 60 + offset),
    y: Math.max(MENU_BAR_HEIGHT + 12, Math.round((window.innerHeight - height) / 2) - 50 + offset),
  };
}

const initialState: State = {
  windows: [
    {
      id: "notes",
      target: { kind: "app", app: "notes" },
      x: 340,
      y: 64,
      ...windowSizes.notes,
      z: 1,
      minimized: false,
      tile: null,
      saved: null,
      origin: null,
      launch: 0,
    },
  ],
  z: 1,
  launches: 0,
  spotlight: false,
  expose: false,
  quickLook: null,
  notices: [],
};

type OsContextValue = State & {
  open: (target: WindowTarget, origin?: Point | null) => void;
  close: (id: string) => void;
  closeApp: (predicate: (w: WindowState) => boolean) => void;
  focus: (id: string) => void;
  minimize: (id: string) => void;
  minimizeAll: () => void;
  restore: (id: string, origin?: Point | null) => void;
  tile: (id: string, tile: Tile) => void;
  untile: (id: string) => void;
  toggleMaximize: (id: string) => void;
  setBounds: (id: string, bounds: Bounds) => void;
  setSpotlight: (open: boolean) => void;
  setExpose: (open: boolean) => void;
  setQuickLook: (item: QuickLookItem | null) => void;
  notify: (notice: Omit<Notice, "id">) => void;
  dismiss: (id: number) => void;
  activeId: string | null;
};

const OsContext = createContext<OsContextValue | null>(null);

let noticeSeed = 0;

export function OsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { windows, launches } = state;

  const open = useCallback(
    (target: WindowTarget, origin: Point | null = null) => dispatch({ type: "open", target, origin, bounds: placement(target, launches) }),
    [launches],
  );
  const close = useCallback((id: string) => dispatch({ type: "close", id }), []);
  const closeApp = useCallback(
    (predicate: (w: WindowState) => boolean) => windows.filter(predicate).forEach((w) => dispatch({ type: "close", id: w.id })),
    [windows],
  );
  const focus = useCallback((id: string) => dispatch({ type: "focus", id }), []);
  const minimize = useCallback((id: string) => dispatch({ type: "minimize", id }), []);
  const minimizeAll = useCallback(() => dispatch({ type: "minimizeAll" }), []);
  const restore = useCallback((id: string, origin: Point | null = null) => dispatch({ type: "restore", id, origin }), []);
  const tile = useCallback(
    (id: string, kind: Tile) => {
      const win = windows.find((w) => w.id === id);
      if (win) dispatch({ type: "tile", id, tile: kind, bounds: tileBounds(kind, win.saved ?? win) });
    },
    [windows],
  );
  const untile = useCallback((id: string) => dispatch({ type: "untile", id }), []);
  const toggleMaximize = useCallback(
    (id: string) => {
      const win = windows.find((w) => w.id === id);
      if (win?.tile === "fill") untile(id);
      else tile(id, "fill");
    },
    [windows, tile, untile],
  );
  const setBounds = useCallback((id: string, bounds: Bounds) => dispatch({ type: "bounds", id, bounds }), []);
  const setSpotlight = useCallback((value: boolean) => dispatch({ type: "spotlight", open: value }), []);
  const setExpose = useCallback((value: boolean) => dispatch({ type: "expose", open: value }), []);
  const setQuickLook = useCallback((item: QuickLookItem | null) => dispatch({ type: "quickLook", item }), []);
  const notify = useCallback((notice: Omit<Notice, "id">) => {
    noticeSeed += 1;
    dispatch({ type: "notify", notice: { ...notice, id: noticeSeed } });
  }, []);
  const dismiss = useCallback((id: number) => dispatch({ type: "dismiss", id }), []);

  const activeId = useMemo(() => {
    const visible = windows.filter((w) => !w.minimized);
    if (!visible.length) return null;
    return visible.reduce((top, w) => (w.z > top.z ? w : top)).id;
  }, [windows]);

  const value = useMemo<OsContextValue>(
    () => ({
      ...state,
      open,
      close,
      closeApp,
      focus,
      minimize,
      minimizeAll,
      restore,
      tile,
      untile,
      toggleMaximize,
      setBounds,
      setSpotlight,
      setExpose,
      setQuickLook,
      notify,
      dismiss,
      activeId,
    }),
    [
      state,
      open,
      close,
      closeApp,
      focus,
      minimize,
      minimizeAll,
      restore,
      tile,
      untile,
      toggleMaximize,
      setBounds,
      setSpotlight,
      setExpose,
      setQuickLook,
      notify,
      dismiss,
      activeId,
    ],
  );

  return <OsContext.Provider value={value}>{children}</OsContext.Provider>;
}

export function useOs() {
  const ctx = useContext(OsContext);
  if (!ctx) throw new Error("useOs must be used inside <OsProvider>");
  return ctx;
}

export function centerOf(element: Element | null | undefined): Point | null {
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}
