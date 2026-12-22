import { copy, type Locale, type ProjectImage } from "@/lib/content";
import type { FolderId, WindowTarget } from "@/lib/os";

export type FileKind = "project" | "doc" | "skills";

export type FileItem = {
  id: string;
  name: string;
  kind: FileKind;
  meta: string;
  thumb?: ProjectImage;
  target: WindowTarget;
};

export function folderItems(folder: FolderId, locale: Locale): FileItem[] {
  const t = copy[locale];

  switch (folder) {
    case "projects":
      return t.projects.items.map((project, index) => ({
        id: `project-${index}`,
        name: project.title,
        kind: "project",
        meta: project.context,
        thumb: project.screenshots?.[0] ?? project.image,
        target: { kind: "project", index },
      }));
    case "experience":
      return t.experience.items.map((job, index) => ({
        id: `experience-${index}`,
        name: job.role,
        kind: "doc",
        meta: job.period,
        target: { kind: "doc", folder, index },
      }));
    case "education":
      return t.education.items.map((item, index) => ({
        id: `education-${index}`,
        name: item.degree,
        kind: "doc",
        meta: item.period,
        target: { kind: "doc", folder, index },
      }));
    case "skills":
      return t.skills.groups.map((group, index) => ({
        id: `skills-${index}`,
        name: group.title,
        kind: "skills",
        meta: String(group.items.length),
        target: { kind: "doc", folder, index },
      }));
  }
}
