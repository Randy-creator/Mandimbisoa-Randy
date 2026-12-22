"use client";

import Image from "next/image";
import { useState } from "react";
import { useSite } from "@/components/providers";
import { osCopy } from "@/lib/os-copy";
import { ArrowUpRightIcon, GithubIcon } from "@/components/ui";
import type { WindowState } from "../os-provider";
import { WindowFrame } from "../window-frame";

export function ProjectApp({ win }: { win: WindowState }) {
  const { t, locale } = useSite();
  const copy = osCopy[locale];
  const index = win.target.kind === "project" ? win.target.index : 0;
  const project = t.projects.items[index];
  const images = project.screenshots?.length ? project.screenshots : project.image ? [project.image] : [];
  const [current, setCurrent] = useState(0);
  const image = images[current];

  const toolbar = (
    <>
      {project.repository ? (
        <a
          href={project.repository}
          target="_blank"
          rel="noreferrer noopener"
          className="capsule flex h-8 items-center gap-1.5 px-3 font-medium hover:brightness-95"
        >
          <GithubIcon className="size-3.5" />
          <span className="max-sm:hidden">{t.projects.code}</span>
        </a>
      ) : null}
      {project.website ? (
        <a
          href={project.website}
          target="_blank"
          rel="noreferrer noopener"
          className="flex h-8 items-center gap-1.5 rounded-full bg-accent px-3.5 font-medium text-white shadow-sm transition hover:brightness-110 active:scale-95"
        >
          {t.projects.visit}
          <ArrowUpRightIcon className="size-3.5" />
        </a>
      ) : null}
    </>
  );

  return (
    <WindowFrame win={win} title={project.title} toolbar={toolbar}>
      <div className="scroll-area absolute inset-0 select-text">
        {image ? (
          <figure className="border-b border-line bg-field/70 p-4">
            <div className="relative mx-auto aspect-[16/9] max-w-3xl overflow-hidden rounded-lg bg-content shadow-lg">
              <Image
                key={image.src}
                src={image.src}
                alt={image[locale]}
                fill
                sizes="(max-width: 900px) 100vw, 760px"
                className="animate-pop object-cover object-top"
              />
            </div>
            {images.length > 1 ? (
              <div className="mt-3 flex justify-center gap-2" role="tablist" aria-label={copy.project.gallery}>
                {images.map((item, i) => (
                  <button
                    key={item.src}
                    type="button"
                    role="tab"
                    aria-selected={i === current}
                    aria-label={item[locale]}
                    onClick={() => setCurrent(i)}
                    className={`relative h-10 w-16 overflow-hidden rounded-md border-2 transition-opacity ${
                      i === current ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={item.src} alt="" fill sizes="64px" className="object-cover object-top" />
                  </button>
                ))}
              </div>
            ) : null}
            <figcaption className="mt-2 text-center text-[12px] text-muted">{image[locale]}</figcaption>
          </figure>
        ) : null}

        <div className="grid gap-6 p-6 sm:grid-cols-[1fr_220px]">
          <div>
            <p className="text-[12px] text-muted">{project.context}</p>
            <h1 className="mt-1 text-2xl font-bold">{project.title}</h1>
            <p className="mt-3 text-[14px] leading-relaxed">{project.description}</p>
            <h2 className="mt-6 text-[13px] font-semibold">{copy.project.highlights}</h2>
            <ul className="mt-2 space-y-2">
              {project.highlights.map((point) => (
                <li key={point} className="flex gap-2.5 text-[13px] leading-relaxed">
                  <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-accent" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <aside className="space-y-5">
            {project.metric ? (
              <div className="rounded-xl bg-field p-4">
                <p className="text-3xl font-bold">{project.metric.value}</p>
                <p className="mt-1 text-muted">{project.metric.label}</p>
              </div>
            ) : null}
            <div>
              <h2 className="text-[13px] font-semibold">{copy.project.stack}</h2>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <li key={tag} className="rounded-md bg-accent/12 px-2 py-0.5 text-[12px] text-accent">
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </WindowFrame>
  );
}
