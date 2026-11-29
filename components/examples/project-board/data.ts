import type { CoverId } from "./covers";

export const PROJECT = "Night Garden";
/** The example is set on one day, so every date in it stays true. */
export const TODAY = "2026-11-26";
export const OPENING = "2026-12-12";
export const FIRST_DAY = "2026-11-09";
export const LAST_DAY = "2026-12-13";

export const PEOPLE = [
  { id: "ida", name: "Ida Moreau", color: "indigo" },
  { id: "tomas", name: "Tomas Byrne", color: "gold" },
  { id: "leila", name: "Leila Haddad", color: "crimson" },
  { id: "kofi", name: "Kofi Mensah", color: "cyan" },
  { id: "wren", name: "Wren Okafor", color: "purple" },
] as const;

export type PersonId = (typeof PEOPLE)[number]["id"];
export const PERSON = Object.fromEntries(PEOPLE.map((person) => [person.id, person])) as Record<
  PersonId,
  (typeof PEOPLE)[number]
>;
/** Who is using the page. */
export const YOU: PersonId = "ida";

export const STAGES = [
  { id: "todo", name: "To do" },
  { id: "doing", name: "In progress" },
  { id: "review", name: "In review", limit: 3 },
  { id: "done", name: "Done" },
] as const satisfies readonly { id: string; name: string; limit?: number }[];

export type StageId = (typeof STAGES)[number]["id"];
export type Stage = { id: StageId; name: string; limit?: number };
export const STAGE = Object.fromEntries(STAGES.map((stage) => [stage.id, stage])) as Record<StageId, Stage>;

export const AREAS = ["Rooms", "Objects", "Print and press", "Opening"] as const;
export type Area = (typeof AREAS)[number];

export type Step = { id: string; text: string; done: boolean };
export type Comment = { id: string; by: PersonId; at: string; text: string };

export type Task = {
  id: string;
  title: string;
  stage: StageId;
  area: Area;
  people: PersonId[];
  start?: string;
  due?: string;
  cover?: CoverId;
  notes: string;
  /** Tasks that have to be done before this one can start. */
  after: string[];
  steps: Step[];
  comments: Comment[];
};

type Draft = Omit<Task, "steps" | "comments" | "notes" | "after" | "stage"> & {
  notes?: string;
  after?: string[];
  steps?: [string, boolean?][];
  comments?: [PersonId, string, string][];
};

const place = (stage: StageId, drafts: Draft[]): Task[] =>
  drafts.map(({ steps = [], comments = [], notes = "", after = [], ...draft }) => ({
    ...draft,
    stage,
    notes,
    after,
    steps: steps.map(([text, done = false], index) => ({ id: `${draft.id}-s${index}`, text, done })),
    comments: comments.map(([by, at, text], index) => ({ id: `${draft.id}-c${index}`, by, at, text })),
  }));

