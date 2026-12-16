// Fill only after the release owner confirms both the day and time.
// startsAt must be ISO 8601 with Z or an explicit ±HH:MM offset.
export const premiere = { startsAt: "", url: "", leadInSeconds: 0 };

const runtimeMs = 250_000;

export function getSchedule(iso: string, nowMs: number, leadInSeconds = 0) {
  const match = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/.exec(iso);
  const start = Date.parse(iso);
  if (!Number.isSafeInteger(leadInSeconds) || leadInSeconds < 0 || leadInSeconds > 86400 || !match || !Number.isFinite(start) || new Date(match[1]).toISOString().slice(0, 10) !== match[1]) {
    return { state: "unconfirmed" } as const;
  }
  const end = start + leadInSeconds * 1000 + runtimeMs;
  const state = nowMs < start ? "upcoming" : nowMs < end ? "live" : "released";
  return { state, start, end, inLeadIn: state === "live" && nowMs < start + leadInSeconds * 1000, seconds: Math.max(0, Math.ceil((start - nowMs) / 1000)) } as const;
}

export function countdown(seconds: number) {
  const days = Math.floor(seconds / 86400);
  const time = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
    .map(value => String(value).padStart(2, "0"));
  return `${days}d  ${time[0]}h  ${time[1]}m  ${time[2]}s`;
}

export function calendarEvent(start: number, end: number, url: string, now: number) {
  const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Last Lift//Premiere//EN",
    "BEGIN:VEVENT", `UID:last-lift-${start}@last-lift-orpin.vercel.app`,
    `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    "SUMMARY:Last Lift film premiere", `URL:${url}`,
    "BEGIN:VALARM", "TRIGGER:-PT10M", "ACTION:DISPLAY",
    "DESCRIPTION:Last Lift premieres in 10 minutes", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}
