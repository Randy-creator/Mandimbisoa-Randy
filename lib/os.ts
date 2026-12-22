export type AppId = "files" | "notes" | "terminal" | "mail" | "preview" | "settings" | "about" | "trash";

export type FolderId = "projects" | "experience" | "education" | "skills";

export type Location = FolderId | "home";

export type DocFolder = Exclude<FolderId, "projects">;

export type WindowTarget =
  | { kind: "app"; app: AppId; folder?: Location; subject?: string }
  | { kind: "project"; index: number }
  | { kind: "doc"; folder: DocFolder; index: number };

export const folderIds: FolderId[] = ["projects", "experience", "education", "skills"];

export const dockApps: AppId[] = ["files", "notes", "terminal", "mail", "preview", "settings"];

export function windowId(target: WindowTarget): string {
  if (target.kind === "project") return `project-${target.index}`;
  if (target.kind === "doc") return `doc-${target.folder}-${target.index}`;
  return target.app === "files" ? `files-${target.folder ?? "home"}` : target.app;
}

export function windowApp(target: WindowTarget): AppId {
  if (target.kind === "app") return target.app;
  return target.kind === "project" ? "preview" : "notes";
}

export const windowSizes: Record<AppId | "project" | "doc", { width: number; height: number }> = {
  files: { width: 820, height: 520 },
  notes: { width: 760, height: 520 },
  terminal: { width: 680, height: 440 },
  mail: { width: 640, height: 560 },
  preview: { width: 760, height: 640 },
  settings: { width: 720, height: 520 },
  about: { width: 420, height: 560 },
  trash: { width: 640, height: 420 },
  project: { width: 900, height: 640 },
  doc: { width: 580, height: 560 },
};

export type WallpaperId = "dynamic" | "day" | "sunset" | "flow" | "glow" | "laterite" | "lagoon";

export type Wallpaper = {
  id: WallpaperId;
  light: string;
  dark: string;
  credit?: { author: string; license: string; href: string };
};

const image = (file: string, position = "center") => `url(/wallpapers/${file}) ${position} / cover`;
const day = image("baobabs-day.jpg");
const sunset = image("baobabs-sunset.jpg");

const dayCredit = {
  author: "Frank Vassen",
  license: "CC BY 2.0",
  href: "https://commons.wikimedia.org/wiki/File:All%C3%A9e_des_Baobabs_near_Morondava,_Madagascar_2.jpg",
};

const sunsetCredit = {
  author: "Zigomar",
  license: "CC BY-SA 3.0",
  href: "https://commons.wikimedia.org/wiki/File:Baobabs_Avenue_Sunset_1.jpg",
};

export const wallpapers: Wallpaper[] = [
  { id: "dynamic", light: day, dark: sunset, credit: dayCredit },
  { id: "day", light: day, dark: day, credit: dayCredit },
  { id: "sunset", light: sunset, dark: sunset, credit: sunsetCredit },
  { id: "flow", light: image("flow-light.jpg"), dark: image("flow-dark.jpg") },
  { id: "glow", light: image("glow-light.jpg"), dark: image("glow-dark.jpg") },
  {
    id: "laterite",
    light:
      "radial-gradient(60% 80% at 15% 20%, #ffb37a 0%, transparent 60%), radial-gradient(70% 90% at 85% 80%, #c2410c 0%, transparent 65%), linear-gradient(135deg, #fde2c8, #e76f3c 55%, #7c2d12)",
    dark: "radial-gradient(60% 80% at 15% 20%, #9a3412 0%, transparent 60%), radial-gradient(70% 90% at 85% 80%, #431407 0%, transparent 65%), linear-gradient(135deg, #3b1608, #7c2d12 55%, #1c0a04)",
  },
  {
    id: "lagoon",
    light:
      "radial-gradient(60% 80% at 80% 15%, #a7f3d0 0%, transparent 60%), radial-gradient(70% 90% at 10% 85%, #0e7490 0%, transparent 65%), linear-gradient(160deg, #d1fae5, #2dd4bf 50%, #155e75)",
    dark: "radial-gradient(60% 80% at 80% 15%, #115e59 0%, transparent 60%), radial-gradient(70% 90% at 10% 85%, #083344 0%, transparent 65%), linear-gradient(160deg, #042f2e, #0f766e 50%, #020617)",
  },
];

export type AccentId = "blue" | "purple" | "pink" | "red" | "orange" | "green" | "graphite";

export const accents: Record<AccentId, string> = {
  blue: "#0a7cff",
  purple: "#9b51e0",
  pink: "#e8488a",
  red: "#ec4436",
  orange: "#f2770d",
  green: "#3cb043",
  graphite: "#8c8c91",
};

export type Preferences = {
  wallpaper: WallpaperId;
  accent: AccentId;
  rain: boolean;
};

export const defaultPreferences: Preferences = {
  wallpaper: "sunset",
  accent: "blue",
  rain: true,
};
