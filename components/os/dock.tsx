"use client";

import { useEffect, useRef, useState, type DragEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSite } from "@/components/providers";
import { dockApps, windowApp, type AppId } from "@/lib/os";
import { useDesktop } from "./desktop-store";
import { activeDrag, endDrag, useSpringLoad } from "./drag";
import { AppIcon, FolderIcon, StartIcon, TrashIcon } from "./icons";
import { MenuList, useDismiss, type MenuEntry } from "./menu";
import { centerOf, useOs, type WindowState } from "./os-provider";
import { StartMenu } from "./start-menu";
import { useActions } from "./use-actions";
import { windowTitle } from "./window-title";

const BASE = 52;
const GAP = 5;
const PADDING = 7;
const DIVIDER = 13;
const MAX_SCALE = 1.7;
const RANGE = 150;
const BOUNCE_MS = 1100;

type DockEntry =
  | { kind: "start"; key: string }
  | { kind: "app"; key: string; app: AppId }
  | { kind: "folder"; key: string }
  | { kind: "window"; key: string; win: WindowState }
  | { kind: "trash"; key: string }
  | { kind: "divider"; key: string };

type DockMenu = { left: number; bottom: number; entries: MenuEntry[]; label: string };

function offsets(entries: DockEntry[]) {
  let x = PADDING;
  return entries.map((entry) => {
    const width = entry.kind === "divider" ? DIVIDER : BASE;
    const center = x + width / 2;
    x += width + GAP;
    return { center, total: x - GAP + PADDING };
  });
}

type DockItemProps = {
  label: string;
  size: number;
  running?: boolean;
  focused?: boolean;
  bouncing?: boolean;
  className?: string;
  dataAttr?: Record<string, string>;
  onClick: (element: HTMLButtonElement) => void;
  onMenu?: (element: HTMLButtonElement) => void;
  onDropItem?: () => void;
  onSpring?: () => void;
  children: ReactNode;
};

function DockItem({
  label,
  size,
  running,
  focused,
  bouncing,
  className = "",
  dataAttr,
  onClick,
  onMenu,
  onDropItem,
  onSpring,
  children,
}: DockItemProps) {
  const [over, setOver] = useState(false);
  const spring = useSpringLoad(() => onSpring?.());
  const accepts = Boolean(onDropItem || onSpring);

  const dropHandlers = accepts
    ? {
        onDragOver: (event: DragEvent) => {
          if (!activeDrag()) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        },
        onDragEnter: () => {
          if (!activeDrag()) return;
          setOver(true);
          if (onSpring) spring.onDragEnter();
        },
        onDragLeave: () => {
          setOver(false);
          spring.onDragLeave();
        },
        onDrop: (event: DragEvent) => {
          event.preventDefault();
          setOver(false);
          spring.onDrop();
          onDropItem?.();
          endDrag();
        },
      }
    : {};

  return (
    <li className={`group relative flex flex-col items-center max-sm:!w-11 ${className}`} style={{ width: size }} {...dropHandlers}>
      <span className="dock-tip glass pointer-events-none absolute -top-10 rounded-full border border-line bg-popover px-3 py-1 text-xs whitespace-nowrap text-fg opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
        {label}
      </span>
      <button
        type="button"
        aria-label={label}
        onClick={(event) => onClick(event.currentTarget)}
        onContextMenu={(event: MouseEvent<HTMLButtonElement>) => {
          if (!onMenu) return;
          event.preventDefault();
          onMenu(event.currentTarget);
        }}
        className={`block aspect-square max-sm:!w-11 transition-[transform,filter] duration-300 ease-(--ease-spring) will-change-[width] active:scale-90 active:brightness-75 ${bouncing ? "dock-bounce" : ""} ${over ? "drop-target" : ""}`}
        style={{ width: size }}
        {...dataAttr}
      >
        {children}
      </button>
      <span
        className={`mt-0.5 h-1 rounded-full transition-all duration-300 ease-(--ease-spring) ${
          focused ? "w-4 bg-accent opacity-100" : running ? "w-1 bg-fg/70 opacity-100" : "w-1 opacity-0"
        }`}
      />
    </li>
  );
}

