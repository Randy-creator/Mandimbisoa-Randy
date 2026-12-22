"use client";

import { useState, type ReactNode } from "react";
import { useSite } from "@/components/providers";
import { profile } from "@/lib/content";
import { osCopy } from "@/lib/os-copy";
import type { WindowState } from "../os-provider";
import { WindowFrame } from "../window-frame";

type NoteId = "about" | "doing" | "numbers";

export function NotesApp({ win }: { win: WindowState }) {
  const { t, locale } = useSite();
  const copy = osCopy[locale];
  const [current, setCurrent] = useState<NoteId>("about");

  const notes: Record<NoteId, { title: string; preview: string; body: ReactNode }> = {
    about: {
      title: copy.notes.aboutTitle,
      preview: t.hero.role,
      body: (
        <>
          <h1 className="text-2xl font-bold">
            {t.hero.eyebrow}. {t.hero.title} {profile.firstName} {profile.lastName}.
          </h1>
          <p className="mt-1 text-muted">{t.hero.role}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#28c840]/15 px-3 py-1 text-[12px] font-medium text-[#1f9e33] dark:text-[#5fdc6f]">
            <span className="size-2 rounded-full bg-[#28c840]" />
            {t.availability}
          </p>
          <p className="mt-5 text-[15px] leading-relaxed">{t.hero.lead}</p>
          <blockquote className="mt-6 border-l-4 border-[#f6c33b] pl-4 text-[15px] leading-relaxed italic">
            {t.hero.quote}
            <footer className="mt-2 text-[13px] not-italic text-muted">— {t.hero.quoteBy}</footer>
          </blockquote>
          <p className="mt-6 text-muted">{t.contact.note}</p>
        </>
      ),
    },
    doing: {
      title: copy.notes.doingTitle,
      preview: t.skills.roles.join(", "),
      body: (
        <>
          <h1 className="text-2xl font-bold">{t.skills.summary}</h1>
          <ul className="mt-5 space-y-3">
            {t.skills.roles.map((role) => (
              <li key={role} className="flex items-center gap-3 text-[15px]">
                <span className="grid size-5 place-items-center rounded-full border-2 border-[#f6c33b] text-[10px] font-bold text-[#d9a514]">
                  ✓
                </span>
                {role}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[15px] leading-relaxed text-muted">{t.skills.subtitle}</p>
        </>
      ),
    },
    numbers: {
      title: copy.notes.numbersTitle,
      preview: t.hero.stats.map((stat) => stat.value).join(" · "),
      body: (
        <>
          <h1 className="text-2xl font-bold">{copy.notes.numbersTitle}</h1>
          <dl className="mt-5 grid grid-cols-2 gap-3">
            {t.hero.stats.map((stat) => (
              <div key={stat.label} className="rounded-xl bg-field p-4">
                <dd className="text-3xl font-bold">{stat.value}</dd>
                <dt className="mt-1 text-muted">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </>
      ),
    },
  };

  const sidebar = (
    <ul className="space-y-1">
      {(Object.keys(notes) as NoteId[]).map((id) => (
        <li key={id}>
          <button
            type="button"
            onClick={() => setCurrent(id)}
            aria-current={id === current ? "true" : undefined}
            className={`w-full rounded-md px-2.5 py-2 text-left ${id === current ? "bg-[#f6c33b]/90 text-black" : "hover:bg-hover"}`}
          >
            <span className="block truncate font-semibold">{notes[id].title}</span>
            <span className={`block truncate text-[12px] ${id === current ? "text-black/60" : "text-muted"}`}>{notes[id].preview}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <WindowFrame win={win} title={notes[current].title} sidebar={sidebar}>
      <article key={current} className="scroll-area absolute inset-0 animate-pop px-8 py-7 select-text max-sm:px-5">
        <div className="sm:hidden">
          <select
            value={current}
            onChange={(event) => setCurrent(event.target.value as NoteId)}
            aria-label={copy.apps.notes}
            className="mb-5 w-full rounded-md bg-field px-2 py-1.5"
          >
            {(Object.keys(notes) as NoteId[]).map((id) => (
              <option key={id} value={id}>
                {notes[id].title}
              </option>
            ))}
          </select>
        </div>
        {notes[current].body}
      </article>
    </WindowFrame>
  );
}
