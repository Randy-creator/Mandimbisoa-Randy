"use client";

import { useRef, useState, type DragEvent, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useSite } from "@/components/providers";
import { folderIds, wallpapers } from "@/lib/os";
import { osCopy } from "@/lib/os-copy";
import { desktopItemIds, desktopTarget, useDesktop, type DesktopItemId } from "./desktop-store";
import { activeDrag, beginDrag, endDrag, useSpringLoad } from "./drag";
import { AppIcon, DocIcon, FolderIcon } from "./icons";
import { MenuList, useDismiss, type MenuEntry } from "./menu";
import { centerOf, MENU_BAR_HEIGHT, useOs, type Point } from "./os-provider";
import { isCoarsePointer, useViewport } from "./pointer";
import { usePreferences, useTheme } from "./preferences";
import { useActions } from "./use-actions";

const CELL_W = 96;
const CELL_H = 104;
const MARGIN = 12;
const SNAP = 8;

type Rect = { x: number; y: number; width: number; height: number };
type Menu = { x: number; y: number; id: DesktopItemId | null };

export function desktopLabel(id: DesktopItemId, locale: "fr" | "en") {
  const copy = osCopy[locale];
  if (id === "cv") return copy.desktop.cv;
  if (id === "readme") return copy.desktop.readme;
  if (id === "contact") return copy.desktop.contact;
  return copy.folders[id];
}

export function DesktopItemIcon({ id, className = "size-full" }: { id: DesktopItemId; className?: string }): ReactNode {
  if (id === "cv") return <DocIcon label="PDF" className={className} />;
  if (id === "readme") return <DocIcon className={className} />;
  if (id === "contact") return <AppIcon app="mail" className={`${className} p-1`} />;
  return <FolderIcon glyph={id} className={className} />;
}

function defaultPosition(index: number): Point {
  const rows = Math.max(1, Math.floor((innerHeight - MENU_BAR_HEIGHT - 110) / CELL_H));
  const col = Math.floor(index / rows);
  const row = index % rows;
  return { x: innerWidth - MARGIN - CELL_W * (col + 1), y: MARGIN + row * CELL_H };
}

function clamp(point: Point): Point {
  const snap = (value: number) => Math.round(value / SNAP) * SNAP;
  return {
    x: Math.min(Math.max(snap(point.x), 4), innerWidth - CELL_W - 4),
    y: Math.min(Math.max(snap(point.y), 4), innerHeight - MENU_BAR_HEIGHT - CELL_H - 90),
  };
}

