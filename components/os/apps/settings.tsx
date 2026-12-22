"use client";

import { useState, type ReactNode } from "react";
import { useSite } from "@/components/providers";
import { accents, wallpapers, type AccentId } from "@/lib/os";
import { osCopy } from "@/lib/os-copy";
import { GlobeIcon, MoonIcon, SparkIcon } from "@/components/ui";
import type { WindowState } from "../os-provider";
import { setTheme, usePreferences, useTheme } from "../preferences";
import { WindowFrame } from "../window-frame";
import { SidebarItem } from "./sidebar";

type Pane = "appearance" | "wallpaper" | "language";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-6">
      <h3 className="mb-2 px-1 text-[13px] font-semibold">{title}</h3>
      <div className="rounded-xl border border-line bg-field/60 p-4">{children}</div>
    </section>
  );
}

export function SettingsApp({ win }: { win: WindowState }) {
  const { locale, setLocale } = useSite();
  const copy = osCopy[locale];
  const labels = copy.settings;
  const [pane, setPane] = useState<Pane>("appearance");
  const [preferences, update] = usePreferences();
  const [theme] = useTheme();

  const panes: { id: Pane; label: string; icon: ReactNode }[] = [
    { id: "appearance", label: labels.appearance, icon: <MoonIcon className="size-3.5" /> },
    { id: "wallpaper", label: labels.wallpaper, icon: <SparkIcon className="size-3.5" /> },
    { id: "language", label: labels.language, icon: <GlobeIcon className="size-3.5" /> },
  ];

  const sidebar = (
    <ul className="space-y-0.5">
      {panes.map((item) => (
        <SidebarItem key={item.id} label={item.label} icon={item.icon} active={pane === item.id} onSelect={() => setPane(item.id)} />
      ))}
    </ul>
  );

  const current = panes.find((item) => item.id === pane)!;

  return (
    <WindowFrame win={win} title={current.label} sidebar={sidebar}>
      <div className="scroll-area absolute inset-0 p-6 max-sm:p-4">
        <div className="mb-4 flex gap-1 sm:hidden">
          {panes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPane(item.id)}
              className={`rounded-md px-2.5 py-1 ${pane === item.id ? "bg-accent text-white" : "bg-field"}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {pane === "appearance" ? (
          <div key="appearance" className="animate-pop">
            <Group title={labels.theme}>
              <div className="flex gap-4">
                {(["light", "dark"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTheme(option)}
                    className="group flex flex-col items-center gap-2"
                    aria-pressed={theme === option}
                  >
                    <span
                      className={`block h-16 w-24 overflow-hidden rounded-lg border-2 ${theme === option ? "border-accent" : "border-transparent"} ${
                        option === "light" ? "bg-[#e9e9ee]" : "bg-[#1d1d20]"
                      }`}
                    >
                      <span className={`m-2 block h-3 rounded ${option === "light" ? "bg-white" : "bg-[#3a3a3e]"}`} />
                      <span className="mx-2 block h-1.5 w-10 rounded bg-accent" />
                    </span>
                    <span className={theme === option ? "font-semibold" : "text-muted"}>
                      {option === "light" ? labels.light : labels.dark}
                    </span>
                  </button>
                ))}
              </div>
            </Group>
            <Group title={labels.accent}>
              <div className="flex flex-wrap gap-3">
                {(Object.keys(accents) as AccentId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    title={labels.accents[id]}
                    aria-label={labels.accents[id]}
                    aria-pressed={preferences.accent === id}
                    onClick={() => update({ accent: id })}
                    className="grid size-7 place-items-center rounded-full ring-offset-2 ring-offset-content transition-transform hover:scale-110"
                    style={{
                      backgroundColor: accents[id],
                      boxShadow: preferences.accent === id ? `0 0 0 2px var(--content), 0 0 0 4px ${accents[id]}` : undefined,
                    }}
                  >
                    {preferences.accent === id ? <span className="size-2 rounded-full bg-white" /> : null}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-muted">{labels.accents[preferences.accent]}</p>
            </Group>
          </div>
        ) : null}

        {pane === "wallpaper" ? (
          <div key="wallpaper" className="animate-pop">
            <Group title={labels.wallpaper}>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
                {wallpapers.map((wallpaper) => {
                  const selected = preferences.wallpaper === wallpaper.id;
                  return (
                    <button
                      key={wallpaper.id}
                      type="button"
                      onClick={() => update({ wallpaper: wallpaper.id })}
                      aria-pressed={selected}
                      className="text-left"
                    >
                      <span
                        className={`block aspect-[16/10] rounded-lg border-2 shadow-sm ${selected ? "border-accent" : "border-transparent"}`}
                        style={{ background: theme === "dark" ? wallpaper.dark : wallpaper.light }}
                      />
                      <span className={`mt-1.5 block truncate text-[12px] ${selected ? "font-semibold" : ""}`}>
                        {labels.wallpapers[wallpaper.id]}
                      </span>
                      {wallpaper.credit ? (
                        <a
                          href={wallpaper.credit.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          onClick={(event) => event.stopPropagation()}
                          className="block truncate text-[11px] text-muted hover:underline"
                        >
                          {labels.photo} : {wallpaper.credit.author}, {wallpaper.credit.license}
                        </a>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </Group>
            <Group title={labels.rain}>
              <label className="flex items-center justify-between gap-4">
                <span className="text-muted">{labels.rainHint}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.rain}
                  aria-label={labels.rain}
                  onClick={() => update({ rain: !preferences.rain })}
                  className={`relative h-[22px] w-10 shrink-0 rounded-full transition-colors ${preferences.rain ? "bg-accent" : "bg-fg/20"}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 size-[18px] rounded-full bg-white shadow transition-transform duration-200 ${preferences.rain ? "translate-x-[18px]" : ""}`}
                  />
                </button>
              </label>
            </Group>
          </div>
        ) : null}

        {pane === "language" ? (
          <div key="language" className="animate-pop">
            <Group title={labels.language}>
              <div className="flex gap-2">
                {(["fr", "en"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={locale === option}
                    onClick={() => setLocale(option)}
                    className={`rounded-md px-4 py-1.5 ${locale === option ? "bg-accent text-white" : "bg-content hover:bg-hover"}`}
                  >
                    {option === "fr" ? "Français" : "English"}
                  </button>
                ))}
              </div>
            </Group>
          </div>
        ) : null}
      </div>
    </WindowFrame>
  );
}
