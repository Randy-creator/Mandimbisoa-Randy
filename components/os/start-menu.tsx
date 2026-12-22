"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSite } from "@/components/providers";
import { profile } from "@/lib/content";
import { folderIds, type AppId, type WindowTarget } from "@/lib/os";
import { osCopy } from "@/lib/os-copy";
import { RESTART_EVENT } from "./boot-screen";
import { AppIcon, FolderIcon } from "./icons";
import { useDismiss } from "./menu";
import { useOs } from "./os-provider";

const PINNED: AppId[] = ["files", "notes", "mail", "terminal", "preview", "settings", "about", "trash"];

type Result = { id: string; label: string; hint: string; icon: ReactNode; target: WindowTarget };

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const startButton = {
  get current() {
    return document.querySelector<HTMLElement>("[data-start]");
  },
};

export function StartMenu({ onClose }: { onClose: () => void }) {
  const { t, locale } = useSite();
  const os = useOs();
  const copy = osCopy[locale];
  const [query, setQuery] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  useDismiss(true, onClose, panel, startButton);

  function launch(target: WindowTarget) {
    onClose();
    os.open(target);
  }

  const everything: Result[] = [
    ...PINNED.map((app) => ({
      id: app,
      label: copy.apps[app],
      hint: copy.spotlight.kinds.app,
      icon: <AppIcon app={app} className="size-full" />,
      target: { kind: "app", app } as WindowTarget,
    })),
    ...folderIds.map((folder) => ({
      id: folder,
      label: copy.folders[folder],
      hint: copy.spotlight.kinds.folder,
      icon: <FolderIcon glyph={folder} className="size-full" />,
      target: { kind: "app", app: "files", folder } as WindowTarget,
    })),
    ...t.projects.items.map((project, index) => ({
      id: `project-${index}`,
      label: project.title,
      hint: copy.spotlight.kinds.project,
      icon: <FolderIcon glyph="projects" className="size-full" />,
      target: { kind: "project", index } as WindowTarget,
    })),
  ];
  const results = query.trim()
    ? everything.filter((item) => normalize(`${item.label} ${item.hint}`).includes(normalize(query.trim())))
    : [];

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") onClose();
    if (event.key === "Enter" && results[0]) launch(results[0].target);
  }

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-label={copy.mac.start}
      className="glass window-shadow fixed bottom-[92px] left-1/2 z-[300] flex max-h-[calc(100dvh-140px)] w-[min(600px,calc(100vw-16px))] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] bg-[color-mix(in_oklab,var(--content)_90%,transparent)] text-fg [animation:start-in_480ms_var(--ease-spring)]"
    >
      <div className="p-6 pb-3">
        <label className="capsule flex h-10 items-center gap-2.5 px-4">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="size-4 shrink-0 text-muted">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" strokeLinecap="round" />
          </svg>
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={copy.mac.searchApps}
            aria-label={copy.mac.searchApps}
            className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted"
          />
        </label>
      </div>

      <div className="scroll-area flex-1 px-6 pb-4">
        {query.trim() ? (
          <ul key="results" className="animate-pop space-y-0.5">
            {results.length ? (
              results.map((result) => (
                <li key={result.id}>
                  <button
                    type="button"
                    onClick={() => launch(result.target)}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors duration-200 hover:bg-hover"
                  >
                    <span className="size-8 shrink-0">{result.icon}</span>
                    <span className="min-w-0 flex-1 truncate font-medium">{result.label}</span>
                    <span className="text-[12px] text-muted">{result.hint}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="py-6 text-center text-muted">{copy.spotlight.empty}</li>
            )}
          </ul>
        ) : (
          <div key="home" className="animate-pop">
            <h2 className="mb-2 px-1 text-[13px] font-semibold">{copy.mac.pinned}</h2>
            <ul className="grid grid-cols-4 gap-1 sm:grid-cols-8">
              {PINNED.map((app, i) => (
                <li key={app} style={{ animationDelay: `${i * 22}ms` }} className="[animation:start-item_420ms_var(--ease-spring)_both]">
                  <button
                    type="button"
                    onClick={() => launch({ kind: "app", app })}
                    className="group flex w-full flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 transition-colors duration-200 hover:bg-hover"
                  >
                    <span className="size-10 transition-transform duration-300 ease-(--ease-spring) group-hover:-translate-y-0.5 group-active:scale-90">
                      <AppIcon app={app} className="size-full" />
                    </span>
                    <span className="w-full truncate text-center text-[11.5px]">{copy.apps[app]}</span>
                  </button>
                </li>
              ))}
            </ul>

            <h2 className="mt-5 mb-2 px-1 text-[13px] font-semibold">{copy.mac.recommended}</h2>
            <ul className="grid gap-1 sm:grid-cols-2">
              {t.projects.items.slice(0, 6).map((project, index) => {
                const image = project.screenshots?.[0] ?? project.image;
                return (
                  <li key={project.title}>
                    <button
                      type="button"
                      onClick={() => launch({ kind: "project", index })}
                      className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors duration-200 hover:bg-hover"
                    >
                      <span className="relative h-9 w-12 shrink-0 overflow-hidden rounded-md bg-field">
                        {image ? <Image src={image.src} alt="" fill sizes="48px" className="object-cover object-top" /> : null}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium">{project.title}</span>
                        <span className="block truncate text-[11.5px] text-muted">{project.context}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <footer className="flex items-center justify-between border-t border-line bg-fg/[0.03] px-6 py-3">
        <button
          type="button"
          onClick={() => launch({ kind: "app", app: "about" })}
          className="flex items-center gap-3 rounded-xl p-1.5 pr-3 transition-colors hover:bg-hover"
        >
          <span className="relative size-8 overflow-hidden rounded-full">
            <Image src={profile.portrait} alt="" fill sizes="32px" className="object-cover" />
          </span>
          <span className="text-[13px] font-medium">
            {profile.firstName} {profile.lastName}
          </span>
        </button>
        <button
          type="button"
          aria-label={copy.mac.power}
          title={copy.mac.power}
          onClick={() => {
            onClose();
            window.dispatchEvent(new Event(RESTART_EVENT));
          }}
          className="grid size-9 place-items-center rounded-full transition-colors hover:bg-hover"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="size-4">
            <path d="M12 3v8" />
            <path d="M6.3 6.8a8 8 0 1 0 11.4 0" />
          </svg>
        </button>
      </footer>
    </div>,
    document.body,
  );
}
