"use client";

import { useSite } from "@/components/providers";
import { profile } from "@/lib/content";
import { osCopy } from "@/lib/os-copy";
import { ArrowUpRightIcon, DownloadIcon } from "@/components/ui";
import type { WindowState } from "../os-provider";
import { WindowFrame } from "../window-frame";
import { ToolbarButton, ToolbarGroup } from "./sidebar";

export function PreviewApp({ win }: { win: WindowState }) {
  const { locale } = useSite();
  const copy = osCopy[locale];

  const toolbar = (
    <ToolbarGroup>
      <ToolbarButton label={copy.preview.open} onClick={() => window.open(profile.cv.href, "_blank", "noopener")}>
        <ArrowUpRightIcon className="size-4" />
      </ToolbarButton>
      <a
        href={profile.cv.href}
        download={profile.cv.filename}
        aria-label={copy.preview.download}
        title={copy.preview.download}
        className="grid h-7 min-w-8 place-items-center rounded-full px-2 text-fg/75 hover:bg-hover hover:text-fg"
      >
        <DownloadIcon className="size-4" />
      </a>
    </ToolbarGroup>
  );

  return (
    <WindowFrame win={win} title={copy.desktop.cv} toolbar={toolbar}>
      <object
        data={`${profile.cv.href}#view=FitH`}
        type="application/pdf"
        aria-label={copy.desktop.cv}
        className="absolute inset-0 size-full bg-neutral-500/30"
      >
        <div className="grid h-full place-items-center p-8 text-center">
          <div>
            <p className="text-muted">{copy.preview.fallback}</p>
            <a
              href={profile.cv.href}
              download={profile.cv.filename}
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 font-medium text-white"
            >
              <DownloadIcon className="size-4" />
              {copy.preview.download}
            </a>
          </div>
        </div>
      </object>
    </WindowFrame>
  );
}
