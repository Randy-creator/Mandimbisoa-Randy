"use client";

import { useMemo } from "react";
import { useSite } from "@/components/providers";
import { profile } from "@/lib/content";
import type { AppId, FolderId } from "@/lib/os";
import { osCopy } from "@/lib/os-copy";
import { useOs, type Point } from "./os-provider";

export function useActions() {
  const { locale } = useSite();
  const os = useOs();
  const copy = osCopy[locale];

  return useMemo(
    () => ({
      copy,
      openApp: (app: AppId, origin: Point | null = null) => os.open({ kind: "app", app }, origin),
      openFolder: (folder: FolderId, origin: Point | null = null) => os.open({ kind: "app", app: "files", folder }, origin),
      downloadCv: () => {
        const link = document.createElement("a");
        link.href = profile.cv.href;
        link.download = profile.cv.filename;
        link.click();
      },
    }),
    [copy, os],
  );
}
