"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useSite } from "@/components/providers";
import { folderItems } from "@/lib/file-system";
import { dockApps, folderIds, type WindowTarget } from "@/lib/os";
import { AppIcon, DocIcon, FolderIcon } from "./icons";
import { useOs } from "./os-provider";
import { useTheme } from "./preferences";
import { useActions } from "./use-actions";

type Result = {
  id: string;
  label: string;
  hint: string;
  icon: ReactNode;
  run: () => void;
};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function Spotlight() {
  const os = useOs();
  const { locale, toggleLocale } = useSite();
  const actions = useActions();
  const [, toggleTheme] = useTheme();
  const { copy } = actions;
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        os.setSpotlight(!os.spotlight);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [os]);

  const all = useMemo<Result[]>(() => {
    const open = (target: WindowTarget) => () => os.open(target);
    const kinds = copy.spotlight.kinds;
    return [
      ...dockApps.map((app) => ({
        id: `app-${app}`,
        label: copy.apps[app],
        hint: kinds.app,
        icon: <AppIcon app={app} className="size-full" />,
        run: open({ kind: "app", app }),
      })),
      {
        id: "app-about",
        label: copy.apps.about,
        hint: kinds.app,
        icon: <AppIcon app="about" className="size-full" />,
        run: open({ kind: "app", app: "about" }),
      },
      ...folderIds.map((folder) => ({
        id: `folder-${folder}`,
        label: copy.folders[folder],
        hint: kinds.folder,
        icon: <FolderIcon className="size-full" />,
        run: open({ kind: "app", app: "files", folder }),
      })),
      ...folderIds.flatMap((folder) =>
        folderItems(folder, locale).map((item) => ({
          id: item.id,
          label: item.name,
          hint: `${item.kind === "project" ? kinds.project : kinds.doc} — ${copy.folders[folder]}`,
          icon: <DocIcon className="size-full" />,
          run: open(item.target),
        })),
      ),
      {
        id: "action-cv",
        label: copy.menu.downloadCv,
        hint: kinds.action,
        icon: <DocIcon label="PDF" className="size-full" />,
        run: actions.downloadCv,
      },
      {
        id: "action-theme",
        label: copy.desktop.toggleTheme,
        hint: kinds.action,
        icon: <AppIcon app="settings" className="size-full" />,
        run: toggleTheme,
      },
      {
        id: "action-lang",
        label: locale === "fr" ? "Switch to English" : "Passer en français",
        hint: kinds.action,
        icon: <AppIcon app="settings" className="size-full" />,
        run: toggleLocale,
      },
    ];
  }, [actions, copy, locale, os, toggleLocale, toggleTheme]);

  const results = query.trim()
    ? all.filter((item) => normalize(`${item.label} ${item.hint}`).includes(normalize(query.trim()))).slice(0, 8)
    : [];

  if (!os.spotlight) return null;

  function close() {
    os.setSpotlight(false);
    setQuery("");
    setCursor(0);
  }

  function choose(result: Result | undefined) {
    if (!result) return;
    close();
    result.run();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") close();
    if (event.key === "Enter") choose(results[cursor]);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!results.length) return;
      setCursor((cursor + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
    }
  }

  return (
    <div className="fixed inset-0 z-[70]" onPointerDown={(event) => event.target === event.currentTarget && close()}>
      <div
        role="dialog"
        aria-label={copy.spotlight.label}
        className="glass animate-pop mx-auto mt-[18vh] w-[min(640px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-line bg-popover shadow-2xl"
        style={{ transformOrigin: "top center" }}
      >
        <label className="flex items-center gap-3 px-4">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="size-5 shrink-0 text-muted">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" strokeLinecap="round" />
          </svg>
          <input
            ref={field}
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setCursor(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={copy.spotlight.placeholder}
            aria-label={copy.spotlight.placeholder}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="spotlight-results"
            className="h-14 flex-1 bg-transparent text-[20px] font-light outline-none placeholder:text-muted"
          />
        </label>
        {query.trim() ? (
          <ul id="spotlight-results" role="listbox" className="border-t border-line p-1.5">
            {results.length ? (
              results.map((result, i) => (
                <li key={result.id} role="option" aria-selected={i === cursor}>
                  <button
                    type="button"
                    onPointerEnter={() => setCursor(i)}
                    onClick={() => choose(result)}
                    className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-1.5 text-left ${i === cursor ? "bg-accent text-white" : ""}`}
                  >
                    <span className="size-7 shrink-0">{result.icon}</span>
                    <span className="min-w-0 flex-1 truncate text-[14px]">{result.label}</span>
                    <span className={`truncate text-[12px] ${i === cursor ? "text-white/75" : "text-muted"}`}>{result.hint}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="px-3 py-3 text-muted">{copy.spotlight.empty}</li>
            )}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