export const TASKS: Task[] = [
  ...place("todo", [
    {
      id: "NG-14",
      title: "Paint the rooms",
      area: "Rooms",
      people: ["tomas"],
      start: "2026-11-27",
      due: "2026-12-01",
      after: ["NG-8"],
      notes: "Two coats in every room. The last room needs a primer because the old blue shows through.",
      steps: [["Fill and sand"], ["Prime the last room"], ["First coat"], ["Second coat"]],
    },
    {
      id: "NG-15",
      title: "Lighting plan",
      area: "Rooms",
      people: ["kofi"],
      start: "2026-12-01",
      due: "2026-12-04",
      cover: "light",
      after: ["NG-10"],
      notes: "The glass flowers can take no more than 50 lux. Everything else can go to 150.",
      steps: [["Mark every lamp on the floor plan"], ["Check lux at each case"], ["Order the missing lenses"]],
      comments: [["kofi", "Yesterday", "I need the case positions before I can place the lamps."]],
    },
    {
      id: "NG-17",
      title: "Print the wall panels",
      area: "Print and press",
      people: ["leila"],
      start: "2026-12-02",
      due: "2026-12-07",
      after: ["NG-11", "NG-8"],
    },
    {
      id: "NG-18",
      title: "Install the cases",
      area: "Rooms",
      people: ["tomas", "kofi"],
      start: "2026-12-02",
      due: "2026-12-04",
      after: ["NG-14", "NG-10"],
    },
    {
      id: "NG-19",
      title: "Collect the loans",
      area: "Objects",
      people: ["wren"],
      start: "2026-12-03",
      due: "2026-12-07",
      after: ["NG-9"],
      steps: [["Book the courier", true], ["Confirm the insurance"], ["Collect from the four lenders"]],
    },
    {
      id: "NG-20",
      title: "Place the objects",
      area: "Objects",
      people: ["wren", "tomas"],
      start: "2026-12-08",
      due: "2026-12-10",
      after: ["NG-18", "NG-19", "NG-13"],
    },
    {
      id: "NG-21",
      title: "Aim the lights",
      area: "Rooms",
      people: ["kofi"],
      start: "2026-12-10",
      due: "2026-12-11",
      after: ["NG-20", "NG-15"],
      notes: "Needs the objects in their cases, because the beams are set to each one.",
    },
    {
      id: "NG-23",
      title: "Press morning",
      area: "Print and press",
      people: ["leila", "ida"],
      start: "2026-12-11",
      due: "2026-12-11",
      after: ["NG-12"],
    },
    {
      id: "NG-24",
      title: "Staff preview",
      area: "Opening",
      people: ["ida"],
      start: "2026-12-11",
      due: "2026-12-11",
    },
  ]),
  ...place("doing", [
    {
      id: "NG-10",
      title: "Floor plan and visitor route",
      area: "Rooms",
      people: ["tomas", "ida"],
      start: "2026-11-18",
      due: "2026-11-30",
      cover: "plan",
      notes:
        "One route through three rooms, ending at the moon window. Leave 1.5 m beside every case so a wheelchair can turn.",
      steps: [
        ["Measure every doorway", true],
        ["Place the cases in room one", true],
        ["Place the cases in room two", true],
        ["Check the turning space"],
        ["Mark the fire exits"],
      ],
      comments: [
        ["tomas", "Yesterday", "The second doorway is 4 cm narrower than the drawing. The large case still fits."],
        ["ida", "Today", "Then let’s keep it. Can you move the bench so it faces the window?"],
      ],
    },
    {
      id: "NG-13",
      title: "Make mounts for the glass flowers",
      area: "Objects",
      people: ["wren"],
      start: "2026-11-23",
      due: "2026-12-03",
      steps: [["Cast the bases", true], ["Bend the wire", true], ["Pad the contact points"], ["Fit and photograph"]],
    },
    {
      id: "NG-11",
      title: "Translate the wall texts",
      area: "Print and press",
      people: ["leila"],
      start: "2026-11-23",
      due: "2026-12-01",
      steps: [["French", true], ["Arabic"]],
    },
    {
      id: "NG-12",
      title: "Opening invitation",
      area: "Opening",
      people: ["ida"],
      start: "2026-11-25",
      due: "2026-12-01",
      cover: "invite",
      after: ["NG-7"],
      notes: "Plum envelope, gold seal. The invitation uses the poster’s lettering, so the poster has to be final first.",
      steps: [["Guest list", true], ["Envelope sample", true], ["Final lettering"], ["Send 180 invitations"]],
    },
    {
      id: "NG-16",
      title: "Record the audio guide",
      area: "Print and press",
      people: ["kofi", "leila"],
      start: "2026-11-25",
      due: "2026-12-09",
      steps: [["Script", true], ["Book the booth"], ["Record"], ["Edit"]],
    },
  ]),
  ...place("review", [
    {
      id: "NG-7",
      title: "Poster",
      area: "Print and press",
      people: ["leila", "ida"],
      start: "2026-11-16",
      due: "2026-11-27",
      cover: "poster",
      notes:
        "Moonflowers opening at dusk. It has to read from across the street, so keep the moon large and the type small.",
      steps: [
        ["Three sketches", true],
        ["Colour proof", true],
        ["Lettering", true],
        ["Lenders’ credit line", true],
        ["Sign off"],
      ],
      comments: [
        ["leila", "Tuesday", "Proof two is in. The moon is warmer and the leaves are a step darker."],
        ["wren", "Yesterday", "The lenders are happy with the credit line."],
        ["leila", "Today", "Ida, this only needs your sign-off now."],
      ],
    },
    {
      id: "NG-9",
      title: "Condition reports for the loans",
      area: "Objects",
      people: ["wren"],
      start: "2026-11-18",
      due: "2026-11-25",
      notes: "One report for each of the nine loaned pieces, with photographs of every mark.",
      steps: [["Photograph the nine pieces", true], ["Write the reports", true], ["Two lenders still to sign"]],
      comments: [["wren", "Today", "Both lenders say they will sign tomorrow morning."]],
    },
    {
      id: "NG-8",
      title: "Wall colours",
      area: "Rooms",
      people: ["tomas"],
      start: "2026-11-18",
      due: "2026-11-26",
      cover: "paint",
      notes: "Dark to light, so the rooms feel like a night ending.",
      steps: [["Samples on the wall", true], ["Look at them by lamplight", true], ["Choose four"]],
    },
  ]),
  ...place("done", [
    {
      id: "NG-6",
      title: "Write the wall texts",
      area: "Print and press",
      people: ["leila"],
      start: "2026-11-12",
      due: "2026-11-20",
    },
    {
      id: "NG-5",
      title: "Book the string trio",
      area: "Opening",
      people: ["ida"],
      start: "2026-11-16",
      due: "2026-11-18",
    },
    {
      id: "NG-4",
      title: "Agree terms with the lenders",
      area: "Objects",
      people: ["wren"],
      start: "2026-11-10",
      due: "2026-11-17",
    },
    {
      id: "NG-3",
      title: "Choose the objects",
      area: "Objects",
      people: ["wren", "ida"],
      start: "2026-11-09",
      due: "2026-11-13",
    },
    {
      id: "NG-2",
      title: "Set the budget",
      area: "Opening",
      people: ["ida"],
      start: "2026-11-09",
      due: "2026-11-12",
    },
    {
      id: "NG-1",
      title: "Measure the rooms",
      area: "Rooms",
      people: ["tomas"],
      start: "2026-11-09",
      due: "2026-11-11",
    },
  ]),
];

