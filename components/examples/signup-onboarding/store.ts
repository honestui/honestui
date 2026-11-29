"use client";

import { useSyncExternalStore } from "react";

import { KINDS, type KindId, type PaletteId, type Service, type Week } from "./data";
import { slugOf } from "./model";

export const STEPS = ["start", "code", "name", "hours", "services", "look", "live"] as const;
export type Step = (typeof STEPS)[number];

export type Booking = { service: string; ahead: number; start: number };

export type Draft = {
  /** The furthest step reached, so a link cannot skip ahead. */
  reached: number;
  email: string;
  passkey: boolean;
  name: string;
  kind: KindId | null;
  week: Week | null;
  services: Service[] | null;
  palette: PaletteId | null;
  /** The address, once it has been typed over. */
  slug: string | null;
  booking: Booking | null;
  done: string[];
};

const EMPTY: Draft = {
  reached: 0,
  email: "",
  passkey: false,
  name: "",
  kind: null,
  week: null,
  services: null,
  palette: null,
  slug: null,
  booking: null,
  done: ["page"],
};

const KEY = "ajar-draft";
let current: Draft | null = null;
const listeners = new Set<() => void>();

function read(): Draft {
  if (current) return current;
  current = EMPTY;
  try {
    const kept = window.sessionStorage.getItem(KEY);
    if (kept) current = { ...EMPTY, ...(JSON.parse(kept) as Partial<Draft>) };
  } catch {
    // Without storage the draft lasts as long as the page.
  }
  return current;
}

function write(next: Draft) {
  current = next;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // As above.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function change(patch: Partial<Draft>) {
  write({ ...read(), ...patch });
}

let made = 0;
export const newId = () => `s${Date.now().toString(36)}${made++}`;

/** Choosing what the place does fills in the rest, and leaves what has been changed by hand. */
export function chooseKind(kind: KindId) {
  const before = read();
  const was = before.kind ? KINDS[before.kind] : null;
  const same = <T,>(value: T | null, base: T | undefined) => value === null || JSON.stringify(value) === JSON.stringify(base);
  const plain = before.services?.map(({ name, minutes, price }) => ({ name, minutes, price })) ?? null;
  write({
    ...before,
    kind,
    week: same(before.week, was?.week) ? KINDS[kind].week : before.week,
    services: same(plain, was?.services) ? KINDS[kind].services.map((service) => ({ ...service, id: newId() })) : before.services,
    palette: same(before.palette, was?.palette) ? KINDS[kind].palette : before.palette,
  });
}

export function startAgain() {
  write(EMPTY);
  go("start");
}

export function go(step: Step) {
  const before = read();
  const index = STEPS.indexOf(step);
  if (index > before.reached) write({ ...before, reached: index });
  window.location.hash = step;
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function useDraft() {
  const draft = useSyncExternalStore(subscribe, read, () => EMPTY);
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  const asked = STEPS.indexOf(hash as Step);
  const index = Math.min(asked < 0 ? 0 : asked, draft.reached);
  return { draft, index, step: STEPS[index], slug: draft.slug ?? slugOf(draft.name) };
}

export type Setup = ReturnType<typeof useDraft>;
