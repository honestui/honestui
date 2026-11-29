import { normalizeHeader } from "@/registry/default/product/csv-column-mapper/csv-column-mapper-utils";
import {
  parseClipboardTable,
  parseDateCell,
  parseNumberCell,
} from "@/registry/default/product/paste-table/paste-table-utils";

import { COUNTRIES, EXISTING, FIELD, FIELDS, MAX_ROWS, PLANS, plural, type Customer, type FieldKey } from "./data";

export type DateOrder = "dmy" | "mdy";
export type Edits = Record<number, Partial<Record<FieldKey, string>>>;
export type Kept = Record<number, FieldKey[]>;

export interface Source {
  name: string;
  headers: string[];
  rows: string[][];
  /** The sample also shows how a failed save looks. */
  sample: boolean;
}

export interface Suggestion {
  /** What goes into the cell. */
  raw: string;
  label: string;
}

export interface Cell {
  /** The text in the file, or the text that replaced it. */
  raw: string;
  /** The text in the file. */
  source: string;
  /** What would be saved. Empty when there is nothing to save. */
  value: string;
  error?: string;
  suggestion?: Suggestion;
}

export type Status = "new" | "update" | "problem" | "skip";

export interface Row {
  index: number;
  cells: Record<FieldKey, Cell>;
  status: Status;
  existing?: Customer;
  /** Fields that would replace a saved value. */
  changes: FieldKey[];
  /** Fields that differ from the saved customer, whether or not they are kept. */
  differs: FieldKey[];
  problems: FieldKey[];
  /** Why the row is left out. */
  reason?: string;
  skippedByHand: boolean;
}

/* ---------------------------------------------------------------- Reading */

const DELIMITERS = [",", "\t", ";", "|"];

/** Reads delimited text. Returns the reason when there is nothing to import. */
export function readText(name: string, text: string, sample = false): Source | { error: string } {
  const body = text.replace(/^﻿/, "");
  if (body.trim() === "") return { error: `${name} is empty.` };
  if (body.includes("\u0000")) {
    return { error: `${name} isn’t a text file. Export it as CSV and try again.` };
  }

  // The delimiter that splits the first line into the most columns.
  const heading = body.slice(0, body.search(/\r?\n/) === -1 ? undefined : body.search(/\r?\n/));
  const delimiter = DELIMITERS.map((candidate) => ({
    candidate,
    columns: parseClipboardTable(heading, candidate)[0]?.length ?? 0,
  })).sort((a, b) => b.columns - a.columns)[0].candidate;

  const table = parseClipboardTable(body, delimiter);
  if (table.length < 2) return { error: `${name} has column names but no rows under them.` };
  if (table.length - 1 > MAX_ROWS) {
    return {
      error: `${name} has ${plural(table.length - 1, "row")}. Split it into files of ${MAX_ROWS.toLocaleString("en-US")} rows or fewer.`,
    };
  }
  return { name, headers: table[0], rows: table.slice(1), sample };
}

/** Works out whether dates put the day or the month first, from the dates themselves. */
export function inferDateOrder(values: string[]): { order: DateOrder; evidence?: string } {
  let day: string | undefined;
  let month: string | undefined;
  let days = 0;
  let months = 0;
  for (const value of values) {
    const match = /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{4}$/.exec(value);
    if (!match) continue;
    if (Number(match[1]) > 12) {
      days += 1;
      day ??= value;
    } else if (Number(match[2]) > 12) {
      months += 1;
      month ??= value;
    }
  }
  return months > days ? { order: "mdy", evidence: month } : { order: "dmy", evidence: day };
}

/** True when at least one date would be a different day in the other order. */
export function hasAmbiguousDates(values: string[]) {
  return values.some((value) => {
    const match = /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{4}$/.exec(value);
    return match && Number(match[1]) <= 12 && Number(match[2]) <= 12 && match[1] !== match[2];
  });
}

/* ------------------------------------------------------------------ Cells */

const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;.]{2,}$/;
const NUMBER_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

const countryByName = new Map(
  Object.entries(COUNTRIES).flatMap(([name, others]) =>
    [name, ...others].map((text) => [normalizeHeader(text), name] as const),
  ),
);

