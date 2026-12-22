"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSite } from "@/components/providers";
import { osCopy } from "@/lib/os-copy";
import { exposeLayout } from "./mission-control";
import { centerOf, MENU_BAR_HEIGHT, tileBounds, useOs, type Bounds, type Point, type Tile, type WindowState } from "./os-provider";

const MIN_WIDTH = 360;
const MIN_HEIGHT = 240;
const EDGE = 6;
const CORNER = 80;
const MOBILE_QUERY = "(max-width: 767px)";
const HOVER_DELAY = 450;

type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const edges: { edge: Edge; className: string }[] = [
  { edge: "n", className: "inset-x-4 top-0 h-1.5 cursor-ns-resize" },
  { edge: "s", className: "inset-x-4 bottom-0 h-1.5 cursor-ns-resize" },
  { edge: "e", className: "inset-y-4 right-0 w-1.5 cursor-ew-resize" },
  { edge: "w", className: "inset-y-4 left-0 w-1.5 cursor-ew-resize" },
  { edge: "ne", className: "top-0 right-0 size-4 cursor-nesw-resize" },
  { edge: "nw", className: "top-0 left-0 size-4 cursor-nwse-resize" },
  { edge: "se", className: "right-0 bottom-0 size-4 cursor-nwse-resize" },
  { edge: "sw", className: "bottom-0 left-0 size-4 cursor-nesw-resize" },
];

type WindowFrameProps = {
  win: WindowState;
  title: string;
  sidebar?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
};

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function travel(element: HTMLElement, to: Point) {
  const rect = element.getBoundingClientRect();
  return { x: to.x - (rect.left + rect.width / 2), y: to.y - (rect.top + rect.height / 2) };
}

function snapZone(x: number, y: number): Tile | null {
  const atLeft = x <= EDGE;
  const atRight = x >= innerWidth - EDGE;
  const nearTop = y <= MENU_BAR_HEIGHT + CORNER;
  const nearBottom = y >= innerHeight - CORNER;
  if (atLeft) return nearTop ? "top-left" : nearBottom ? "bottom-left" : "left";
  if (atRight) return nearTop ? "top-right" : nearBottom ? "bottom-right" : "right";
  if (y <= MENU_BAR_HEIGHT + 2) return "fill";
  return null;
}

const layouts: { label: "halves" | "quarters" | "fill"; className: string; zones: Tile[] }[] = [
  { label: "halves", className: "grid-cols-2", zones: ["left", "right"] },
  { label: "quarters", className: "grid-cols-2 grid-rows-2", zones: ["top-left", "top-right", "bottom-left", "bottom-right"] },
  { label: "fill", className: "grid-cols-1", zones: ["fill"] },
];

