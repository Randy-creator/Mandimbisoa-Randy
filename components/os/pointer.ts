"use client";

import { useSyncExternalStore } from "react";

export function isCoarsePointer() {
  return window.matchMedia("(pointer: coarse)").matches;
}

function subscribeResize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

const readSize = () => `${innerWidth}x${innerHeight}`;

export function useViewport() {
  const size = useSyncExternalStore(subscribeResize, readSize, () => null);
  return size !== null;
}
