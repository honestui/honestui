export type KindId = "ceramics" | "hair" | "bikes" | "massage" | "music" | "dogs";
export type PaletteId = "bottle" | "poppy" | "ink" | "marigold" | "plum" | "slate";
/** Minutes after midnight. */
export type Range = { from: number; to: number };
export type Week = Range[][];
export type Service = { id: string; name: string; minutes: number; price: number };

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** The example stops the clock at 10:20 on Tuesday 1 December 2026. */
export const TODAY = { day: 1, date: 1, minute: 620 };
export const CODE = "204816";

const at = (hour: number, minute = 0) => hour * 60 + minute;
const days = (from: number, to: number): Range => ({ from: at(from), to: at(to) });
const shut: Range[] = [];

export const KINDS: Record<
  KindId,
  { label: string; line: string; palette: PaletteId; week: Week; services: Omit<Service, "id">[] }
> = {
  ceramics: {
    label: "Ceramics",
    line: "Ceramics studio",
    palette: "bottle",
    week: [shut, [days(10, 18)], [days(10, 18)], [days(12, 21)], [days(10, 18)], [days(9, 17)], shut],
    services: [
      { name: "Throwing lesson", minutes: 120, price: 60 },
      { name: "Open wheel", minutes: 90, price: 28 },
      { name: "Glazing", minutes: 60, price: 22 },
    ],
  },
  hair: {
    label: "Hair",
    line: "Hairdresser",
    palette: "poppy",
    week: [shut, [days(9, 18)], [days(9, 18)], [days(11, 20)], [days(9, 18)], [days(8, 16)], shut],
    services: [
      { name: "Cut and finish", minutes: 60, price: 55 },
      { name: "Color", minutes: 120, price: 110 },
      { name: "Fringe trim", minutes: 15, price: 12 },
    ],
  },
  bikes: {
    label: "Bike repair",
    line: "Bike workshop",
    palette: "ink",
    week: [
      [days(8, 12), { from: at(13), to: at(17, 30) }],
      [days(8, 12), { from: at(13), to: at(17, 30) }],
      [days(8, 12), { from: at(13), to: at(17, 30) }],
      [days(8, 12), { from: at(13), to: at(17, 30) }],
      [days(8, 12), { from: at(13), to: at(17, 30) }],
      [days(9, 13)],
      shut,
    ],
    services: [
      { name: "Full service", minutes: 120, price: 85 },
      { name: "Brakes and gears", minutes: 45, price: 40 },
      { name: "Puncture", minutes: 15, price: 14 },
    ],
  },
  massage: {
    label: "Massage",
    line: "Massage therapist",
    palette: "plum",
    week: [[days(10, 19)], [days(10, 19)], shut, [days(10, 19)], [days(10, 19)], [days(10, 15)], shut],
    services: [
      { name: "Full body", minutes: 75, price: 80 },
      { name: "Back and shoulders", minutes: 45, price: 52 },
      { name: "First visit", minutes: 30, price: 30 },
    ],
  },
  music: {
    label: "Music lessons",
    line: "Piano lessons",
    palette: "slate",
    week: [[days(14, 20)], [days(14, 20)], [days(12, 20)], [days(14, 20)], [days(14, 18)], [days(9, 13)], shut],
    services: [
      { name: "Lesson", minutes: 45, price: 38 },
      { name: "Short lesson", minutes: 30, price: 26 },
      { name: "Trial lesson", minutes: 30, price: 0 },
    ],
  },
  dogs: {
    label: "Dog grooming",
    line: "Dog groomer",
    palette: "marigold",
    week: [[days(9, 17)], [days(9, 17)], [days(9, 17)], [days(9, 17)], [days(9, 17)], shut, shut],
    services: [
      { name: "Wash and cut", minutes: 90, price: 58 },
      { name: "Wash and brush", minutes: 45, price: 32 },
      { name: "Nails", minutes: 15, price: 12 },
    ],
  },
};

export const KIND_IDS = Object.keys(KINDS) as KindId[];

export type Palette = {
  label: string;
  /** The door, and the buttons on the page. */
  door: string;
  /** What is written on the door. */
  on: string;
  shade: string;
  wall: { light: string; dark: string };
  pale: string;
};

export const PALETTES: Record<PaletteId, Palette> = {
  bottle: { label: "Bottle", door: "#1f5a49", on: "#ffffff", shade: "#174639", wall: { light: "#d5e1da", dark: "#10211b" }, pale: "#b4cdbf" },
  poppy: { label: "Poppy", door: "#c8361f", on: "#ffffff", shade: "#a52a17", wall: { light: "#f2dcd3", dark: "#2a1511" }, pale: "#eeb9a7" },
  ink: { label: "Ink", door: "#2a3f86", on: "#ffffff", shade: "#20316b", wall: { light: "#d9dff0", dark: "#141a2e" }, pale: "#b5c1e6" },
  marigold: { label: "Marigold", door: "#e9a625", on: "#241a05", shade: "#cf8f14", wall: { light: "#f5e8c9", dark: "#271e0c" }, pale: "#f3cf83" },
  plum: { label: "Plum", door: "#6c2b55", on: "#ffffff", shade: "#552043", wall: { light: "#ecdbe5", dark: "#24121d" }, pale: "#d8afc9" },
  slate: { label: "Slate", door: "#3b4854", on: "#ffffff", shade: "#2d3842", wall: { light: "#dde2e6", dark: "#161b1f" }, pale: "#b7c1c9" },
};
export const PALETTE_IDS = Object.keys(PALETTES) as PaletteId[];

/** Addresses somebody else already has. */
export const TAKEN = new Set(["the-clay-room", "ajar", "studio", "north-street-hair", "the-bike-shed", "good-dog"]);

/** Passwords on every list of common ones that are still long enough. */
export const COMMON = new Set(["password123", "password1234", "1234567890", "qwertyuiop", "iloveyou123", "letmein1234"]);
