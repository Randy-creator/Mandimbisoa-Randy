"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useSite } from "@/components/providers";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/ui";

type Props = {
  title: string;
  screenshots: ReadonlyArray<{ src: string; height: number; fr: string; en: string }>;
  onOpenChange: (open: boolean) => void;
};

export function ProjectGallery({ title, screenshots, onOpenChange }: Props) {
  const { locale } = useSite();
  const french = locale === "fr";
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const screenshot = screenshots[selected];
  const enlarge = french ? "Agrandir" : "Enlarge";

  function show(index: number, button: HTMLButtonElement) {
    trigger.current = button;
    setSelected(index);
    dialog.current?.showModal();
    setOpen(true);
    onOpenChange(true);
  }

  function step(direction: number) {
    setSelected((index) => (index + direction + screenshots.length) % screenshots.length);
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${enlarge} · ${screenshots[0][locale]}`}
        onClick={(event) => show(0, event.currentTarget)}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-line bg-surface text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <Image
          src={screenshots[0].src}
          alt={screenshots[0][locale]}
          width={1920}
          height={screenshots[0].height}
          sizes="(min-width: 1024px) 45vw, 85vw"
          className="h-auto w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
        <span className="absolute right-2 bottom-2 rounded-md bg-black/75 px-2 py-1 text-xs font-semibold text-white">
          {enlarge}
        </span>
      </button>

      <ul className="mt-2 grid grid-cols-5 gap-1.5">
        {screenshots.map((item, index) => (
          <li key={item.src}>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`${enlarge} · ${item[locale]}`}
              onClick={(event) => show(index, event.currentTarget)}
              className="block aspect-video w-full cursor-zoom-in overflow-hidden rounded-md border border-line opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Image src={item.src} alt="" width={1920} height={item.height} sizes="100px" className="h-full w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={`${title} · ${french ? "Galerie" : "Gallery"}`}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        onClose={() => {
          setOpen(false);
          onOpenChange(false);
          trigger.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          event.stopPropagation();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }}
        className="fixed inset-0 m-auto max-h-[94dvh] w-[min(96vw,90rem)] max-w-none overflow-auto rounded-xl border border-line bg-surface text-fg shadow-2xl backdrop:bg-black/75"
      >
        <div className="flex items-center justify-between gap-3 px-3 py-2 sm:px-4">
          <p className="font-semibold">{title}</p>
          <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label={french ? "Fermer la galerie" : "Close gallery"} className="btn size-10 border border-line hover:bg-surface-2">
            <CloseIcon className="size-5" />
          </button>
        </div>
        {open && (
          <figure className="bg-bg-alt px-2 sm:px-4">
            <Image
              key={screenshot.src}
              src={screenshot.src}
              alt={screenshot[locale]}
              width={1920}
              height={screenshot.height}
              sizes="(max-width: 1500px) 94vw, 1400px"
              loading="eager"
              className="mx-auto h-auto max-h-[72dvh] w-full object-contain motion-safe:animate-[project-gallery-in_240ms_ease-out]"
            />
          </figure>
        )}
        <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4">
          <button type="button" aria-label={french ? "Capture précédente" : "Previous screenshot"} onClick={() => step(-1)} className="btn size-10 shrink-0 border border-line hover:bg-surface-2">
            <ChevronLeftIcon className="size-5" />
          </button>
          <p aria-live="polite" className="text-center text-sm text-muted">{screenshot[locale]} · {selected + 1}/{screenshots.length}</p>
          <button type="button" aria-label={french ? "Capture suivante" : "Next screenshot"} onClick={() => step(1)} className="btn size-10 shrink-0 border border-line hover:bg-surface-2">
            <ChevronRightIcon className="size-5" />
          </button>
        </div>
      </dialog>
    </>
  );
}
