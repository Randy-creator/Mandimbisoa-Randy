"use client";

import { useState } from "react";
import { useSite } from "@/components/providers";
import { osCopy } from "@/lib/os-copy";
import { DesktopItemIcon, desktopLabel } from "../desktop-icons";
import { desktopTarget, useDesktop, type DesktopItemId } from "../desktop-store";
import { TrashIcon } from "../icons";
import { useOs, type WindowState } from "../os-provider";
import { WindowFrame } from "../window-frame";

export function TrashApp({ win }: { win: WindowState }) {
  const { locale } = useSite();
  const os = useOs();
  const desktop = useDesktop();
  const copy = osCopy[locale];
  const [selected, setSelected] = useState<DesktopItemId | null>(null);

  const toolbar = desktop.trashed.length ? (
    <button
      type="button"
      onClick={() => desktop.putBack(desktop.trashed)}
      className="capsule h-8 px-3.5 text-[12px] font-medium hover:brightness-95"
    >
      {copy.mac.putBackAll}
    </button>
  ) : null;

  return (
    <WindowFrame win={win} title={copy.apps.trash} toolbar={toolbar}>
      {desktop.trashed.length ? (
        <ul className="scroll-area absolute inset-0 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] content-start gap-2 p-4">
          {desktop.trashed.map((id) => (
            <li key={id} className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelected(id)}
                onDoubleClick={() => os.open(desktopTarget(id))}
                className="flex w-full flex-col items-center gap-1.5 rounded-lg p-2 outline-none"
              >
                <span className={`grid size-20 place-items-center rounded-xl p-2 ${selected === id ? "bg-fg/10" : ""}`}>
                  <DesktopItemIcon id={id} />
                </span>
                <span className={`rounded-md px-1.5 text-[12px] ${selected === id ? "bg-accent text-white" : ""}`}>
                  {desktopLabel(id, locale)}
                </span>
              </button>
              <button type="button" onClick={() => desktop.putBack([id])} className="capsule h-6 px-2.5 text-[11px] hover:brightness-95">
                {copy.mac.putBack}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="absolute inset-0 grid place-items-center text-center text-muted">
          <div>
            <TrashIcon className="mx-auto size-20 opacity-70" />
            <p className="mt-3">{copy.mac.trashEmpty}</p>
          </div>
        </div>
      )}
    </WindowFrame>
  );
}