function distance(a: string, b: string) {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

function closest(text: string, options: string[]): Suggestion | undefined {
  const name = text.toLowerCase();
  const best = options
    .map((option) => ({ option, gap: distance(name, option.toLowerCase()) }))
    .sort((a, b) => a.gap - b.gap)[0];
  if (!best || best.gap > Math.max(1, Math.floor(best.option.length / 4))) return undefined;
  return { raw: best.option, label: best.option };
}

const isoYear = (raw: string) => /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(raw);

function readCell(key: FieldKey, raw: string, order: DateOrder): Omit<Cell, "raw" | "source"> {
  const field = FIELD[key];
  if (raw === "") {
    return field.required ? { value: "", error: `${field.label} is required` } : { value: "" };
  }

  if (key === "email") {
    const value = raw.toLowerCase();
    if (EMAIL.test(value)) return { value };
    const repaired = value
      .replace(/\s*(?:\(at\)|\[at\]| at )\s*/g, "@")
      .replace(/,/g, ".")
      .replace(/\s+/g, "")
      .replace(/\.+$/, "");
    return {
      value: "",
      error: "Not an email address",
      suggestion: EMAIL.test(repaired) ? { raw: repaired, label: repaired } : undefined,
    };
  }

  if (key === "plan") {
    const plan = PLANS.find((option) => option.toLowerCase() === raw.toLowerCase());
    return plan
      ? { value: plan }
      : { value: "", error: "Not one of your plans", suggestion: closest(raw, PLANS) };
  }

  if (key === "seats") {
    const number = parseNumberCell(raw);
    if (number !== null && Number.isInteger(number) && number > 0) return { value: String(number) };
    const digits = /^\D*(\d[\d,]*)\D*$/.exec(raw)?.[1].replace(/,/g, "");
    const word = NUMBER_WORDS.indexOf(raw.toLowerCase());
    const guess = word > 0 ? String(word) : number === null ? digits : undefined;
    return {
      value: "",
      error: number === null ? "Not a number" : "Seats must be a whole number above 0",
      suggestion: guess && Number(guess) > 0 ? { raw: guess, label: guess } : undefined,
    };
  }

  if (key === "country") {
    const country = countryByName.get(normalizeHeader(raw));
    return country
      ? { value: country }
      : { value: "", error: "Not a country we know", suggestion: closest(raw, Object.keys(COUNTRIES)) };
  }

  if (key === "since") {
    const value = parseDateCell(raw, order);
    if (value) return { value };
    // A day past the end of its month usually meant the last day.
    const parts = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(raw);
    const [day, month, year] = parts
      ? (order === "dmy" ? [parts[1], parts[2], parts[3]] : [parts[2], parts[1], parts[3]]).map(Number)
      : (isoYear(raw)?.slice(1).reverse().map(Number) ?? []);
    if (day && month && year && month <= 12) {
      const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
      if (day > last && day <= 31) {
        const iso = `${year}-${String(month).padStart(2, "0")}-${last}`;
        return {
          value: "",
          error: `${monthName(iso)} has ${last} days`,
          suggestion: { raw: iso, label: formatDate(iso) },
        };
      }
    }
    return { value: "", error: "Not a date" };
  }

  return { value: raw };
}

/* ------------------------------------------------------------------- Rows */

export function buildRows({
  source,
  mapping,
  order,
  edits,
  skipped,
  kept,
  updateExisting,
}: {
  source: Source;
  mapping: (string | null)[];
  order: DateOrder;
  edits: Edits;
  skipped: number[];
  kept: Kept;
  updateExisting: boolean;
}): Row[] {
  const columns = Object.fromEntries(FIELDS.map((field) => [field.key, mapping.indexOf(field.key)])) as Record<
    FieldKey,
    number
  >;
  const byHand = new Set(skipped);
  const existing = new Map(EXISTING.map((entry) => [entry.email, entry]));
  const firstWithEmail = new Map<string, number>();

  return source.rows.map((cellsInFile, index) => {
    const cells = {} as Record<FieldKey, Cell>;
    for (const { key } of FIELDS) {
      const inFile = columns[key] === -1 ? "" : (cellsInFile[columns[key]] ?? "");
      const raw = (edits[index]?.[key] ?? inFile).trim();
      cells[key] = { raw, source: inFile, ...readCell(key, raw, order) };
    }

    const skippedByHand = byHand.has(index);
    const email = cells.email.value;
    if (email && !skippedByHand) {
      const first = firstWithEmail.get(email);
      if (first === undefined) firstWithEmail.set(email, index);
      else cells.email = { ...cells.email, error: `Row ${first + 1} has the same email` };
    }

    const problems = FIELDS.filter((field) => cells[field.key].error).map((field) => field.key);
    const match = existing.get(email);
    // An empty cell never clears a value that is already saved.
    const differs = match
      ? FIELDS.map((field) => field.key).filter(
          (key) => key !== "email" && cells[key].value !== "" && cells[key].value !== match[key],
        )
      : [];
    const changes = differs.filter((key) => !kept[index]?.includes(key));

    const row = { index, cells, existing: match, changes, differs, problems, skippedByHand };
    if (skippedByHand) return { ...row, status: "skip" as const, reason: "Skipped" };
    if (problems.length > 0) {
      return { ...row, status: "problem" as const, reason: `${FIELD[problems[0]].label}: ${cells[problems[0]].error}` };
    }
    if (match && !updateExisting) {
      return { ...row, status: "skip" as const, reason: "Already a customer" };
    }
    if (match && changes.length === 0) {
      return { ...row, status: "skip" as const, reason: differs.length ? "Saved details kept" : "Already up to date" };
    }
    return { ...row, status: match ? ("update" as const) : ("new" as const) };
  });
}

export function countRows(rows: Row[]) {
  const counts = { new: 0, update: 0, problem: 0, skip: 0 };
  for (const row of rows) counts[row.status] += 1;
  return { ...counts, ready: counts.new + counts.update };
}

/** Rows with the same mistake in the same field, including this one. */
export function rowsAlike(rows: Row[], row: Row, key: FieldKey) {
  const raw = row.cells[key].raw;
  if (raw === "") return [row];
  return rows.filter(
    (other) => other.status === "problem" && other.cells[key].error && other.cells[key].raw === raw,
  );
}

/* ------------------------------------------------------------------- Text */

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });
const asDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const formatDate = (iso: string) => dateFormat.format(asDate(iso)).replace("Sept", "Sep");
const monthName = (iso: string) => monthFormat.format(asDate(iso));

export function formatValue(key: FieldKey, value: string) {
  if (value === "") return "";
  if (key === "since") return formatDate(value);
  if (key === "seats") return Number(value).toLocaleString("en-US");
  return value;
}

/* ---------------------------------------------------------------- Writing */

function quote(text: string) {
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** The rows as they were in the file, with the reason each was left out. */
export function leftOutCsv(source: Source, rows: { index: number; reason: string }[]) {
  return [
    [...source.headers, "Reason"],
    ...rows.map(({ index, reason }) => [...source.rows[index], reason]),
  ]
    .map((cells) => cells.map(quote).join(","))
    .join("\n");
}

export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
