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
// Markup it expects inside `root` (both pages render it the same way):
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
