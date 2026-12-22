"use client";

import type { ReactNode } from "react";
import { useSite } from "@/components/providers";
import { osCopy } from "@/lib/os-copy";
import type { WindowState } from "../os-provider";
import { WindowFrame } from "../window-frame";
import { windowTitle } from "../window-title";

function Tags({ title, tags }: { title: string; tags: readonly string[] }) {
  return (
    <>
      <h2 className="mt-6 text-[13px] font-semibold">{title}</h2>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <li key={tag} className="rounded-md border border-line-strong px-2 py-0.5 text-[12px]">
            {tag.trim()}
          </li>
        ))}
      </ul>
    </>
  );
}

export function DocumentApp({ win }: { win: WindowState }) {
  const { t, locale } = useSite();
  const copy = osCopy[locale];
  if (win.target.kind !== "doc") return null;
  const { folder, index } = win.target;

  let body: ReactNode = null;

  if (folder === "experience") {
    const job = t.experience.items[index];
    body = (
      <>
        <p className="text-[12px] text-muted">
          {job.period} · {job.location}
        </p>
        <h1 className="mt-1 text-2xl font-bold">{job.role}</h1>
        <p className="mt-1 text-[15px] text-accent">{job.org}</p>
        <h2 className="mt-6 text-[13px] font-semibold">{copy.doc.points}</h2>
        <ul className="mt-2 space-y-2">
          {job.points.map((point) => (
            <li key={point} className="flex gap-2.5 leading-relaxed">
              <span className="mt-[8px] size-1.5 shrink-0 rounded-full bg-accent" />
              {point}
            </li>
          ))}
        </ul>
        {job.tags.length ? <Tags title={copy.doc.tags} tags={job.tags} /> : null}
      </>
    );
  }

  if (folder === "education") {
    const item = t.education.items[index];
    body = (
      <>
        <p className="text-[12px] text-muted">{item.period}</p>
        <h1 className="mt-1 text-2xl font-bold">{item.degree}</h1>
        <p className="mt-1 text-[15px] text-accent">{item.school}</p>
        <p className="mt-5 leading-relaxed">{item.detail}</p>
      </>
    );
  }

  if (folder === "skills") {
    const group = t.skills.groups[index];
    body = (
      <>
        <p className="text-[12px] text-muted">{t.skills.summary}</p>
        <h1 className="mt-1 text-2xl font-bold">{group.title}</h1>
        <Tags title={copy.folders.skills} tags={group.items} />
      </>
    );
  }

  return (
    <WindowFrame win={win} title={windowTitle(win.target, locale)}>
      <div className="scroll-area absolute inset-0 bg-field/50 p-5 max-sm:p-0">
        <article className="mx-auto min-h-full max-w-[560px] bg-content px-10 py-9 text-[14px] shadow-[0_1px_4px_rgb(0_0_0/0.12)] select-text max-sm:px-5 max-sm:shadow-none">
          {body}
        </article>
      </div>
    </WindowFrame>
  );
}
