"use client";

import Image from "next/image";
import { useSite } from "@/components/providers";
import { marquee, profile } from "@/lib/content";
import { osCopy } from "@/lib/os-copy";
import type { WindowState } from "../os-provider";
import { useActions } from "../use-actions";
import { WindowFrame } from "../window-frame";

export function AboutApp({ win }: { win: WindowState }) {
  const { t, locale } = useSite();
  const actions = useActions();
  const copy = osCopy[locale];

  const language = t.hero.stats.find((stat) => stat.value === "C1");
  const specs = [
    [copy.about.location, profile.location],
    [copy.about.availability, t.availability],
    [copy.about.languages, language ? `${language.label} (${language.value})` : ""],
    [copy.about.stack, marquee.slice(0, 6).join(", ")],
    [copy.about.projects, String(t.projects.items.length)],
  ];

  return (
    <WindowFrame win={win} title={copy.apps.about}>
      <div className="scroll-area absolute inset-0 flex flex-col items-center px-8 pt-4 pb-6 text-center">
        <span className="relative size-28 overflow-hidden rounded-full shadow-lg ring-4 ring-white/60 dark:ring-white/10">
          <Image src={profile.portrait} alt={t.hero.photoAlt} fill sizes="112px" className="object-cover" preload />
        </span>
        <h1 className="mt-4 text-[22px] font-bold">
          {profile.firstName} {profile.lastName}
        </h1>
        <p className="text-muted">{t.hero.role}</p>

        <dl className="mt-5 w-full max-w-sm space-y-1.5 text-[12px]">
          {specs.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[110px_1fr] gap-3 text-left">
              <dt className="text-right font-semibold">{label}</dt>
              <dd className="text-muted">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={() => actions.openApp("mail")}
            className="rounded-md bg-accent px-4 py-1.5 font-medium text-white shadow-sm hover:brightness-110"
          >
            {copy.about.contact}
          </button>
          <button
            type="button"
            onClick={actions.downloadCv}
            className="rounded-md border border-line-strong bg-content px-4 py-1.5 shadow-sm hover:bg-hover"
          >
            {copy.menu.downloadCv}
          </button>
        </div>
        <p className="mt-auto pt-6 text-[11px] text-muted">
          © {new Date().getFullYear()} {profile.fullName}. {t.footer.rights}
        </p>
      </div>
    </WindowFrame>
  );
}
