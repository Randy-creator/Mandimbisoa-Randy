"use client";

import { useEffect, useRef, type DragEvent } from "react";
import type { WindowTarget } from "@/lib/os";
import type { DesktopItemId } from "./desktop-store";
import type { Point } from "./os-provider";

export type DragPayload = {
  name: string;
  target: WindowTarget;
  desktopIds?: DesktopItemId[];
  grab?: Point;
};

const SPRING_DELAY = 700;

let current: DragPayload | null = null;

export function beginDrag(event: DragEvent, payload: DragPayload) {
  current = payload;
  event.dataTransfer.effectAllowed = "copyMove";
  event.dataTransfer.setData("text/plain", payload.name);
}

export function activeDrag() {
  return current;
}

export function endDrag() {
  current = null;
}

export function useSpringLoad(onSpring: () => void) {
  const timer = useRef<number | null>(null);
  const callback = useRef(onSpring);

  useEffect(() => {
    callback.current = onSpring;
  });

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const cancel = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };

  return {
    onDragEnter: () => {
      if (!current || timer.current) return;
      timer.current = window.setTimeout(() => {
        timer.current = null;
        callback.current();
      }, SPRING_DELAY);
    },
    onDragLeave: cancel,
    onDrop: cancel,
  };
}
