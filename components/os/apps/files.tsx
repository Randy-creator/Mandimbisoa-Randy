"use client";

import Image from "next/image";
import { useRef, useState, type DragEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSite } from "@/components/providers";
import { socials, type ProjectImage } from "@/lib/content";
import { folderItems } from "@/lib/file-system";
import { folderIds, type FolderId, type Location, type WindowTarget } from "@/lib/os";
import { osCopy } from "@/lib/os-copy";
import { ChevronLeftIcon, ChevronRightIcon, GithubIcon, LinkedinIcon } from "@/components/ui";
import { beginDrag, endDrag, useSpringLoad } from "../drag";
import { DocIcon, FolderIcon, ListIcon } from "../icons";
import { MenuList, useDismiss } from "../menu";
import { centerOf, useOs, type WindowState } from "../os-provider";
import { isCoarsePointer } from "../pointer";
import { WindowFrame } from "../window-frame";
import { SidebarItem, SidebarSection, ToolbarButton, ToolbarGroup } from "./sidebar";

type View = "icons" | "list" | "gallery";
type EntryKind = "folder" | "pdf" | "project" | "doc" | "skills";

type Entry = {
  id: string;
  name: string;
  kind: EntryKind;
  meta: string;
  thumb?: ProjectImage;
  folder?: FolderId;
  target: WindowTarget;
};

function useEntries(location: Location): Entry[] {
  const { locale } = useSite();
  const copy = osCopy[locale];
  if (location !== "home") return folderItems(location, locale);
  return [
    ...folderIds.map((folder) => ({
      id: `folder-${folder}`,
      name: copy.folders[folder],
      kind: "folder" as const,
      meta: copy.mac.folderItems(folderItems(folder, locale).length),
      folder,
      target: { kind: "app", app: "files", folder } as WindowTarget,
    })),
    {
      id: "cv",
      name: copy.desktop.cv,
      kind: "pdf",
      meta: "PDF",
      target: { kind: "app", app: "preview" },
    },
  ];
}

function EntryIcon({ entry, size }: { entry: Entry; size: "large" | "small" | "huge" }) {
  const boxes = {
    huge: "h-56 w-full max-w-md",
    large: "h-16 w-24",
    small: "h-4 w-6",
  };
  if (entry.thumb) {
    return (
      <span className={`relative block overflow-hidden rounded-md border border-line bg-field shadow-sm ${boxes[size]}`}>
        <Image
          src={entry.thumb.src}
          alt=""
          fill
          sizes={size === "huge" ? "448px" : size === "large" ? "96px" : "24px"}
          className="object-cover object-top"
        />
      </span>
    );
  }
  const className = size === "huge" ? "h-44 w-44" : size === "large" ? "h-16 w-16" : "size-4";
  if (entry.kind === "folder") return <FolderIcon glyph={entry.folder} className={className} />;
  if (entry.kind === "pdf") return <DocIcon label="PDF" className={className} />;
  if (entry.kind === "skills") return <ListIcon className={className} />;
  return <DocIcon className={className} />;
}

function GridIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="currentColor">
      <rect x="2" y="2" width="5" height="5" rx="1.2" />
      <rect x="9" y="2" width="5" height="5" rx="1.2" />
      <rect x="2" y="9" width="5" height="5" rx="1.2" />
      <rect x="9" y="9" width="5" height="5" rx="1.2" />
    </svg>
  );
}

function RowsIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M2.5 4h11M2.5 8h11M2.5 12h11" />
    </svg>
  );
}

function GalleryIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="2" y="2" width="12" height="8" rx="1.5" />
      <path d="M2.5 13h2M7 13h2M11.5 13h2" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="currentColor">
      <path d="M8 1.8 1.5 7.4l.9 1 1.1-.9V14h3.6v-3.8h1.8V14h3.6V7.5l1.1.9.9-1Z" />
    </svg>
  );
}

