"use client";

import { useCallback, useSyncExternalStore } from "react";
import { defaultPreferences, type Preferences } from "@/lib/os";
import { THEME_STORAGE_KEY, themeColors, type Theme } from "@/lib/theme";

const PREFERENCES_KEY = "mr-preferences";
const PREFERENCES_EVENT = "mr:preferences";
const THEME_EVENT = "mr:theme";

let cachedRaw: string | null = null;
let cachedValue: Preferences = defaultPreferences;

function readPreferences(): Preferences {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(PREFERENCES_KEY);
  } catch {}
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? { ...defaultPreferences, ...(JSON.parse(raw) as Partial<Preferences>) } : defaultPreferences;
  } catch {
    cachedValue = defaultPreferences;
  }
  return cachedValue;
}

function subscribe(event: string) {
  return (onChange: () => void) => {
    window.addEventListener(event, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(event, onChange);
      window.removeEventListener("storage", onChange);
    };
  };
}

const subscribePreferences = subscribe(PREFERENCES_EVENT);
const subscribeTheme = subscribe(THEME_EVENT);

export function usePreferences() {
  const preferences = useSyncExternalStore(subscribePreferences, readPreferences, () => defaultPreferences);

  const update = useCallback((patch: Partial<Preferences>) => {
    const next = { ...readPreferences(), ...patch };
    try {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
    } catch {}
    window.dispatchEvent(new Event(PREFERENCES_EVENT));
  }, []);

  return [preferences, update] as const;
}

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColors[theme]);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function setTheme(theme: Theme) {
  if (theme === readTheme()) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) {
    applyTheme(theme);
    return;
  }
  document.startViewTransition(() => applyTheme(theme));
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "light" as Theme);
  const toggle = useCallback(() => setTheme(readTheme() === "dark" ? "light" : "dark"), []);
  return [theme, toggle] as const;
}
