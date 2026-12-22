"use client";

import { useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { useSite } from "@/components/providers";
import { profile } from "@/lib/content";
import { osCopy } from "@/lib/os-copy";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui";
import { centerOf, useOs } from "./os-provider";

const TIME_ZONE = "Indian/Antananarivo";
const DAY = 86_400_000;
const card = "liquid bg-glass-strong rounded-[24px] text-fg";

function subscribeSecond(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}

const readClock = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(new Date());

function useNow() {
  const raw = useSyncExternalStore(subscribeSecond, readClock, () => null);
  if (!raw) return null;
  const [date, time] = raw.split(", ");
  const [hours, minutes, seconds] = time.split(":");
  return { iso: date, hours, minutes, seconds };
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function isoWeek(date: Date) {
  const target = new Date(date);
  target.setDate(target.getDate() + 3 - ((target.getDay() + 6) % 7));
  const firstThursday = new Date(target.getFullYear(), 0, 4);
  return 1 + Math.round(((target.getTime() - firstThursday.getTime()) / DAY - 3 + ((firstThursday.getDay() + 6) % 7)) / 7);
}

function monthGrid(year: number, month: number) {
  const first = new Date(year, month, 1, 12);
  const offset = (first.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - offset + i, 12));
}

export function Calendar({ iso }: { iso: string }) {
  const { locale } = useSite();
  const copy = osCopy[locale].mac.calendar;
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const today = new Date(`${iso}T12:00:00`);
  const [selected, setSelected] = useState(today);
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth(), direction: 0 });

  const days = monthGrid(view.year, view.month);
  const weeks = Array.from({ length: 6 }, (_, i) => days.slice(i * 7, i * 7 + 7));
  const weekdays = days.slice(0, 7).map((day) => new Intl.DateTimeFormat(tag, { weekday: "narrow" }).format(day));
  const title = new Intl.DateTimeFormat(tag, { month: "long", year: "numeric" }).format(new Date(view.year, view.month, 1));
  const isCurrentMonth = view.year === today.getFullYear() && view.month === today.getMonth();
  const distance = Math.round((selected.getTime() - today.getTime()) / DAY);

  function shift(months: number) {
    const next = new Date(view.year, view.month + months, 1);
    setView({ year: next.getFullYear(), month: next.getMonth(), direction: Math.sign(months) });
  }

  function pick(day: Date) {
    setSelected(day);
    if (day.getMonth() !== view.month || day.getFullYear() !== view.year) {
      setView({ year: day.getFullYear(), month: day.getMonth(), direction: day > selected ? 1 : -1 });
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key in steps) {
      event.preventDefault();
      pick(new Date(selected.getFullYear(), selected.getMonth(), selected.getDate() + steps[event.key], 12));
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      pick(new Date(selected.getFullYear(), selected.getMonth() + (event.key === "PageUp" ? -1 : 1), selected.getDate(), 12));
    } else if (event.key === "Home") {
      event.preventDefault();
      pick(today);
    }
  }

  const iconButton =
    "grid size-7 place-items-center rounded-full transition duration-300 ease-(--ease-spring) hover:bg-hover active:scale-90";

  return (
    <div>
      <div className="flex items-center gap-1">
        <p className="flex-1 text-[14px] font-semibold first-letter:uppercase">{title}</p>
        {!isCurrentMonth || !sameDay(selected, today) ? (
          <button
            type="button"
            onClick={() => pick(today)}
            className="animate-pop h-7 rounded-full bg-accent/15 px-2.5 text-[11.5px] font-semibold text-accent transition hover:bg-accent/25"
          >
            {copy.today}
          </button>
        ) : null}
        <button type="button" onClick={() => shift(-1)} aria-label={copy.previous} className={iconButton}>
          <ChevronLeftIcon className="size-4" />
        </button>
        <button type="button" onClick={() => shift(1)} aria-label={copy.next} className={iconButton}>
          <ChevronRightIcon className="size-4" />
        </button>
      </div>

      <div
        role="grid"
        tabIndex={0}
        aria-label={title}
        onKeyDown={onKeyDown}
        className="mt-2 overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <div
          key={`${view.year}-${view.month}`}
          className="grid grid-cols-[22px_repeat(7,1fr)] gap-y-0.5 text-center text-[11.5px] tabular-nums"
          style={{ animation: view.direction ? `month-${view.direction > 0 ? "next" : "previous"} 460ms var(--ease-spring)` : undefined }}
        >
          <span className="text-[9.5px] leading-6 font-semibold text-muted/70">{copy.week}</span>
          {weekdays.map((day, i) => (
            <span key={i} className="leading-6 font-semibold text-muted">
              {day}
            </span>
          ))}
          {weeks.map((week) => (
            <div key={week[0].toISOString()} role="row" className="contents">
              <span className="text-[9.5px] leading-7 text-muted/60">{isoWeek(week[0])}</span>
              {week.map((day) => {
                const isToday = sameDay(day, today);
                const isSelected = sameDay(day, selected);
                const outside = day.getMonth() !== view.month;
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    role="gridcell"
                    tabIndex={-1}
                    aria-selected={isSelected}
                    aria-current={isToday ? "date" : undefined}
                    aria-label={new Intl.DateTimeFormat(tag, { dateStyle: "full" }).format(day)}
                    onClick={() => pick(day)}
                    className={`mx-auto grid size-7 place-items-center rounded-full transition-all duration-300 ease-(--ease-spring) hover:scale-110 ${
                      isToday
                        ? "bg-accent font-bold text-white shadow-[0_2px_8px_-2px_var(--accent)]"
                        : isSelected
                          ? "font-semibold ring-2 ring-accent ring-inset"
                          : outside
                            ? "text-muted/50 hover:bg-hover"
                            : "hover:bg-hover"
                    }`}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div
        key={selected.toISOString()}
        className="animate-pop mt-3 flex items-center justify-between gap-2 rounded-xl bg-fg/[0.05] px-3 py-2"
      >
        <span className="truncate text-[12px] font-medium first-letter:uppercase">
          {new Intl.DateTimeFormat(tag, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(selected)}
        </span>
        <span className="shrink-0 text-[11.5px] text-muted">{copy.relative(distance)}</span>
      </div>
    </div>
  );
}

export function ClockCalendarWidget() {
  const { locale } = useSite();
  const now = useNow();
  const tag = locale === "fr" ? "fr-FR" : "en-GB";

  if (!now) return <section className={`${card} h-[452px]`} />;

  return (
    <section className={`${card} p-4`} aria-label={osCopy[locale].mac.calendar.today}>
      <p className="flex items-baseline gap-1.5 tabular-nums">
        <span className="text-[44px] leading-none font-extralight tracking-tight">
          {now.hours}
          <span className="animate-[blink_2s_steps(1)_infinite]">:</span>
          {now.minutes}
        </span>
        <span className="text-[15px] font-light text-muted">{now.seconds}</span>
      </p>
      <p className="mt-1 mb-4 text-[12.5px] text-muted first-letter:uppercase">
        {new Intl.DateTimeFormat(tag, { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${now.iso}T12:00:00`))} ·{" "}
        {profile.city}
      </p>
      <Calendar key={now.iso} iso={now.iso} />
    </section>
  );
}

export function AvailabilityWidget() {
  const { t, locale } = useSite();
  const os = useOs();
  const copy = osCopy[locale];

  return (
    <section className={`${card} flex items-center gap-3 p-3.5`} aria-label={copy.mac.available}>
      <span className="relative flex size-2.5 shrink-0">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#28c840] opacity-60" />
        <span className="relative size-2.5 rounded-full bg-[#28c840]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] leading-snug font-semibold">{t.availability}</span>
        <span className="block truncate text-[11px] text-muted">{profile.location}</span>
      </span>
      <button
        type="button"
        onClick={(event) => os.open({ kind: "app", app: "mail" }, centerOf(event.currentTarget))}
        className="h-7 shrink-0 rounded-full bg-accent px-3 text-[12px] font-medium text-white shadow-sm transition duration-300 ease-(--ease-spring) hover:brightness-110 active:scale-90"
      >
        {copy.mac.writeMe}
      </button>
    </section>
  );
}

export function DesktopWidgets() {
  return (
    <aside className="fixed top-10 left-4 grid w-[300px] grid-cols-[minmax(0,1fr)] gap-3 max-lg:hidden [@media(max-height:640px)]:hidden">
      <ClockCalendarWidget />
      <AvailabilityWidget />
    </aside>
  );
}