/* ------------------------------------------------------------------ Dates */

const DAY = 86_400_000;
const utc = (day: string) => new Date(`${day}T12:00:00Z`);

export const addDays = (day: string, count: number) =>
  new Date(utc(day).getTime() + count * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) =>
  Math.round((utc(to).getTime() - utc(from).getTime()) / DAY);

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
  return (day: string) => formatter.format(utc(day));
};

export const formatShort = format({ day: "numeric", month: "short" });
export const formatDay = format({ weekday: "short", day: "numeric", month: "short" });
export const formatLong = format({ weekday: "long", day: "numeric", month: "long" });
export const weekdayOf = (day: string) => utc(day).getUTCDay();

/** The calendar works in the reader's own time zone, at noon so a day never shifts. */
export const toDate = (day: string) => new Date(`${day}T12:00:00`);
export const fromDate = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");

export function formatRange({ start, due }: Pick<Task, "start" | "due">) {
  if (!due) return "No dates";
  if (!start || start === due) return formatDay(due);
  return start.slice(0, 7) === due.slice(0, 7)
    ? `${Number(start.slice(8))} to ${formatShort(due)}`
    : `${formatShort(start)} to ${formatShort(due)}`;
}

/* ------------------------------------------------------------------ Words */

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

export const list = (names: string[]) =>
  names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export const firstName = (id: PersonId) => PERSON[id].name.split(" ")[0];
