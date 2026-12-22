"use client";

import { useEffect } from "react";
import { CloseIcon } from "@/components/ui";
import { AppIcon } from "./icons";
import { useOs, type Notice } from "./os-provider";

const LIFETIME = 7000;

function Toast({ notice, dismiss }: { notice: Notice; dismiss: (id: number) => void }) {
  const { id } = notice;

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(id), LIFETIME);
    return () => window.clearTimeout(timer);
  }, [dismiss, id]);

  const onDismiss = () => dismiss(id);

  return (
    <li
      role="status"
      className="glass group relative flex w-[340px] max-w-[calc(100vw-24px)] gap-3 rounded-2xl border border-line bg-popover p-3 shadow-xl [animation:notice-in_420ms_var(--ease-out-expo)]"
    >
      <AppIcon app="mail" className="size-9 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{notice.title}</p>
        <p className="text-muted">{notice.body}</p>
        {notice.action ? (
          <button
            type="button"
            onClick={() => {
              notice.action?.run();
              onDismiss();
            }}
            className="mt-2 rounded-md bg-fg/10 px-3 py-1 font-medium hover:bg-fg/15"
          >
            {notice.action.label}
          </button>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="×"
        onClick={onDismiss}
        className="absolute -top-2 -left-2 grid size-5 place-items-center rounded-full border border-line bg-popover opacity-0 shadow group-hover:opacity-100 focus-visible:opacity-100"
      >
        <CloseIcon className="size-3" />
      </button>
    </li>
  );
}

export function Notifications() {
  const { notices, dismiss } = useOs();

  return (
    <ol aria-live="polite" className="fixed top-9 right-3 z-[65] flex flex-col gap-2">
      {notices.map((notice) => (
        <Toast key={notice.id} notice={notice} dismiss={dismiss} />
      ))}
    </ol>
  );
}
