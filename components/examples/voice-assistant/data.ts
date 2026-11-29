/** The example starts at one moment of one morning, and the clock runs from there. */
export const TODAY = "Thursday 26 November";
export const START = 8 * 60 + 40;
export const DAY_START = 8 * 60;
export const DAY_END = 20 * 60;

export type Event = {
  id: string;
  title: string;
  /** How it is said in a sentence. */
  spoken: string;
  /** Words that mean this event. */
  keys: string[];
  start: number;
  end: number;
  note?: string;
  /** Minutes it takes to walk there. */
  walk?: number;
};

export type Reminder = { id: string; text: string; at: number; done: boolean };
export type Timer = { id: string; minutes: number; endsAt: number };

export type Day = { events: Event[]; reminders: Reminder[]; timers: Timer[] };

export const DAY: Day = {
  events: [
    {
      id: "standup",
      title: "Stand-up",
      spoken: "stand-up",
      keys: ["stand up", "standup"],
      start: 570,
      end: 600,
    },
    {
      id: "design",
      title: "Design review",
      spoken: "the design review",
      keys: ["design"],
      start: 630,
      end: 690,
      note: "Priya, room 4",
    },
    {
      id: "lunch",
      title: "Lunch with Marcus",
      spoken: "lunch with Marcus",
      keys: ["lunch"],
      start: 750,
      end: 795,
      note: "Osteria Nove",
    },
    {
      id: "dentist",
      title: "Dentist",
      spoken: "the dentist",
      keys: ["dentist"],
      start: 840,
      end: 870,
      note: "Elm Street, 15 min walk",
      walk: 15,
    },
    {
      id: "budget",
      title: "Budget review",
      spoken: "the budget review",
      keys: ["budget"],
      start: 930,
      end: 990,
      note: "Jonas, on a call",
    },
    {
      id: "swimming",
      title: "Nora’s swimming",
      spoken: "Nora’s swimming",
      keys: ["swimming", "swim"],
      start: 1080,
      end: 1140,
    },
  ],
  reminders: [{ id: "invoice", text: "Send Jonas the invoice", at: 1020, done: false }],
  timers: [],
};

export const CONTACTS = ["Marcus", "Priya", "Jonas", "Nora"];

export const OPENERS = [
  "What does my day look like?",
  "Push the design review back half an hour",
  "Text Marcus I’m running ten minutes late",
  "Set a timer for four minutes",
  "When am I free?",
];

/* ------------------------------------------------------------------ Words */

/** "9:30", and just "2" on the hour, the way it is said. */
export function sayTime(minutes: number) {
  if (minutes === 720) return "noon";
  const hour = Math.floor(minutes / 60) % 12 || 12;
  const rest = minutes % 60;
  return rest ? `${hour}:${String(rest).padStart(2, "0")}` : String(hour);
}

/** "9:30", and "2 o’clock" on the hour, where the sentence stops on it. */
export const sayAt = (minutes: number) =>
  minutes % 60 === 0 && minutes !== 720 ? `${sayTime(minutes)} o’clock` : sayTime(minutes);

export const sayCount = (count: number) =>
  ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][count] ?? String(count);

export function showTime(minutes: number) {
  const hour = Math.floor(minutes / 60) % 12 || 12;
  return `${hour}:${String(minutes % 60).padStart(2, "0")}`;
}

export const showRange = ({ start, end }: { start: number; end: number }) =>
  `${showTime(start)} to ${showTime(end)} ${end >= 720 ? "pm" : "am"}`;

export function showHour(minutes: number) {
  if (minutes === 720) return "noon";
  return `${Math.floor(minutes / 60) % 12 || 12} ${minutes < 720 ? "am" : "pm"}`;
}

export function sayDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [
    hours > 0 && (hours === 1 ? "an hour" : `${hours} hours`),
    rest > 0 && (rest === 30 && hours > 0 ? "a half" : rest === 30 ? "half an hour" : `${rest} ${rest === 1 ? "minute" : "minutes"}`),
  ].filter(Boolean);
  return parts.join(" and ");
}

export const list = (items: string[]) =>
  items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;

export const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
