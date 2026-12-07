const DAY = 86_400_000;

export type Interval = { start: number; end: number };

export function monthIndex(value: string) {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  return match && Number(match[1]) >= 1900
    ? Number(match[1]) * 12 + Number(match[2]) - 1
    : undefined;
}

export function dayIndex(value: string) {
  if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/.test(value)) return;
  const date = new Date(value + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return;
  return date.getTime() / DAY;
}

const ukMonth = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const ukDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function displayMonth(value: number) {
  return ukMonth.format(new Date(Date.UTC(Math.floor(value / 12), value % 12, 1)));
}

export function displayDay(value: number) {
  return ukDate.format(new Date(value * DAY));
}

export function isoDay(value: number) {
  return new Date(value * DAY).toISOString().slice(0, 10);
}

export function displayRange(range: Interval, display: (index: number) => string) {
  return range.start === range.end ? display(range.start) : display(range.start) + " to " + display(range.end);
}

export function coverage(window: Interval, ranges: Interval[]) {
  const sorted = ranges
    .map(({ start, end }) => ({ start: Math.max(start, window.start), end: Math.min(end, window.end) }))
    .filter(({ start, end }) => start <= end)
    .sort((left, right) => left.start - right.start || left.end - right.end);
  const merged: Interval[] = [];
  const overlaps: Interval[] = [];
  for (const interval of sorted) {
    const last = merged.at(-1);
    if (last && interval.start <= last.end + 1) {
      if (interval.start <= last.end) overlaps.push({ start: interval.start, end: Math.min(interval.end, last.end) });
      last.end = Math.max(interval.end, last.end);
    } else {
      merged.push({ ...interval });
    }
  }
  const gaps: Interval[] = [];
  let next = window.start;
  for (const interval of merged) {
    if (interval.start > next) gaps.push({ start: next, end: interval.start - 1 });
    next = interval.end + 1;
  }
  if (next <= window.end) gaps.push({ start: next, end: window.end });
  return {
    covered: merged.reduce((sum, range) => sum + range.end - range.start + 1, 0),
    total: window.end - window.start + 1,
    gaps,
    overlaps,
  };
}
