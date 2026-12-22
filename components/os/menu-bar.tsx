"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useSite } from "@/components/providers";
import { profile } from "@/lib/content";
import { folderIds, windowApp } from "@/lib/os";
import { ControlCenter } from "./control-center";
import { MenuList, useDismiss, type MenuEntry } from "./menu";
import { useOs } from "./os-provider";
import { useActions } from "./use-actions";
import { AvailabilityWidget, ClockCalendarWidget } from "./widgets";
import { windowTitle } from "./window-title";

type Panel = "control" | "notifications" | null;

const formatters = {
  fr: new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Indian/Antananarivo",
  }),
  en: new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Indian/Antananarivo",
  }),
};

function subscribeClock(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}

function Clock() {
  const { locale } = useSite();
  const time = useSyncExternalStore(
    subscribeClock,
    () => formatters[locale].format(new Date()),
    () => "",
  );
  return <span className="tabular-nums">{time}</span>;
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden className="size-3.5">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" strokeLinecap="round" />
    </svg>
  );
}

function ControlIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="6" rx="3" />
      <circle cx="17.5" cy="8" r="1.6" fill="currentColor" />
      <rect x="3" y="13" width="18" height="6" rx="3" />
      <circle cx="6.5" cy="16" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function MenuBar({ onRestart }: { onRestart: () => void }) {
  const { locale, toggleLocale } = useSite();
  const os = useOs();
  const actions = useActions();
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const bar = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const { copy } = actions;

  useDismiss(openMenu !== null, () => setOpenMenu(null), bar);
  useDismiss(panel !== null, () => setPanel(null), status);

  const active = os.windows.find((w) => w.id === os.activeId);
  const activeName = active ? copy.apps[windowApp(active.target)] : copy.apps.files;
  const activeId = os.activeId;

  const menus: { label: string; bold?: boolean; logo?: boolean; entries: MenuEntry[] }[] = [
    {
      label: profile.fullName,
      logo: true,
      entries: [
        { label: copy.menu.about, onSelect: () => actions.openApp("about") },
        "separator",
        { label: copy.menu.settings, onSelect: () => actions.openApp("settings") },
        { label: copy.menu.downloadCv, onSelect: actions.downloadCv },
        "separator",
        { label: copy.menu.restart, onSelect: onRestart },
      ],
    },
    {
      label: activeName,
      bold: true,
      entries: [
        { label: copy.menu.about, onSelect: () => actions.openApp("about") },
        { label: copy.menu.settings, shortcut: "⌘,", onSelect: () => actions.openApp("settings") },
        "separator",
        {
          label: copy.mac.quit,
          disabled: !active,
          onSelect: () => active && os.closeApp((w) => windowApp(w.target) === windowApp(active.target)),
        },
      ],
    },
    {
      label: copy.menu.file,
      entries: [
        { label: copy.menu.newWindow, onSelect: () => os.open({ kind: "app", app: "files" }) },
        { label: copy.menu.closeWindow, disabled: !activeId, onSelect: () => activeId && os.close(activeId) },
      ],
    },
    {
      label: copy.menu.go,
      entries: [
        { label: copy.mac.home, onSelect: () => os.open({ kind: "app", app: "files" }) },
        ...folderIds.map((folder) => ({ label: copy.folders[folder], onSelect: () => actions.openFolder(folder) })),
        "separator" as const,
        { label: copy.apps.terminal, onSelect: () => actions.openApp("terminal") },
        { label: copy.apps.mail, onSelect: () => actions.openApp("mail") },
        { label: copy.apps.trash, onSelect: () => actions.openApp("trash") },
      ],
    },
    {
      label: copy.menu.window,
      entries: [
        { label: copy.window.minimize, disabled: !activeId, onSelect: () => activeId && os.minimize(activeId) },
        { label: copy.mac.tile.fill, disabled: !activeId, onSelect: () => activeId && os.tile(activeId, "fill") },
        { label: copy.mac.tile.center, disabled: !activeId, onSelect: () => activeId && os.tile(activeId, "center") },
        { label: copy.mac.tile.left, disabled: !activeId, onSelect: () => activeId && os.tile(activeId, "left") },
        { label: copy.mac.tile.right, disabled: !activeId, onSelect: () => activeId && os.tile(activeId, "right") },
        "separator",
        { label: copy.mac.missionControl, shortcut: "⌃↑", disabled: !os.windows.length, onSelect: () => os.setExpose(true) },
        { label: copy.menu.minimizeAll, disabled: !os.windows.length, onSelect: os.minimizeAll },
        "separator",
        ...(os.windows.length
          ? os.windows.map((w) => ({
              label: windowTitle(w.target, locale),
              checked: w.id === activeId,
              onSelect: () => (w.minimized ? os.restore(w.id) : os.focus(w.id)),
            }))
          : [{ label: copy.menu.noWindows, disabled: true, onSelect: () => {} }]),
      ],
    },
    {
      label: copy.menu.help,
      entries: [
        { label: copy.menu.spotlightHint, shortcut: "⌘K", onSelect: () => os.setSpotlight(true) },
        { label: copy.mac.missionControl, shortcut: "⌃↑", onSelect: () => os.setExpose(true) },
        { label: copy.menu.terminalHelp, onSelect: () => actions.openApp("terminal") },
      ],
    },
  ];

  const statusButton = "grid h-[22px] place-items-center rounded-md px-2 transition-colors hover:bg-white/20";

  return (
    <header className="menubar-text fixed inset-x-0 top-0 z-[66] flex h-7 items-center justify-between bg-gradient-to-b from-black/25 to-black/0 px-2 text-[13px]">
      <nav ref={bar} className="flex items-center" aria-label="Menu">
        {menus.map((menu, i) => (
          <div key={menu.label} className={`relative ${i > 0 ? "max-sm:hidden" : ""}`}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === i}
              aria-label={menu.logo ? menu.label : undefined}
              onClick={() => setOpenMenu(openMenu === i ? null : i)}
              onPointerEnter={() => openMenu !== null && setOpenMenu(i)}
              className={`h-[22px] rounded-md px-2.5 transition-colors ${openMenu === i ? "bg-white/25" : "hover:bg-white/10"} ${menu.bold ? "font-bold" : "font-medium"}`}
            >
              {menu.logo ? <span className="text-[15px] font-black tracking-tight">R.</span> : menu.label}
            </button>
            {openMenu === i ? (
              <MenuList
                label={menu.label}
                entries={menu.entries}
                onClose={() => setOpenMenu(null)}
                className="absolute top-[26px] left-0 [text-shadow:none]"
              />
            ) : null}
          </div>
        ))}
      </nav>

      <div ref={status} className="flex items-center gap-0.5 font-medium">
        <button
          type="button"
          onClick={toggleLocale}
          className={statusButton}
          aria-label={locale === "fr" ? "Switch to English" : "Passer en français"}
        >
          <span className="text-[11px] font-bold">{locale.toUpperCase()}</span>
        </button>
        <button type="button" onClick={() => os.setSpotlight(true)} className={statusButton} aria-label={copy.spotlight.label}>
          <SearchIcon />
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === "control" ? null : "control")}
          aria-expanded={panel === "control"}
          className={`${statusButton} ${panel === "control" ? "bg-white/25" : ""}`}
          aria-label={copy.mac.controlCenter}
        >
          <ControlIcon />
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === "notifications" ? null : "notifications")}
          aria-expanded={panel === "notifications"}
          className={`${statusButton} ${panel === "notifications" ? "bg-white/25" : ""}`}
        >
          <Clock />
        </button>

        {panel === "control" ? (
          <div className="[text-shadow:none]">
            <ControlCenter />
          </div>
        ) : null}
        {panel === "notifications" ? (
          <aside
            aria-label={copy.mac.today}
            className="fixed top-8 right-2 bottom-24 z-[300] w-[332px] max-w-[calc(100vw-16px)] overflow-y-auto [text-shadow:none] [animation:notice-in_380ms_var(--ease-out-expo)]"
          >
            <div className="grid grid-cols-[minmax(0,1fr)] gap-3 p-1">
              <ClockCalendarWidget />
              <AvailabilityWidget />
            </div>
          </aside>
        ) : null}
      </div>
    </header>
  );
}
