import { addDays, format, parseISO, startOfWeek } from "date-fns";

export const calendars = {
  studio: {
    label: "Studio",
    color: "#3974ef",
    block: "bg-[#e7efff] text-[#234b92] dark:bg-[#172d4b] dark:text-[#b5d2ff]",
  },
  meetings: {
    label: "Meetings",
    color: "#12a477",
    block: "bg-[#e0f6ed] text-[#15513e] dark:bg-[#13372d] dark:text-[#a0ead4]",
  },
  personal: {
    label: "Personal",
    color: "#ef8737",
    block: "bg-[#ffefdc] text-[#7d451e] dark:bg-[#412916] dark:text-[#ffd3a0]",
  },
  focus: {
    label: "Focus time",
    color: "#9368e6",
    block: "bg-[#f1ebff] text-[#58388b] dark:bg-[#30224a] dark:text-[#dac4ff]",
  },
} as const;

export type Layer = keyof typeof calendars;
export const layers = Object.keys(calendars) as Layer[];
export const guests = [
  "Ines Duarte",
  "Sam Okafor",
  "Sol Martínez",
  "Jonas Weck",
  "Priya Nair",
  "Mara Osei",
  "Tomás Aller",
  "Hanne Lindqvist",
];
export type Appointment = {
  id: string;
  title: string;
  date: string;
  start: number;
  end: number;
  layer: Layer;
  people: string[];
  location: string;
  notes: string;
};

export const dateId = (day: Date) => format(day, "yyyy-MM-dd");
export const monday = (day: Date) => startOfWeek(day, { weekStartsOn: 1 });
export const weekDays = (day: Date) => Array.from({ length: 7 }, (_, i) => addDays(monday(day), i));
export function time(minute: number, meridiem = true) {
  const hour = Math.floor(minute / 60);
  return `${hour % 12 || 12}:${String(minute % 60).padStart(2, "0")}${meridiem ? (hour % 24 < 12 ? " AM" : " PM") : ""}`;
}
export function hours({ start, end }: Pick<Appointment, "start" | "end">) {
  return time(start, start < 720 && end >= 720) + " – " + time(end);
}

type Slot = [
  day: number,
  startHour: number,
  duration: number,
  layer: Layer,
  title: string,
  people?: number[],
  location?: string,
  notes?: string,
];

const routine: Slot[] = [
  [
    0,
    9,
    1.25,
    "studio",
    "Weekly planning",
    [0, 1, 2],
    "Studio A",
    "Review deadlines and divide the week’s work.",
  ],
  [0, 11, 1.5, "focus", "Design time"],
  [1, 8.5, 1, "personal", "Pilates", [], "Oak Street"],
  [
    1,
    10.5,
    1.5,
    "studio",
    "Design crit",
    [1, 4, 5],
    "Studio A",
    "Bring two cover directions for the group to compare.",
  ],
  [
    2,
    9.5,
    1,
    "meetings",
    "Studio sync",
    [3, 0],
    "The library",
    "Check the latest proofs and confirm the delivery date.",
  ],
  [3, 8.5, 2, "focus", "Deep work"],
  [4, 9, 1.25, "studio", "Show & tell", [4, 3, 2], "Studio B"],
  [4, 11.5, 1.25, "personal", "Team lunch", [1, 5], "Canal Café"],
  [4, 15, 1, "meetings", "Weekly wrap", [0, 7], "The library"],
  [5, 10.5, 1.5, "personal", "Market", [], "Flower market"],
];

const plans: Record<number, Slot[]> = {
  [-2]: [
    [0, 14, 1, "meetings", "Cover options", [1], "The library"],
    [2, 11, 1.5, "studio", "Location scout", [2, 6], "South entrance"],
    [3, 13, 1.5, "focus", "Storyboards"],
    [6, 10, 2, "personal", "Brunch", [], "West Pier"],
  ],
  [-1]: [
    [1, 14, 1, "meetings", "Briefing", [0, 2]],
    [2, 14, 1, "focus", "Cover sketches"],
    [3, 12, 1.25, "personal", "Lunch with Sol", [2], "Bar Luca"],
    [4, 13.5, 1, "studio", "Paper samples", [0, 4]],
  ],
  0: [
    [0, 14, 1.25, "meetings", "Client kickoff", [2, 3], "Meeting room 2"],
    [1, 15, 1.75, "focus", "Prototyping"],
    [2, 12, 1, "personal", "Lunch with Jo", [], "Bar Luca"],
    [
      2,
      14,
      2,
      "studio",
      "Photo shoot",
      [2, 1, 6],
      "North studio",
      "Set up the backdrop and photograph the new collection.",
    ],
    [3, 11.25, 1.25, "meetings", "Print review", [7, 4], "Press room"],
    [3, 14.5, 1, "personal", "Dentist"],
    [6, 14, 2, "personal", "Gallery visit", [], "Museum of Art"],
  ],
  1: [
    [0, 15, 1.5, "studio", "Photo selects", [1, 2]],
    [1, 13, 1.25, "meetings", "Cover review", [1, 7], "Studio B"],
    [2, 11.5, 2, "focus", "Layout"],
    [3, 14, 1, "meetings", "Press check", [6], "Print shop"],
    [5, 16, 1.5, "personal", "Book fair"],
  ],
  2: [
    [1, 15, 1.5, "focus", "Color proofs"],
    [2, 13.5, 1, "studio", "Type review", [4, 7]],
    [4, 16.5, 1, "personal", "Book launch", [], "North studio"],
  ],
};

// Keep standing meetings across weeks, with a separate ID for each occurrence.
export function sampleWeek(today: Date): Appointment[] {
  const first = monday(today);
  return [-2, -1, 0, 1, 2].flatMap((week) =>
    [...routine, ...plans[week]].map(
      ([day, h, duration, layer, title, people = [], location = "", notes = ""]) => {
        const date = dateId(addDays(first, week * 7 + day));
        return {
          id: date + "-" + title,
          title,
          date,
          start: h * 60,
          end: (h + duration) * 60,
          layer,
          people: people.map((i) => guests[i]),
          location,
          notes,
        };
      },
    ),
  );
}

export function byTime(a: Appointment, b: Appointment) {
  return a.date.localeCompare(b.date) || a.start - b.start || b.end - a.end;
}

export function eventLabel(event: Appointment) {
  return `${event.title}, ${format(parseISO(event.date), "EEEE, MMMM d")}, ${hours(event)}`;
}

type Placement = { event: Appointment; column: number; columns: number };

// Assign lanes separately for each connected cluster. A noon meeting can use the
// whole column even if the morning had overlapping events.
export function placeEvents(events: Appointment[]) {
  const placed: Placement[] = [];
  let cluster: Placement[] = [];
  let ends: number[] = [];
  const finish = () => {
    cluster.forEach((item) => {
      item.columns = ends.length;
    });
    placed.push(...cluster);
    ends = [];
    cluster = [];
  };
  for (const event of [...events].sort(byTime)) {
    if (ends.every((end) => end <= event.start)) finish();
    const available = ends.findIndex((end) => end <= event.start);
    const column = available === -1 ? ends.length : available;
    ends[column] = event.end;
    cluster.push({ event, column, columns: 1 });
  }
  finish();
  return placed;
}
