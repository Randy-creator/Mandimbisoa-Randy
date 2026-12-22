"use client";

import { useEffect, type CSSProperties } from "react";
import { accents, wallpapers } from "@/lib/os";
import { usePreferences, useTheme } from "./preferences";

const DROPS = 36;

export function Wallpaper() {
  const [preferences] = usePreferences();
  const [theme] = useTheme();
  const wallpaper = wallpapers.find((item) => item.id === preferences.wallpaper) ?? wallpapers[0];

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accents[preferences.accent]);
  }, [preferences.accent]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-neutral-800">
      <div
        className="absolute inset-0 transition-[background] duration-700"
        style={{ background: theme === "dark" ? wallpaper.dark : wallpaper.light }}
      />
      <div className="absolute inset-0 bg-black/0 transition-colors duration-700 dark:bg-black/25" />
      {preferences.rain ? (
        <div className="rain-field absolute inset-0">
          {Array.from({ length: DROPS }, (_, i) => (
            <span
              key={i}
              style={
                {
                  "--rain-x": `${((i * 37) % 108) + 2}%`,
                  "--rain-duration": `${1.5 + ((i * 7) % 13) / 10}s`,
                  "--rain-delay": `-${((i * 113) % 260) / 100}s`,
                  "--rain-length": `${23 + ((i * 17) % 35)}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
