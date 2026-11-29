import { DAYS, TAKEN, TODAY, type Range, type Service, type Week } from "./data";

export const DAY_START = 6 * 60;
export const DAY_END = 22 * 60;
export const SNAP = 30;

export function clock(minute: number) {
  return `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
}

export function span(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 && `${hours} h`, rest > 0 && `${rest} min`].filter(Boolean).join(" ") || "0 min";
}

export const money = (price: number) => (price === 0 ? "Free" : `$${price}`);
export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** Ranges in order, with any that touch made into one. */
export function tidy(ranges: Range[]): Range[] {
  const sorted = ranges.filter((range) => range.to > range.from).sort((a, b) => a.from - b.from);
  const result: Range[] = [];
  for (const range of sorted) {
    const last = result[result.length - 1];
    if (last && range.from <= last.to) last.to = Math.max(last.to, range.to);
    else result.push({ ...range });
  }
  return result;
}

export const openMinutes = (ranges: Range[]) => ranges.reduce((sum, range) => sum + range.to - range.from, 0);
export const weekMinutes = (week: Week) => week.reduce((sum, day) => sum + openMinutes(day), 0);

export function dayText(ranges: Range[]) {
  return ranges.length === 0 ? "Closed" : ranges.map((range) => `${clock(range.from)} to ${clock(range.to)}`).join(", ");
}

/** What the page says under the name, worked out from the hours. */
export function openText(week: Week) {
  const now = week[TODAY.day].find((range) => range.from <= TODAY.minute && TODAY.minute < range.to);
  if (now) return { open: true, text: `Open until ${clock(now.to)}` };
  const later = week[TODAY.day].find((range) => range.from > TODAY.minute);
  if (later) return { open: false, text: `Opens at ${clock(later.from)}` };
  for (let ahead = 1; ahead <= 7; ahead++) {
    const day = (TODAY.day + ahead) % 7;
    if (week[day].length > 0)
      return { open: false, text: `Opens ${ahead === 1 ? "tomorrow" : DAYS[day]} at ${clock(week[day][0].from)}` };
  }
  return { open: false, text: "Closed all week" };
}

/** The next seven days, starting today. */
export const NEXT = Array.from({ length: 7 }, (_, ahead) => ({
  ahead,
  day: (TODAY.day + ahead) % 7,
  date: TODAY.date + ahead,
}));

/** When a booking of this length can start. Today only offers what is still to come. */
export function slots(week: Week, day: number, ahead: number, minutes: number) {
  const step = Math.max(30, Math.min(60, minutes));
  const result: number[] = [];
  for (const range of week[day])
    for (let start = range.from; start + minutes <= range.to; start += step)
      if (ahead > 0 || start > TODAY.minute) result.push(start);
  return result;
}

export function fits(week: Week, minutes: number) {
  return Math.max(0, ...week.map((day) => day.reduce((sum, range) => sum + Math.floor((range.to - range.from) / minutes), 0)));
}

export function slugOf(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export const isTaken = (slug: string) => TAKEN.has(slug);
export const others = (slug: string) => [`${slug}-studio`, `book-${slug}`].filter((option) => !isTaken(option));

export function serviceProblem(service: Service, week: Week) {
  if (!service.name.trim()) return "Give it a name";
  if (fits(week, service.minutes) === 0) return `Longer than any day you are open`;
  return undefined;
}

const SLIPS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmail.co": "gmail.com",
  "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "yaho.com": "yahoo.com",
  "iclould.com": "icloud.com",
};

/** The address somebody probably meant. */
export function meant(email: string) {
  const [name, domain] = email.trim().split("@");
  const right = domain && SLIPS[domain.toLowerCase()];
  return name && right ? `${name}@${right}` : undefined;
}

export const isEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
