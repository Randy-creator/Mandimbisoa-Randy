"use client";

import type { ReactNode } from "react";
import { useSite } from "@/components/providers";
import { accents, wallpapers, type AccentId } from "@/lib/os";
import { osCopy } from "@/lib/os-copy";
import { GlobeIcon, MoonIcon, SparkIcon } from "@/components/ui";
import { usePreferences, useTheme } from "./preferences";

const panel = "liquid bg-glass-strong rounded-[20px] p-3";

function Toggle({
  label,
  value,
  on,
  onClick,
  children,
}: {
  label: string;
  value: string;
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-xl p-1 text-left transition hover:bg-hover"
    >
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-full transition-colors ${on ? "bg-accent text-white" : "bg-fg/10 text-fg"}`}
      >
        {children}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[12px] font-semibold">{label}</span>
        <span className="block truncate text-[11px] text-muted">{value}</span>
      </span>
    </button>
  );
}

export function ControlCenter() {
  const { locale, toggleLocale } = useSite();
  const copy = osCopy[locale];
  const [theme, toggleTheme] = useTheme();
  const [preferences, update] = usePreferences();
  const onOff = (on: boolean) => (locale === "fr" ? (on ? "Activé" : "Désactivé") : on ? "On" : "Off");

  return (
    <div
      role="dialog"
      aria-label={copy.mac.controlCenter}
      className="glass animate-pop fixed top-8 right-2 z-[300] grid w-[320px] gap-2.5 rounded-[26px] border border-line bg-popover p-2.5 text-fg shadow-2xl"
      style={{ transformOrigin: "top right" }}
    >
      <div className={`${panel} grid gap-1`}>
        <Toggle label={copy.mac.darkMode} value={onOff(theme === "dark")} on={theme === "dark"} onClick={toggleTheme}>
          <MoonIcon className="size-4" />
        </Toggle>
        <Toggle
          label={copy.mac.rain}
          value={onOff(preferences.rain)}
          on={preferences.rain}
          onClick={() => update({ rain: !preferences.rain })}
        >
          <SparkIcon className="size-4" />
        </Toggle>
        <Toggle label={copy.mac.language} value={locale === "fr" ? "Français" : "English"} on={false} onClick={toggleLocale}>
          <GlobeIcon className="size-4" />
        </Toggle>
      </div>

      <div className={panel}>
        <p className="mb-2 text-[12px] font-semibold">{copy.mac.accent}</p>
        <div className="flex justify-between">
          {(Object.keys(accents) as AccentId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-label={copy.settings.accents[id]}
              aria-pressed={preferences.accent === id}
              onClick={() => update({ accent: id })}
              className="size-6 rounded-full transition-transform hover:scale-110"
              style={{
                backgroundColor: accents[id],
                boxShadow: preferences.accent === id ? `0 0 0 2px var(--popover), 0 0 0 4px ${accents[id]}` : undefined,
              }}
            />
          ))}
        </div>
      </div>

      <div className={panel}>
        <p className="mb-2 text-[12px] font-semibold">{copy.mac.wallpaper}</p>
        <div className="grid grid-cols-4 gap-1.5">
          {wallpapers.map((wallpaper) => (
            <button
              key={wallpaper.id}
              type="button"
              aria-label={copy.settings.wallpapers[wallpaper.id]}
              aria-pressed={preferences.wallpaper === wallpaper.id}
              onClick={() => update({ wallpaper: wallpaper.id })}
              className={`aspect-square rounded-lg border-2 transition-transform hover:scale-105 ${
                preferences.wallpaper === wallpaper.id ? "border-accent" : "border-transparent"
              }`}
              style={{ background: theme === "dark" ? wallpaper.dark : wallpaper.light }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
