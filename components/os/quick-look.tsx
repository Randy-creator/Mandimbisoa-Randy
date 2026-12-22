"use client";

import Image from "next/image";
import { useEffect, type ReactNode } from "react";
import { useSite } from "@/components/providers";
import { profile } from "@/lib/content";
import { folderItems } from "@/lib/file-system";
import { osCopy } from "@/lib/os-copy";
import { CloseIcon } from "@/components/ui";
import { AppIcon, DocIcon, FolderIcon } from "./icons";
import { useOs } from "./os-provider";

export function QuickLook() {
  const os = useOs();
  const { t, locale } = useSite();
  const copy = osCopy[locale];
  const { quickLook, setQuickLook } = os;

  useEffect(() => {
    if (!quickLook) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQuickLook(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quickLook, setQuickLook]);

  if (!quickLook) return null;
  const { target, name } = quickLook;

  let body: ReactNode;
  if (target.kind === "project") {
    const project = t.projects.items[target.index];
    const image = project.screenshots?.[0] ?? project.image;
    body = (
      <>
        {image ? (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-field">
            <Image src={image.src} alt={image[locale]} fill sizes="560px" className="object-cover object-top" />
          </div>
        ) : null}
        <p className="mt-4 text-[14px] leading-relaxed">{project.description}</p>
        <p className="mt-3 text-[12px] text-muted">{project.tags.join(" · ")}</p>
      </>
    );
  } else if (target.kind === "doc") {
    const lines =
      target.folder === "experience"
        ? [
            t.experience.items[target.index].org,
            t.experience.items[target.index].period,
            ...t.experience.items[target.index].points.slice(0, 3),
          ]
        : target.folder === "education"
          ? [t.education.items[target.index].school, t.education.items[target.index].period, t.education.items[target.index].detail]
          : [t.skills.groups[target.index].items.map((item) => item.trim()).join(", ")];
    body = (
      <div className="flex gap-5">
        <DocIcon className="h-24 w-20 shrink-0" />
        <div className="space-y-2 text-[14px] leading-relaxed">
          {lines.map((line, i) => (
            <p key={line} className={i === 0 ? "font-semibold" : "text-muted"}>
              {line}
            </p>
          ))}
        </div>
      </div>
    );
  } else if (target.app === "files" && target.folder && target.folder !== "home") {
    const items = folderItems(target.folder, locale);
    body = (
      <div className="flex gap-5">
        <FolderIcon glyph={target.folder} className="h-24 w-28 shrink-0" />
        <ul className="space-y-1 text-[14px]">
          {items.map((item) => (
            <li key={item.id} className="truncate">
              {item.name} <span className="text-muted">— {item.meta}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  } else if (target.app === "preview") {
    body = (
      <object
        data={`${profile.cv.href}#toolbar=0&view=FitH`}
        type="application/pdf"
        aria-label={name}
        className="h-[60vh] w-full rounded-lg bg-white"
      />
    );
  } else {
    body = (
      <div className="flex items-center gap-5">
        <AppIcon app={target.app} className="size-20" />
        <p className="text-[14px] text-muted">{t.hero.role}</p>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[150] grid place-items-center p-6"
      onPointerDown={(event) => event.target === event.currentTarget && setQuickLook(null)}
    >
      <div
        role="dialog"
        aria-label={`${copy.mac.quickLook} — ${name}`}
        className="glass window-shadow animate-pop w-[min(620px,100%)] rounded-[22px] bg-content/90 p-4"
        style={{ transformOrigin: "center" }}
      >
        <div className="mb-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setQuickLook(null)}
            aria-label={copy.window.close}
            className="capsule grid size-7 place-items-center hover:brightness-95"
          >
            <CloseIcon className="size-3.5" />
          </button>
          <p className="min-w-0 flex-1 truncate text-center font-semibold">{name}</p>
          <button
            type="button"
            onClick={() => {
              setQuickLook(null);
              os.open(target);
            }}
            className="capsule h-7 px-3 text-[12px] font-medium hover:brightness-95"
          >
            {copy.mac.open}
          </button>
        </div>
        <div className="scroll-area max-h-[70vh] select-text">{body}</div>
      </div>
    </div>
  );
}
