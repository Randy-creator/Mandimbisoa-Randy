"use client";

import { useEffect } from "react";
import { useSite } from "@/components/providers";
import { osCopy } from "@/lib/os-copy";

const DURATION = 1600;

export const RESTART_EVENT = "mr:restart";

export function BootScreen({ onDone }: { onDone: () => void }) {
  const { locale } = useSite();

  useEffect(() => {
    const timer = window.setTimeout(onDone, DURATION + 500);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      role="progressbar"
      aria-label={osCopy[locale].boot}
      className="fixed inset-0 z-[100] grid place-items-center bg-black text-white"
      style={{ animation: `fade-out 450ms ease ${DURATION}ms forwards` }}
    >
      <div className="flex flex-col items-center gap-10">
        <span className="text-[64px] leading-none font-black tracking-tighter">R.</span>
        <span className="h-1 w-44 overflow-hidden rounded-full bg-white/20">
          <span
            className="block h-full origin-left rounded-full bg-white"
            style={{ animation: `boot-progress ${DURATION - 200}ms cubic-bezier(0.65, 0, 0.35, 1)` }}
          />
        </span>
      </div>
    </div>
  );
}
