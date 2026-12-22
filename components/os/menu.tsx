"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

export type MenuEntry = { label: string; onSelect: () => void; shortcut?: string; checked?: boolean; disabled?: boolean } | "separator";

type MenuListProps = {
  entries: MenuEntry[];
  onClose: () => void;
  className?: string;
  label: string;
};

export function MenuList({ entries, onClose, className = "", label }: MenuListProps) {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    list.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = Array.from(list.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "ArrowDown" ? index + 1 : index - 1;
    items[(next + items.length) % items.length]?.focus();
  }

  return (
    <div
      ref={list}
      role="menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`glass animate-pop z-[60] min-w-56 rounded-xl border border-line bg-popover p-1.5 text-[13px] text-fg shadow-xl ${className}`}
    >
      {entries.map((entry, i) =>
        entry === "separator" ? (
          <div key={`sep-${i}`} role="separator" className="mx-2 my-1 h-px bg-line-strong" />
        ) : (
          <button
            key={entry.label}
            type="button"
            role={entry.checked === undefined ? "menuitem" : "menuitemcheckbox"}
            aria-checked={entry.checked}
            disabled={entry.disabled}
            onClick={() => {
              onClose();
              entry.onSelect();
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-1 text-left outline-none hover:bg-accent hover:text-white focus-visible:bg-accent focus-visible:text-white focus-visible:outline-none disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-current"
          >
            <span className="w-3 text-xs">{entry.checked ? "✓" : ""}</span>
            <span className="flex-1">{entry.label}</span>
            {entry.shortcut ? <span className="opacity-60">{entry.shortcut}</span> : null}
          </button>
        ),
      )}
    </div>
  );
}

export function useDismiss(active: boolean, onDismiss: () => void, ...refs: Array<{ current: HTMLElement | null }>) {
  useEffect(() => {
    if (!active) return;
    const onPointer = (event: PointerEvent) => {
      if (refs.some((ref) => ref.current?.contains(event.target as Node))) return;
      onDismiss();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  });
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded border border-line-strong px-1 font-sans text-[11px] opacity-70">{children}</kbd>;
}
