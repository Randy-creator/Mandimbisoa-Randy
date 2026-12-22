export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "mr-theme";

export const themeColors: Record<Theme, string> = {
  light: "#e9e9ee",
  dark: "#161618",
};
