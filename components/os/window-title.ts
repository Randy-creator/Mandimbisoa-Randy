import { copy, type Locale } from "@/lib/content";
import type { WindowTarget } from "@/lib/os";
import { osCopy } from "@/lib/os-copy";

export function windowTitle(target: WindowTarget, locale: Locale): string {
  const t = copy[locale];
  const os = osCopy[locale];

  if (target.kind === "project") return t.projects.items[target.index]?.title ?? os.folders.projects;
  if (target.kind === "doc") {
    if (target.folder === "experience") return t.experience.items[target.index]?.role ?? os.folders.experience;
    if (target.folder === "education") return t.education.items[target.index]?.degree ?? os.folders.education;
    return t.skills.groups[target.index]?.title ?? os.folders.skills;
  }
  if (target.app === "files") return !target.folder || target.folder === "home" ? os.mac.home : os.folders[target.folder];
  if (target.app === "preview") return os.desktop.cv;
  return os.apps[target.app];
}