function DesktopIcon({
  id,
  position,
  selected,
  label,
  onSelect,
  onOpen,
  onMenu,
  onDragStart,
  onKeyDown,
}: {
  id: DesktopItemId;
  position: Point;
  selected: boolean;
  label: string;
  onSelect: (event: MouseEvent<HTMLButtonElement>) => void;
  onOpen: (element: HTMLElement) => void;
  onMenu: (event: MouseEvent) => void;
  onDragStart: (event: DragEvent<HTMLButtonElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const isFolder = (folderIds as string[]).includes(id);
  const [hovered, setHovered] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const spring = useSpringLoad(() => {
    setHovered(false);
    if (button.current) onOpen(button.current);
  });

  return (
    <li
      className="absolute transition-[left,top] duration-300 ease-[var(--ease-spring)] max-md:!static"
      style={{ left: position.x, top: position.y }}
    >
      <button
        ref={button}
        type="button"
        data-icon={id}
        draggable
        onDragStart={onDragStart}
        onDragEnd={endDrag}
        onDragEnter={
          isFolder
            ? () => {
                if (!activeDrag()?.desktopIds?.includes(id)) {
                  setHovered(true);
                  spring.onDragEnter();
                }
              }
            : undefined
        }
        onDragLeave={
          isFolder
            ? () => {
                setHovered(false);
                spring.onDragLeave();
              }
            : undefined
        }
        onClick={(event) => (isCoarsePointer() ? onOpen(event.currentTarget) : onSelect(event))}
        onDoubleClick={(event) => onOpen(event.currentTarget)}
        onContextMenu={onMenu}
        onKeyDown={onKeyDown}
        className="flex w-[88px] flex-col items-center gap-1 rounded-lg p-1 outline-none"
      >
        <span
          className={`grid size-[60px] place-items-center rounded-xl p-1 transition-[background,transform] duration-200 ${
            selected || hovered ? "bg-black/25 ring-1 ring-white/35" : ""
          } ${hovered ? "scale-110" : ""}`}
        >
          <DesktopItemIcon id={id} />
        </span>
        <span
          className={`line-clamp-2 rounded-md px-1.5 py-px text-center text-[12px] leading-tight font-medium text-white ${
            selected ? "bg-accent" : "[text-shadow:0_1px_3px_rgb(0_0_0/0.85)]"
          }`}
        >
          {label}
        </span>
      </button>
    </li>
  );
}

export function DesktopIcons() {
  const os = useOs();
  const { locale } = useSite();
  const actions = useActions();
  const desktop = useDesktop();
  const [, toggleTheme] = useTheme();
  const [preferences, updatePreferences] = usePreferences();
  const [selected, setSelected] = useState<DesktopItemId[]>([]);
  const [lasso, setLasso] = useState<Rect | null>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const { copy } = actions;
  const ready = useViewport();

  useDismiss(menu !== null, () => setMenu(null), menuRef);

  const visible = desktopItemIds.filter((id) => !desktop.trashed.includes(id));
  const positionOf = (id: DesktopItemId) => desktop.positions[id] ?? defaultPosition(visible.indexOf(id));

  function open(id: DesktopItemId, element?: HTMLElement | null) {
    os.open(desktopTarget(id), centerOf(element ?? document.querySelector(`[data-icon="${id}"]`)));
  }

  function select(id: DesktopItemId, event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
      return;
    }
    setSelected([id]);
  }

  function trash(ids: DesktopItemId[]) {
    desktop.trash(ids);
    setSelected([]);
  }

  function onIconKey(id: DesktopItemId, event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Enter") open(id, event.currentTarget);
    if (event.key === " ") {
      event.preventDefault();
      os.setQuickLook(os.quickLook ? null : { name: desktopLabel(id, locale), target: desktopTarget(id) });
    }
    if ((event.key === "Backspace" || event.key === "Delete") && (event.metaKey || event.ctrlKey)) trash(selected.length ? selected : [id]);
  }

  function onIconDragStart(id: DesktopItemId, event: DragEvent<HTMLButtonElement>) {
    const group = selected.includes(id) ? selected : [id];
    if (!selected.includes(id)) setSelected([id]);
    const position = positionOf(id);
    const bounds = area.current?.getBoundingClientRect();
    beginDrag(event, {
      name: desktopLabel(id, locale),
      target: desktopTarget(id),
      desktopIds: group,
      grab: { x: event.clientX - (bounds?.left ?? 0) - position.x, y: event.clientY - (bounds?.top ?? 0) - position.y },
    });
    event.dataTransfer.effectAllowed = "move";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    const payload = activeDrag();
    if (!payload?.desktopIds || !payload.grab || window.matchMedia("(max-width: 767px)").matches) return;
    event.preventDefault();
    const bounds = event.currentTarget.getBoundingClientRect();
    const lead = payload.desktopIds[0];
    const from = positionOf(lead);
    const to = clamp({ x: event.clientX - bounds.left - payload.grab.x, y: event.clientY - bounds.top - payload.grab.y });
    const delta = { x: to.x - from.x, y: to.y - from.y };
    desktop.move(
      Object.fromEntries(payload.desktopIds.map((id) => [id, clamp({ x: positionOf(id).x + delta.x, y: positionOf(id).y + delta.y })])),
    );
    endDrag();
  }

  function startLasso(event: PointerEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.button !== 0) return;
    setSelected([]);
    setMenu(null);
    const start = { x: event.clientX, y: event.clientY };

    const move = (e: globalThis.PointerEvent) => {
      const rect = {
        x: Math.min(start.x, e.clientX),
        y: Math.max(Math.min(start.y, e.clientY), MENU_BAR_HEIGHT),
        width: Math.abs(e.clientX - start.x),
        height: Math.abs(e.clientY - start.y),
      };
      setLasso(rect);
      const hits = Array.from(area.current?.querySelectorAll<HTMLElement>("[data-icon]") ?? []).filter((node) => {
        const box = node.getBoundingClientRect();
        return box.right > rect.x && box.left < rect.x + rect.width && box.bottom > rect.y && box.top < rect.y + rect.height;
      });
      setSelected(hits.map((node) => node.dataset.icon as DesktopItemId));
    };
    const up = () => {
      setLasso(null);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function openMenu(event: MouseEvent, id: DesktopItemId | null) {
    event.preventDefault();
    event.stopPropagation();
    if (id && !selected.includes(id)) setSelected([id]);
    setMenu({ x: Math.min(event.clientX, innerWidth - 240), y: Math.min(event.clientY, innerHeight - 260), id });
  }

  function nextWallpaper() {
    const index = wallpapers.findIndex((item) => item.id === preferences.wallpaper);
    updatePreferences({ wallpaper: wallpapers[(index + 1) % wallpapers.length].id });
  }

  const menuEntries: MenuEntry[] = menu?.id
    ? [
        { label: copy.mac.open, onSelect: () => open(menu.id!) },
        {
          label: copy.mac.quickLook,
          shortcut: "␣",
          onSelect: () => os.setQuickLook({ name: desktopLabel(menu.id!, locale), target: desktopTarget(menu.id!) }),
        },
        "separator",
        { label: copy.mac.moveToTrash, shortcut: "⌘⌫", onSelect: () => trash(selected.length ? selected : [menu.id!]) },
      ]
    : [
        { label: copy.desktop.openTerminal, onSelect: () => actions.openApp("terminal") },
        { label: copy.menu.newWindow, onSelect: () => os.open({ kind: "app", app: "files" }) },
        "separator",
        { label: copy.mac.cleanUp, onSelect: desktop.cleanUp },
        { label: copy.desktop.changeWallpaper, onSelect: nextWallpaper },
        { label: copy.desktop.toggleTheme, onSelect: toggleTheme },
        "separator",
        { label: copy.menu.downloadCv, onSelect: actions.downloadCv },
        { label: copy.menu.about, onSelect: () => actions.openApp("about") },
      ];

  return (
    <div
      ref={area}
      className="fixed inset-0 top-7"
      onPointerDown={startLasso}
      onContextMenu={(event) => event.target === event.currentTarget && openMenu(event, null)}
      onDragOver={(event) => activeDrag()?.desktopIds && event.preventDefault()}
      onDrop={onDrop}
    >
      <ul className="max-md:grid max-md:grid-cols-4 max-md:content-start max-md:gap-y-2 max-md:p-3">
        {(ready ? visible : []).map((id) => (
          <DesktopIcon
            key={id}
            id={id}
            label={desktopLabel(id, locale)}
            position={positionOf(id)}
            selected={selected.includes(id)}
            onSelect={(event) => select(id, event)}
            onOpen={(element) => open(id, element)}
            onMenu={(event) => openMenu(event, id)}
            onDragStart={(event) => onIconDragStart(id, event)}
            onKeyDown={(event) => onIconKey(id, event)}
          />
        ))}
      </ul>

      {lasso ? (
        <div
          aria-hidden
          className="fixed rounded-[3px] border border-white/70 bg-white/15"
          style={{ left: lasso.x, top: lasso.y, width: lasso.width, height: lasso.height }}
        />
      ) : null}

      {menu ? (
        <div ref={menuRef} className="fixed z-[300]" style={{ left: menu.x, top: menu.y }}>
          <MenuList label="Desktop" onClose={() => setMenu(null)} entries={menuEntries} />
        </div>
      ) : null}
    </div>
  );
}
