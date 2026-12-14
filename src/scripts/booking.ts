// Booking a call with the team: shared by the /start form and the /meeting
// page. The app answers on its public API (booking slots, leads, meetings).
// Times come from the API as UTC start times and are shown in the visitor's
// own time zone.
//
// PUBLIC_API_BASE overrides the API for a local run, for example
//   PUBLIC_API_BASE=http://localhost:3000/api/v1/public npm run dev

export const API_BASE: string =
  (import.meta.env.PUBLIC_API_BASE as string | undefined)?.replace(/\/+$/, "") ||
  "https://api.adfunnl.com/api/v1/public";

export type Locale = "en" | "ar";

export interface SlotsReply {
  slots: string[];
  whatsapp: boolean;
}

/** The offered slots, or null when the request fails or takes too long. */
export async function fetchSlots(timeoutMs = 8000): Promise<SlotsReply | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}/booking_slots`, { signal: ctrl.signal });
    if (!res.ok) return null;
    const body = await res.json();
    if (!Array.isArray(body?.slots)) return null;
    return { slots: validSlots(body.slots), whatsapp: body.whatsapp === true };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Only the entries that are times, whatever the reply held. */
export function validSlots(list: unknown): string[] {
  return Array.isArray(list) ? list.filter((s): s is string => typeof s === "string" && !Number.isNaN(Date.parse(s))) : [];
}

export function browserZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** "Africa/Cairo" -> "Cairo", "America/Argentina/Buenos_Aires" -> "Buenos Aires". */
export function zoneCity(zone: string): string {
  return (zone.split("/").pop() ?? zone).replace(/_/g, " ");
}

// Latin digits in both languages, as the rest of the site writes numbers.
const intlLocale = (locale: Locale) => (locale === "ar" ? "ar-u-nu-latn" : "en-GB");

/** A key for the visitor's local calendar day, for grouping slots by day. */
function dayKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function dayLabel(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { weekday: "short", day: "numeric", month: "short" }).format(date);
}

export function timeLabel(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { hour: "numeric", minute: "2-digit", hour12: true }).format(date);
}

/** "Tue 16 Dec, 2:00 pm" in the visitor's zone. */
export function whenLabel(iso: string, locale: Locale): string {
  const d = new Date(iso);
  return `${dayLabel(d, locale)}${locale === "ar" ? "، " : ", "}${timeLabel(d, locale)}`;
}

// ── The picker: day chips, then that day's times ─────────────────────────
// Used by the /meeting page's reschedule view. Markup it expects inside `root`:
//   [data-slot-days]   where the day chips go
//   [data-slot-times]  where the time chips go
//   [data-slot-zone]   "Times in {zone}", with {zone} filled in here
// Chips are buttons with aria-pressed, so they work from the keyboard. Picking
// one updates the chips in place, so focus stays on the chip just pressed.

const CHIP =
  "rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[14px] font-medium text-zinc-700 transition hover:border-brand-300 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 " +
  "aria-pressed:border-brand-500 aria-pressed:bg-brand-50 aria-pressed:text-brand-800 aria-pressed:ring-2 aria-pressed:ring-brand-200";

export interface SlotPicker {
  /** Show these slots (keeps the picked day when it still has times). */
  setSlots(slots: string[]): void;
  /** The picked slot's ISO start time, or null. */
  selected(): string | null;
}

export function createSlotPicker(root: HTMLElement, locale: Locale, onChange: (slot: string | null) => void): SlotPicker {
  const daysEl = root.querySelector<HTMLElement>("[data-slot-days]")!;
  const timesEl = root.querySelector<HTMLElement>("[data-slot-times]")!;
  const zoneEl = root.querySelector<HTMLElement>("[data-slot-zone]");
  if (zoneEl) zoneEl.textContent = (zoneEl.dataset.template ?? "{zone}").replace("{zone}", zoneCity(browserZone()));

  let byDay = new Map<string, string[]>();
  let day: string | null = null;
  let slot: string | null = null;

  const chip = (text: string, pressed: boolean, onClick: () => void) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = CHIP;
    b.textContent = text;
    b.setAttribute("aria-pressed", String(pressed));
    b.addEventListener("click", onClick);
    return b;
  };

  const press = (el: HTMLElement, value: string | null) =>
    el.querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));

  function renderTimes() {
    timesEl.replaceChildren(
      ...(day ? byDay.get(day) ?? [] : []).map((iso) => {
        const b = chip(timeLabel(new Date(iso), locale), iso === slot, () => {
          slot = iso;
          press(timesEl, slot);
          onChange(slot);
        });
        b.dataset.value = iso;
        return b;
      }),
    );
    timesEl.classList.toggle("hidden", !day);
  }

  function renderDays() {
    daysEl.replaceChildren(
      ...[...byDay.keys()].map((key) => {
        const b = chip(dayLabel(new Date(byDay.get(key)![0]), locale), key === day, () => {
          if (day === key) return;
          day = key;
          slot = null;
          press(daysEl, day);
          renderTimes();
          onChange(null);
        });
        b.dataset.value = key;
        return b;
      }),
    );
  }

  return {
    setSlots(slots) {
      slots = validSlots(slots);
      byDay = new Map();
      [...slots].sort().forEach((iso) => {
        const key = dayKey(new Date(iso));
        byDay.set(key, [...(byDay.get(key) ?? []), iso]);
      });
      if (!day || !byDay.has(day)) day = byDay.keys().next().value ?? null;
      if (slot && !slots.includes(slot)) slot = null;
      renderDays();
      renderTimes();
      onChange(slot);
    },
    selected: () => slot,
  };
}

// ── The calendar: a month grid of days, then the picked day's times ─────
// Used by /start's second step. Markup it expects inside `root`:
//   [data-cal-prev] [data-cal-next]  month arrows (buttons)
//   [data-cal-month]                 the month's name
//   [data-cal-head]                  the weekday header row (a <tr>)
//   [data-cal-body]                  the weeks (a <tbody>)
//   [data-slot-times]                where the time buttons go
//   [data-slot-zone]                 "Times in {zone}", with {zone} filled in here
// and on `root` itself: data-today, the word read out after today's date.
//
// Weeks start on Sunday in both languages. Only days with at least one free
// time can be pressed; the others are aria-disabled and out of the Tab order.
// The arrows reach only the months that hold the offered window (today to two
// weeks on, or the last offered time if later). Picking a day or a time
// updates the buttons in place, so focus stays on the one just pressed.

const DAY_BASE = "relative mx-auto flex h-10 w-full max-w-[2.75rem] items-center justify-center rounded-xl text-[14px] tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300";
const DAY_OPEN =
  `${DAY_BASE} border border-brand-200 bg-white font-semibold text-brand-800 hover:border-brand-400 ` +
  "aria-pressed:border-brand-600 aria-pressed:bg-brand-600 aria-pressed:text-white aria-pressed:shadow-md aria-pressed:shadow-brand-200";
const DAY_SHUT = `${DAY_BASE} cursor-default text-zinc-300`;
const TIME =
  "w-full rounded-xl border border-zinc-200 bg-white px-2 py-2 text-[14px] font-medium tabular-nums text-zinc-700 transition hover:border-brand-300 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 " +
  "aria-pressed:border-brand-500 aria-pressed:bg-brand-50 aria-pressed:text-brand-800 aria-pressed:ring-2 aria-pressed:ring-brand-200";

/** The visitor's local calendar day, "2026-12-16". */
function localKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();

export interface SlotCalendar {
  /** Show these slots (keeps the picked day and time when they still exist). */
  setSlots(slots: string[]): void;
  /** The picked slot's ISO start time, or null. */
  selected(): string | null;
  /** Focus the picked day, or the first day with a time. */
  focusDay(): void;
}

export function createSlotCalendar(root: HTMLElement, locale: Locale, onChange: (slot: string | null) => void): SlotCalendar {
  const prevBtn = root.querySelector<HTMLButtonElement>("[data-cal-prev]")!;
  const nextBtn = root.querySelector<HTMLButtonElement>("[data-cal-next]")!;
  const monthEl = root.querySelector<HTMLElement>("[data-cal-month]")!;
  const headEl = root.querySelector<HTMLElement>("[data-cal-head]")!;
  const bodyEl = root.querySelector<HTMLElement>("[data-cal-body]")!;
  const timesEl = root.querySelector<HTMLElement>("[data-slot-times]")!;
  const zoneEl = root.querySelector<HTMLElement>("[data-slot-zone]");
  if (zoneEl) zoneEl.textContent = (zoneEl.dataset.template ?? "{zone}").replace("{zone}", zoneCity(browserZone()));
  const todayLabel = root.dataset.today ?? "";
  const loc = intlLocale(locale);

  // Weekday header, Sunday first. 7 January 2024 was a Sunday.
  const short = new Intl.DateTimeFormat(loc, { weekday: locale === "ar" ? "narrow" : "short" });
  const long = new Intl.DateTimeFormat(loc, { weekday: "long" });
  headEl.replaceChildren(
    ...Array.from({ length: 7 }, (_, i) => {
      const d = new Date(2024, 0, 7 + i);
      const th = document.createElement("th");
      th.scope = "col";
      th.abbr = long.format(d);
      th.className = "pb-1 text-center text-[11px] font-semibold uppercase tracking-wide text-zinc-400";
      th.textContent = short.format(d);
      return th;
    }),
  );

  const monthName = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" });
  const fullDate = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const dayNum = new Intl.DateTimeFormat(loc, { day: "numeric" });

  let byDay = new Map<string, string[]>();
  let day: string | null = null;
  let slot: string | null = null;
  let view = monthIndex(new Date());
  let minView = view;
  let maxView = view;

  const setArrow = (btn: HTMLButtonElement, off: boolean) => {
    // aria-disabled, not disabled, so focus stays on the arrow at the edge.
    btn.setAttribute("aria-disabled", String(off));
    btn.classList.toggle("opacity-30", off);
    btn.classList.toggle("cursor-default", off);
  };

  function renderMonth() {
    const year = Math.floor(view / 12);
    const month = view % 12;
    monthEl.textContent = monthName.format(new Date(year, month, 1));
    setArrow(prevBtn, view <= minView);
    setArrow(nextBtn, view >= maxView);
    const lead = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();
    const todayKey = localKey(new Date());
    const rows: HTMLTableRowElement[] = [];
    let row = document.createElement("tr");
    for (let i = 0; i < lead; i++) row.append(document.createElement("td"));
    for (let n = 1; n <= count; n++) {
      const date = new Date(year, month, n);
      const key = localKey(date);
      const open = byDay.has(key);
      const td = document.createElement("td");
      td.className = "p-0.5";
      const b = document.createElement("button");
      b.type = "button";
      b.className = open ? DAY_OPEN : DAY_SHUT;
      b.dataset.value = key;
      b.textContent = dayNum.format(date);
      const isToday = key === todayKey;
      b.setAttribute("aria-label", `${fullDate.format(date)}${isToday && todayLabel ? `, ${todayLabel}` : ""}`);
      if (isToday) {
        b.setAttribute("aria-current", "date");
        const dot = document.createElement("span");
        dot.setAttribute("aria-hidden", "true");
        dot.className = "absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-current";
        b.append(dot);
        if (!open) b.classList.add("font-semibold", "text-zinc-500");
      }
      if (open) {
        b.setAttribute("aria-pressed", String(key === day));
        b.addEventListener("click", () => pickDay(key));
      } else {
        b.setAttribute("aria-disabled", "true");
        b.tabIndex = -1;
      }
      td.append(b);
      row.append(td);
      if (row.children.length === 7) { rows.push(row); row = document.createElement("tr"); }
    }
    if (row.children.length) {
      while (row.children.length < 7) row.append(document.createElement("td"));
      rows.push(row);
    }
    bodyEl.replaceChildren(...rows);
  }

  function pickDay(key: string) {
    if (day === key) return;
    day = key;
    slot = null;
    bodyEl.querySelectorAll<HTMLButtonElement>("button[aria-pressed]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === day)));
    renderTimes();
    onChange(null);
  }

  function renderTimes() {
    timesEl.replaceChildren(
      ...(day ? byDay.get(day) ?? [] : []).map((iso) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = TIME;
        b.dataset.value = iso;
        b.textContent = timeLabel(new Date(iso), locale);
        b.setAttribute("aria-pressed", String(iso === slot));
        b.addEventListener("click", () => {
          slot = iso;
          timesEl.querySelectorAll<HTMLButtonElement>("button").forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.value === slot)));
          onChange(slot);
        });
        return b;
      }),
    );
  }

  const go = (step: number) => {
    const to = view + step;
    if (to < minView || to > maxView) return;
    view = to;
    renderMonth();
  };
  prevBtn.addEventListener("click", () => go(-1));
  nextBtn.addEventListener("click", () => go(1));

  return {
    setSlots(slots) {
      slots = [...validSlots(slots)].sort();
      byDay = new Map();
      slots.forEach((iso) => {
        const key = localKey(new Date(iso));
        byDay.set(key, [...(byDay.get(key) ?? []), iso]);
      });
      const now = new Date();
      const windowEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14);
      const last = slots.length ? new Date(slots[slots.length - 1]) : now;
      minView = monthIndex(now);
      maxView = Math.max(monthIndex(windowEnd), monthIndex(last));
      // A day the arrows can reach: one before this month (a time zone edge)
      // would be picked but out of sight.
      const reachable = (key: string) => {
        const [y, m] = key.split("-").map(Number);
        return y * 12 + (m - 1) >= minView;
      };
      if (!day || !byDay.has(day) || !reachable(day)) {
        const keys = [...byDay.keys()];
        day = keys.find(reachable) ?? keys[0] ?? null;
        slot = null;
      }
      if (slot && !slots.includes(slot)) slot = null;
      if (day) {
        const [y, m] = day.split("-").map(Number);
        view = y * 12 + (m - 1);
      }
      view = Math.min(Math.max(view, minView), maxView);
      renderMonth();
      renderTimes();
      onChange(slot);
    },
    selected: () => slot,
    focusDay() {
      const days = [...bodyEl.querySelectorAll<HTMLButtonElement>("button[aria-pressed]")];
      (days.find((b) => b.getAttribute("aria-pressed") === "true") ?? days[0])?.focus();
    },
  };
}