function SidebarFolder({
  id,
  label,
  active,
  onOpen,
  icon,
}: {
  id: Location;
  label: string;
  active: boolean;
  onOpen: (id: Location) => void;
  icon: ReactNode;
}) {
  const spring = useSpringLoad(() => onOpen(id));
  return <SidebarItem label={label} active={active} onSelect={() => onOpen(id)} icon={icon} dropProps={spring} />;
}

export function FilesApp({ win }: { win: WindowState }) {
  const { locale } = useSite();
  const os = useOs();
  const copy = osCopy[locale];
  const initial: Location = win.target.kind === "app" ? (win.target.folder ?? "home") : "home";
  const [history, setHistory] = useState<Location[]>([initial]);
  const [position, setPosition] = useState(0);
  const [view, setView] = useState<View>("icons");
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<{
    x: number;
    y: number;
    entry: Entry;
  } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useDismiss(menu !== null, () => setMenu(null), menuRef);

  const location = history[position];
  const allEntries = useEntries(location);
  const entries = allEntries.filter((entry) => `${entry.name} ${entry.meta}`.toLowerCase().includes(query.trim().toLowerCase()));
  const current = entries.find((entry) => entry.id === selected) ?? (view === "gallery" ? entries[0] : undefined);
  const title = location === "home" ? copy.mac.home : copy.folders[location];

  function navigate(next: Location) {
    if (next === location) return;
    setHistory([...history.slice(0, position + 1), next]);
    setPosition(position + 1);
    setSelected(null);
    setQuery("");
  }

  function openEntry(entry: Entry) {
    if (entry.folder) {
      navigate(entry.folder);
      return;
    }
    os.open(entry.target, centerOf(document.querySelector(`[data-file="${win.id}-${entry.id}"]`)));
  }

  function select(entry: Entry) {
    if (isCoarsePointer()) openEntry(entry);
    else setSelected(entry.id);
  }

  function onContextMenu(event: MouseEvent, entry: Entry) {
    event.preventDefault();
    event.stopPropagation();
    setSelected(entry.id);
    setMenu({
      x: Math.min(event.clientX, innerWidth - 240),
      y: Math.min(event.clientY, innerHeight - 120),
      entry,
    });
  }

  function dragProps(entry: Entry) {
    return {
      draggable: true,
      onDragStart: (event: DragEvent) => {
        setSelected(entry.id);
        beginDrag(event, { name: entry.name, target: entry.target });
      },
      onDragEnd: endDrag,
    };
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).tagName === "INPUT") return;
    const index = entries.findIndex((entry) => entry.id === selected);
    if (event.key === "Backspace" && position > 0) {
      setPosition(position - 1);
      return;
    }
    if (event.key === " " && current) {
      event.preventDefault();
      os.setQuickLook(os.quickLook ? null : { name: current.name, target: current.target });
      return;
    }
    if (event.key === "Enter" && index >= 0) {
      event.preventDefault();
      openEntry(entries[index]);
      return;
    }
    const columns = view === "icons" ? Math.max(1, Math.floor((event.currentTarget.clientWidth - 32) / 128)) : 1;
    const step = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: view === "gallery" ? 1 : columns,
      ArrowUp: view === "gallery" ? -1 : -columns,
    }[event.key];
    if (!step || !entries.length) return;
    event.preventDefault();
    const next = index < 0 ? 0 : Math.min(Math.max(index + step, 0), entries.length - 1);
    setSelected(entries[next].id);
    if (os.quickLook)
      os.setQuickLook({
        name: entries[next].name,
        target: entries[next].target,
      });
  }

  const sidebar = (
    <>
      <SidebarSection title={copy.files.favourites}>
        <SidebarFolder id="home" label={copy.mac.home} active={location === "home"} onOpen={navigate} icon={<HomeIcon />} />
        {folderIds.map((id) => (
          <SidebarFolder
            key={id}
            id={id}
            label={copy.folders[id]}
            active={id === location}
            onOpen={navigate}
            icon={<FolderIcon className="size-4" />}
          />
        ))}
      </SidebarSection>
      <SidebarSection title={copy.files.links}>
        <SidebarItem label="GitHub" href={socials.github} icon={<GithubIcon className="size-3.5 text-fg" />} />
        <SidebarItem label="LinkedIn" href={socials.linkedin} icon={<LinkedinIcon className="size-3.5 text-fg" />} />
      </SidebarSection>
    </>
  );

  const toolbar = (
    <>
      <ToolbarGroup>
        <ToolbarButton label={copy.files.back} disabled={position === 0} onClick={() => setPosition(position - 1)}>
          <ChevronLeftIcon className="size-4" />
        </ToolbarButton>
        <ToolbarButton label={copy.files.forward} disabled={position >= history.length - 1} onClick={() => setPosition(position + 1)}>
          <ChevronRightIcon className="size-4" />
        </ToolbarButton>
      </ToolbarGroup>
      <div className="max-sm:hidden">
        <ToolbarGroup>
          <ToolbarButton label={copy.files.icons} active={view === "icons"} onClick={() => setView("icons")}>
            <GridIcon />
          </ToolbarButton>
          <ToolbarButton label={copy.files.list} active={view === "list"} onClick={() => setView("list")}>
            <RowsIcon />
          </ToolbarButton>
          <ToolbarButton label={copy.mac.gallery} active={view === "gallery"} onClick={() => setView("gallery")}>
            <GalleryIcon />
          </ToolbarButton>
        </ToolbarGroup>
      </div>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={copy.files.search}
        aria-label={copy.files.search}
        className="capsule h-8 w-40 px-3.5 text-[13px] outline-none placeholder:text-muted focus:ring-2 focus:ring-accent/50 max-sm:w-24"
      />
    </>
  );

  const kindLabel = (kind: EntryKind) =>
    kind === "folder" ? copy.spotlight.kinds.folder : kind === "pdf" ? "PDF" : copy.files.kinds[kind];

  return (
    <WindowFrame win={win} title={title} sidebar={sidebar} toolbar={toolbar}>
      <div
        tabIndex={0}
        onKeyDown={onKeyDown}
        onClick={(event) => event.target === event.currentTarget && setSelected(null)}
        className="scroll-area absolute inset-0 bottom-8 outline-none"
        aria-label={title}
      >
        {!entries.length ? (
          <p className="grid h-full place-items-center text-muted">{copy.files.empty}</p>
        ) : view === "icons" ? (
          <ul
            key={location}
            className="animate-pop grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2 p-4"
            onClick={(event) => event.target === event.currentTarget && setSelected(null)}
          >
            {entries.map((entry) => {
              const isSelected = entry.id === selected;
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    data-file={`${win.id}-${entry.id}`}
                    onClick={() => select(entry)}
                    onDoubleClick={() => openEntry(entry)}
                    onContextMenu={(event) => onContextMenu(event, entry)}
                    {...dragProps(entry)}
                    className="flex w-full flex-col items-center gap-1.5 rounded-lg p-2 outline-none"
                  >
                    <span className={`grid h-20 w-full place-items-center rounded-xl transition-colors ${isSelected ? "bg-fg/10" : ""}`}>
                      <EntryIcon entry={entry} size="large" />
                    </span>
                    <span
                      className={`line-clamp-2 rounded-md px-1.5 text-center text-[12px] leading-tight ${isSelected ? "bg-accent text-white" : ""}`}
                    >
                      {entry.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : view === "list" ? (
          <table className="w-full text-left text-[13px]">
            <thead className="sticky top-0 bg-content text-[11px] text-muted">
              <tr className="border-b border-line">
                <th className="px-4 py-1.5 font-medium">{copy.files.name}</th>
                <th className="px-2 py-1.5 font-medium">{copy.files.date}</th>
                <th className="px-2 py-1.5 font-medium">{copy.files.kind}</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, i) => {
                const isSelected = entry.id === selected;
                return (
                  <tr
                    key={entry.id}
                    data-file={`${win.id}-${entry.id}`}
                    onClick={() => select(entry)}
                    onDoubleClick={() => openEntry(entry)}
                    onContextMenu={(event) => onContextMenu(event, entry)}
                    {...dragProps(entry)}
                    className={`cursor-default ${isSelected ? "bg-accent text-white" : i % 2 ? "bg-fg/[0.03]" : ""}`}
                  >
                    <td className="rounded-l-md px-4 py-1.5">
                      <span className="flex items-center gap-2">
                        <EntryIcon entry={entry} size="small" />
                        <span className="truncate">{entry.name}</span>
                      </span>
                    </td>
                    <td className={`px-2 py-1.5 whitespace-nowrap ${isSelected ? "" : "text-muted"}`}>{entry.meta}</td>
                    <td className={`rounded-r-md px-2 py-1.5 ${isSelected ? "" : "text-muted"}`}>{kindLabel(entry.kind)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="flex h-full flex-col">
            {current ? (
              <div key={current.id} className="animate-pop flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <EntryIcon entry={current} size="huge" />
                <p className="text-[15px] font-semibold">{current.name}</p>
                <p className="text-muted">
                  {kindLabel(current.kind)} · {current.meta}
                </p>
              </div>
            ) : null}
            <ul className="flex shrink-0 gap-2 overflow-x-auto border-t border-line p-3">
              {entries.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    data-file={`${win.id}-${entry.id}`}
                    onClick={() => setSelected(entry.id)}
                    onDoubleClick={() => openEntry(entry)}
                    onContextMenu={(event) => onContextMenu(event, entry)}
                    {...dragProps(entry)}
                    aria-label={entry.name}
                    className={`grid h-16 w-20 place-items-center rounded-lg ${entry.id === current?.id ? "bg-fg/10 ring-2 ring-accent" : "hover:bg-hover"}`}
                  >
                    <EntryIcon entry={entry} size="large" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <nav
        aria-label="Path"
        className="absolute inset-x-0 bottom-0 flex h-8 items-center gap-1 border-t border-line px-3 text-[11px] text-muted"
      >
        <button
          type="button"
          onClick={() => navigate("home")}
          className="flex items-center gap-1 rounded px-1 hover:bg-hover hover:text-fg"
        >
          <HomeIcon />
          {copy.mac.home}
        </button>
        {location !== "home" ? (
          <>
            <ChevronRightIcon className="size-3" />
            <span className="flex items-center gap-1 text-fg">
              <FolderIcon className="size-3.5" />
              {copy.folders[location]}
            </span>
          </>
        ) : null}
        <span className="ml-auto">{copy.files.items(entries.length)}</span>
      </nav>

      {menu
        ? createPortal(
            <div ref={menuRef} className="fixed z-[300]" style={{ left: menu.x, top: menu.y }}>
              <MenuList
                label={menu.entry.name}
                onClose={() => setMenu(null)}
                entries={[
                  {
                    label: copy.mac.open,
                    onSelect: () => openEntry(menu.entry),
                  },
                  {
                    label: copy.mac.quickLook,
                    shortcut: "␣",
                    onSelect: () =>
                      os.setQuickLook({
                        name: menu.entry.name,
                        target: menu.entry.target,
                      }),
                  },
                  ...(menu.entry.kind === "project"
                    ? [
                        "separator" as const,
                        {
                          label: copy.mac.writeMe,
                          onSelect: () =>
                            os.open({
                              kind: "app",
                              app: "mail",
                              subject: copy.mac.aboutProject(menu.entry.name),
                            }),
                        },
                      ]
                    : []),
                ]}
              />
            </div>,
            document.body,
          )
        : null}
    </WindowFrame>
  );
}