export function Dock() {
  const { locale } = useSite();
  const os = useOs();
  const actions = useActions();
  const desktop = useDesktop();
  const [lens, setLens] = useState({ x: 0, strength: 0 });
  const [startOpen, setStartOpen] = useState(false);
  const target = useRef({ x: 0, strength: 0 });
  const current = useRef({ x: 0, strength: 0 });
  const frame = useRef<number | null>(null);
  const loop = useRef<() => void>(() => {});

  useEffect(() => {
    loop.current = () => {
      const c = current.current;
      const t = target.current;
      c.x += (t.x - c.x) * 0.3;
      c.strength += (t.strength - c.strength) * 0.16;
      const settled = Math.abs(t.x - c.x) < 0.2 && Math.abs(t.strength - c.strength) < 0.002;
      if (settled) Object.assign(c, t);
      setLens({ ...c });
      frame.current = settled ? null : requestAnimationFrame(loop.current);
    };
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  function drive(x: number | null) {
    if (x !== null && target.current.strength === 0) current.current.x = x;
    target.current = { x: x ?? target.current.x, strength: x === null ? 0 : 1 };
    if (!frame.current) frame.current = requestAnimationFrame(loop.current);
  }
  const [bouncing, setBouncing] = useState<AppId | null>(null);
  const [menu, setMenu] = useState<DockMenu | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { copy } = actions;

  useDismiss(menu !== null, () => setMenu(null), menuRef);

  const entries: DockEntry[] = [
    { kind: "start", key: "start" },
    ...dockApps.map((app) => ({ kind: "app" as const, key: app, app })),
    { kind: "divider", key: "divider" },
    { kind: "folder", key: "projects" },
    ...os.windows.filter((w) => w.minimized).map((win) => ({ kind: "window" as const, key: `window-${win.id}`, win })),
    { kind: "trash", key: "trash" },
  ];

  const layout = offsets(entries);
  const restWidth = layout.at(-1)?.total ?? 0;

  function scaleAt(index: number) {
    if (menu || startOpen || lens.strength === 0) return 1;
    const distance = Math.abs(lens.x - layout[index].center);
    const t = Math.min(distance / RANGE, 1);
    return 1 + (MAX_SCALE - 1) * Math.cos((t * Math.PI) / 2) * lens.strength;
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    drive(event.clientX - (window.innerWidth / 2 - restWidth / 2));
  }

  const windowsOf = (app: AppId) => os.windows.filter((w) => windowApp(w.target) === app);

  function launch(app: AppId, element: HTMLElement) {
    const windows = windowsOf(app);
    if (!windows.length) {
      setBouncing(app);
      window.setTimeout(() => setBouncing(null), BOUNCE_MS);
      actions.openApp(app, centerOf(element));
      return;
    }
    const visible = windows.filter((w) => !w.minimized);
    if (visible.length) {
      os.focus(visible.reduce((top, w) => (w.z > top.z ? w : top)).id);
      return;
    }
    os.restore(windows.reduce((top, w) => (w.z > top.z ? w : top)).id, centerOf(element));
  }

  function openMenu(element: HTMLElement, label: string, items: MenuEntry[]) {
    const rect = element.getBoundingClientRect();
    setMenu({ left: Math.min(rect.left, innerWidth - 240), bottom: innerHeight - rect.top + 12, entries: items, label });
  }

  function appMenu(app: AppId, element: HTMLElement) {
    const windows = windowsOf(app);
    openMenu(element, copy.apps[app], [
      ...windows.map((w) => ({
        label: windowTitle(w.target, locale),
        checked: w.id === os.activeId,
        onSelect: () => (w.minimized ? os.restore(w.id) : os.focus(w.id)),
      })),
      ...(windows.length ? ["separator" as const] : []),
      { label: copy.mac.keepInDock, checked: true, onSelect: () => {} },
      windows.length
        ? { label: copy.mac.quit, onSelect: () => os.closeApp((w) => windowApp(w.target) === app) }
        : { label: copy.mac.open, onSelect: () => launch(app, element) },
    ]);
  }

  function dropOnApp(app: AppId) {
    const payload = activeDrag();
    if (!payload) return;
    os.open(app === "mail" ? { kind: "app", app: "mail", subject: copy.mac.aboutProject(payload.name) } : payload.target);
  }

  function dropOnTrash() {
    const ids = activeDrag()?.desktopIds;
    if (ids?.length) desktop.trash(ids);
  }

  const full = desktop.trashed.length > 0;

  return (
    <>
      <nav
        aria-label="Dock"
        className={`fixed bottom-2 left-1/2 z-40 max-w-[calc(100vw-12px)] -translate-x-1/2 ${menu || startOpen ? "[&_.dock-tip]:hidden" : ""}`}
        onPointerMove={onPointerMove}
        onPointerLeave={() => drive(null)}
      >
        <ul className="liquid flex items-end rounded-[28px] bg-glass" style={{ gap: GAP, padding: `${PADDING}px ${PADDING}px 3px` }}>
          {entries.map((entry, i) => {
            const size = BASE * scaleAt(i);

            if (entry.kind === "start") {
              return (
                <DockItem
                  key={entry.key}
                  label={copy.mac.start}
                  size={size}
                  focused={startOpen}
                  dataAttr={{ "data-start": "" }}
                  onClick={() => setStartOpen((open) => !open)}
                >
                  <StartIcon className="size-full" />
                </DockItem>
              );
            }

            if (entry.kind === "divider") {
              return <li key={entry.key} aria-hidden className="mx-1.5 mb-2.5 h-10 w-px self-center bg-fg/25 max-sm:hidden" />;
            }

            if (entry.kind === "app") {
              return (
                <DockItem
                  key={entry.key}
                  label={copy.apps[entry.app]}
                  size={size}
                  running={windowsOf(entry.app).length > 0}
                  focused={windowsOf(entry.app).some((w) => w.id === os.activeId)}
                  bouncing={bouncing === entry.app}
                  onClick={(element) => launch(entry.app, element)}
                  onMenu={(element) => appMenu(entry.app, element)}
                  onDropItem={() => dropOnApp(entry.app)}
                >
                  <AppIcon app={entry.app} className="size-full" />
                </DockItem>
              );
            }

            if (entry.kind === "folder") {
              return (
                <DockItem
                  key={entry.key}
                  label={copy.folders.projects}
                  size={size}
                  className="max-sm:hidden"
                  onClick={(element) => actions.openFolder("projects", centerOf(element))}
                  onSpring={() => actions.openFolder("projects")}
                >
                  <FolderIcon glyph="projects" className="size-full p-0.5" />
                </DockItem>
              );
            }

            if (entry.kind === "trash") {
              return (
                <DockItem
                  key={entry.key}
                  label={copy.apps.trash}
                  size={size}
                  running={windowsOf("trash").length > 0}
                  className="max-sm:hidden"
                  dataAttr={{ "data-dock-end": "" }}
                  onClick={(element) => launch("trash", element)}
                  onMenu={(element) =>
                    openMenu(element, copy.apps.trash, [
                      { label: copy.mac.open, onSelect: () => launch("trash", element) },
                      { label: copy.mac.putBackAll, disabled: !full, onSelect: () => desktop.putBack(desktop.trashed) },
                    ])
                  }
                  onDropItem={dropOnTrash}
                >
                  <TrashIcon full={full} className="size-full" />
                </DockItem>
              );
            }

            return (
              <DockItem
                key={entry.key}
                label={windowTitle(entry.win.target, locale)}
                size={size}
                onClick={(element) => os.restore(entry.win.id, centerOf(element))}
              >
                <span className="relative block size-full rounded-xl bg-content/70 p-1.5 shadow-inner">
                  <AppIcon app={windowApp(entry.win.target)} className="size-full" />
                </span>
              </DockItem>
            );
          })}
        </ul>
      </nav>
      {startOpen ? <StartMenu onClose={() => setStartOpen(false)} /> : null}
      {menu
        ? createPortal(
            <div ref={menuRef} className="fixed z-[300]" style={{ left: menu.left, bottom: menu.bottom }}>
              <MenuList label={menu.label} entries={menu.entries} onClose={() => setMenu(null)} />
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