function readEase(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function Lights({ win, active, onClose, onMinimize }: { win: WindowState; active: boolean; onClose: () => void; onMinimize: () => void }) {
  const os = useOs();
  const { locale } = useSite();
  const copy = osCopy[locale];
  const [menu, setMenu] = useState<Point | null>(null);
  const timer = useRef<number | null>(null);

  const lights = [
    { label: copy.window.close, color: "#ff5f57", glyph: "M4 4l4 4M8 4l-4 4", onClick: onClose },
    { label: copy.window.minimize, color: "#febc2e", glyph: "M3 6h6", onClick: onMinimize },
    { label: copy.window.maximize, color: "#28c840", glyph: "M3.5 7.5v-4h4M8.5 4.5v4h-4", onClick: () => os.toggleMaximize(win.id) },
  ];

  function hover(element: HTMLElement) {
    timer.current = window.setTimeout(() => {
      const rect = element.getBoundingClientRect();
      setMenu({ x: rect.left - 8, y: rect.bottom + 6 });
    }, HOVER_DELAY);
  }

  function leave() {
    if (timer.current) window.clearTimeout(timer.current);
  }

  const labels: Partial<Record<Tile, string>> = {
    left: copy.mac.tile.left,
    right: copy.mac.tile.right,
    fill: copy.mac.tile.fill,
  };

  return (
    <div className="group/lights flex items-center gap-2" onPointerLeave={leave}>
      {lights.map((light, i) => (
        <button
          key={light.label}
          type="button"
          aria-label={light.label}
          onClick={light.onClick}
          onPointerEnter={i === 2 ? (event) => hover(event.currentTarget) : undefined}
          style={{ "--light": light.color } as CSSProperties}
          className={`grid size-[13px] place-items-center rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.18)] group-hover/lights:bg-(--light) ${active ? "bg-(--light)" : "bg-fg/20"}`}
        >
          <svg viewBox="0 0 12 12" aria-hidden className="size-2 opacity-0 group-hover/lights:opacity-100">
            <path d={light.glyph} stroke="rgb(0 0 0 / 0.6)" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          </svg>
        </button>
      ))}
      {menu
        ? createPortal(
            <div
              role="menu"
              aria-label={copy.window.maximize}
              onPointerLeave={() => setMenu(null)}
              className="glass animate-pop fixed z-[300] w-64 rounded-2xl border border-line bg-popover p-3 text-[13px] text-fg shadow-2xl"
              style={{ left: menu.x, top: menu.y }}
            >
              <p className="mb-2 px-1 text-[11px] font-semibold text-muted">{copy.mac.snapLayouts}</p>
              <div className="grid grid-cols-3 gap-2">
                {layouts.map((layout) => (
                  <div key={layout.label} className={`grid aspect-[16/11] gap-[3px] rounded-lg bg-fg/[0.06] p-[3px] ${layout.className}`}>
                    {layout.zones.map((zone) => (
                      <button
                        key={zone}
                        type="button"
                        role="menuitem"
                        aria-label={labels[zone] ?? zone}
                        title={labels[zone]}
                        onClick={() => {
                          setMenu(null);
                          os.tile(win.id, zone);
                        }}
                        className="rounded-[5px] bg-fg/15 transition-colors duration-200 hover:bg-accent"
                      />
                    ))}
                  </div>
                ))}
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenu(null);
                  os.tile(win.id, "center");
                }}
                className="mt-2 w-full rounded-md px-2 py-1 text-left transition-colors hover:bg-accent hover:text-white"
              >
                {copy.mac.tile.center}
              </button>
              {win.saved ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(null);
                    os.untile(win.id);
                  }}
                  className="mt-1 w-full rounded-md px-2 py-1 text-left hover:bg-accent hover:text-white"
                >
                  {copy.mac.tile.restore}
                </button>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export function WindowFrame({ win, title, sidebar, toolbar, children }: WindowFrameProps) {
  const os = useOs();
  const frame = useRef<HTMLElement>(null);
  const [interacting, setInteracting] = useState(false);
  const [preview, setPreview] = useState<Bounds | null>(null);
  const active = os.activeId === win.id && !os.expose;
  const slot = os.expose ? exposeLayout(os.windows).get(win.id) : undefined;

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element || reducedMotion()) return;
    const from = win.origin ? travel(element, win.origin) : null;
    element.animate(
      [
        {
          opacity: 0,
          transform: from ? `translate(${from.x}px, ${from.y}px) scale(0.1)` : "scale(0.92) translateY(10px)",
          filter: "blur(6px)",
        },
        { opacity: 1, offset: 0.35, filter: "blur(0)" },
        { opacity: 1, transform: "none", filter: "blur(0)" },
      ],
      { duration: from ? 620 : 460, easing: readEase("--ease-spring", "cubic-bezier(0.16, 1, 0.3, 1)") },
    );
  }, [win.launch, win.origin]);

  useEffect(() => {
    const element = frame.current;
    if (!active || !element || element.contains(document.activeElement)) return;
    (element.querySelector<HTMLElement>("[data-autofocus]") ?? element).focus({ preventScroll: true });
  }, [active]);

  function animateOut(kind: "close" | "minimize") {
    const element = frame.current;
    if (!element || reducedMotion()) {
      if (kind === "close") os.close(win.id);
      else os.minimize(win.id);
      return;
    }
    if (kind === "close") {
      element
        .animate(
          [
            { opacity: 1, transform: "none", filter: "blur(0)" },
            { opacity: 0, transform: "scale(0.9) translateY(8px)", filter: "blur(4px)" },
          ],
          { duration: 240, easing: "cubic-bezier(0.4, 0, 0.7, 0.2)", fill: "forwards" },
        )
        .finished.then(() => os.close(win.id));
      return;
    }
    const end = document.querySelector("[data-dock-end]");
    const target = end?.getBoundingClientRect().width ? centerOf(end)! : { x: innerWidth / 2, y: innerHeight };
    const { x, y } = travel(element, target);
    element
      .animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 1, transform: `translate(${x * 0.12}px, ${y * 0.22}px) scale(0.86, 0.78)`, offset: 0.25 },
          { opacity: 0.85, transform: `translate(${x * 0.5}px, ${y * 0.62}px) scale(0.5, 0.36)`, offset: 0.6 },
          { opacity: 0, transform: `translate(${x}px, ${y}px) scale(0.06)` },
        ],
        { duration: 560, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" },
      )
      .finished.then((animation) => {
        os.minimize(win.id);
        animation.cancel();
      });
  }

  function track(onMove: (e: globalThis.PointerEvent) => void, onUp: () => void) {
    setInteracting(true);
    const up = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", up);
      setInteracting(false);
      onUp();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", up);
  }

  function startDrag(event: PointerEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    if (os.expose || !target.closest("[data-drag]") || target.closest("button, input, textarea, a, select")) return;
    if (window.matchMedia(MOBILE_QUERY).matches || event.button !== 0) return;
    const element = frame.current;
    if (!element) return;

    const start = { x: event.clientX, y: event.clientY };
    const size = win.saved && win.tile ? win.saved : win;
    const ratio = (start.x - win.x) / win.width;
    const origin: Bounds = {
      width: size.width,
      height: size.height,
      x: win.tile ? start.x - ratio * size.width : win.x,
      y: win.y,
    };
    let next = origin;
    let zone: Tile | null = null;
    let moved = false;

    track(
      (e) => {
        if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 3) return;
        moved = true;
        next = {
          ...origin,
          x: Math.min(Math.max(origin.x + e.clientX - start.x, 80 - origin.width), innerWidth - 80),
          y: Math.min(Math.max(origin.y + e.clientY - start.y, MENU_BAR_HEIGHT), innerHeight - 60),
        };
        Object.assign(element.style, {
          left: `${next.x}px`,
          top: `${next.y}px`,
          width: `${next.width}px`,
          height: `${next.height}px`,
        });
        const nextZone = snapZone(e.clientX, e.clientY);
        if (nextZone !== zone) {
          zone = nextZone;
          setPreview(zone ? tileBounds(zone, next) : null);
        }
      },
      () => {
        setPreview(null);
        if (!moved) return;
        if (zone) {
          os.setBounds(win.id, next);
          os.tile(win.id, zone);
        } else {
          os.setBounds(win.id, next);
        }
      },
    );
  }

  function startResize(edge: Edge, event: PointerEvent<HTMLDivElement>) {
    event.stopPropagation();
    const element = frame.current;
    if (!element) return;
    const start = { x: event.clientX, y: event.clientY };
    const origin: Bounds = { x: win.x, y: win.y, width: win.width, height: win.height };
    let next = origin;

    track(
      (e) => {
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        next = { ...origin };
        if (edge.includes("e")) next.width = Math.max(MIN_WIDTH, origin.width + dx);
        if (edge.includes("s")) next.height = Math.max(MIN_HEIGHT, origin.height + dy);
        if (edge.includes("w")) {
          next.width = Math.max(MIN_WIDTH, origin.width - dx);
          next.x = origin.x + origin.width - next.width;
        }
        if (edge.includes("n")) {
          next.height = Math.max(MIN_HEIGHT, origin.height - dy);
          next.y = Math.max(MENU_BAR_HEIGHT, origin.y + origin.height - next.height);
          next.height = origin.y + origin.height - next.y;
        }
        Object.assign(element.style, {
          left: `${next.x}px`,
          top: `${next.y}px`,
          width: `${next.width}px`,
          height: `${next.height}px`,
        });
      },
      () => os.setBounds(win.id, next),
    );
  }

  const lights = <Lights win={win} active={active} onClose={() => animateOut("close")} onMinimize={() => animateOut("minimize")} />;

  return (
    <section
      ref={frame}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      hidden={win.minimized}
      onPointerDownCapture={(event) => {
        if (os.expose) {
          event.stopPropagation();
          event.preventDefault();
          os.focus(win.id);
          os.setExpose(false);
          return;
        }
        os.focus(win.id);
      }}
      onClickCapture={(event) => os.expose && event.stopPropagation()}
      onPointerDown={startDrag}
      onDoubleClick={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("[data-drag]") && !target.closest("button, input, a")) os.toggleMaximize(win.id);
      }}
      className={`glass window-shadow absolute flex overflow-hidden rounded-(--radius-window) bg-content outline-none max-md:!top-7 max-md:!left-0 max-md:!h-[calc(100dvh-28px-84px)] max-md:!w-full max-md:!transform-none max-md:rounded-none ${
        interacting ? "" : "transition-[left,top,width,height,transform] duration-[560ms] ease-(--ease-soft) will-change-transform"
      } ${slot ? "cursor-pointer hover:ring-4 hover:ring-accent/70 [&_*]:pointer-events-none" : ""}`}
      style={{
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: slot ? 100 + win.z : win.z + 10,
        transform: slot ? `translate(${slot.dx}px, ${slot.dy}px) scale(${slot.scale})` : undefined,
      }}
    >
      {sidebar ? (
        <aside className="liquid m-2 mr-0 flex w-52 shrink-0 flex-col rounded-[12px] bg-sidebar max-sm:hidden">
          <div data-drag className="flex h-11 shrink-0 items-center px-3.5">
            {lights}
          </div>
          <div className="scroll-area flex-1 px-2 pb-3">{sidebar}</div>
        </aside>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header data-drag className="relative flex h-[52px] shrink-0 items-center gap-3 px-4">
          <div className={sidebar ? "sm:hidden" : ""}>{lights}</div>
          <h2
            className={`truncate font-semibold ${active ? "text-fg" : "text-muted"} ${
              sidebar ? "text-[15px]" : "pointer-events-none absolute inset-x-32 text-center text-[13px]"
            }`}
          >
            {title}
          </h2>
          {toolbar ? <div className="ml-auto flex items-center gap-2">{toolbar}</div> : null}
        </header>
        <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
      </div>

      {win.tile === "fill" || slot
        ? null
        : edges.map(({ edge, className }) => (
            <div key={edge} onPointerDown={(event) => startResize(edge, event)} className={`absolute max-md:hidden ${className}`} />
          ))}

      {preview
        ? createPortal(
            <div
              aria-hidden
              className="snap-preview liquid pointer-events-none fixed z-[5] rounded-(--radius-window) bg-white/20"
              style={{ left: preview.x, top: preview.y, width: preview.width, height: preview.height }}
            />,
            document.body,
          )
        : null}
    </section>
  );
}
