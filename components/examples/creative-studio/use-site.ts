"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { useUndoableAction } from "@/registry/default/product/undoable-action/undoable-action";

import { INDEX, PROJECTS } from "./data";

const COUNT = PROJECTS.length;
const SECTIONS = ["work", "studio", "contact"];

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export const hrefFor = (id: string) => `#project/${id}`;

export function useSite() {
  /** Any whole number, since the row goes round. */
  const [position, setPosition] = useState(0);
  const [variants, setVariants] = useState<number[]>(() => PROJECTS.map(() => 0));
  const [opened, setOpened] = useState<number | null>(null);
  const [turned, setTurned] = useState({ project: -1, amount: 0 });
  const undoable = useUndoableAction({ duration: 8000, max: 1 });

  // The address holds the open project or the section, so links, Back, and reload all work.
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  const [place, id] = hash.split("/");
  const solo = place === "project" ? (INDEX.get(id) ?? null) : null;
  const front = ((Math.round(position) % COUNT) + COUNT) % COUNT;

  useEffect(() => {
    if (solo === null && SECTIONS.includes(place)) document.getElementById(place)?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [place, solo]);

  // Coming back from a project leaves it in the middle of the row.
  const [lastSolo, setLastSolo] = useState(solo);
  if (solo !== lastSolo) {
    setLastSolo(solo);
    if (solo !== null && solo !== front) {
      const around = (((solo - front) % COUNT) + COUNT) % COUNT;
      setPosition(Math.round(position) + (around > COUNT / 2 ? around - COUNT : around));
    }
  }

  const shown = solo ?? front;
  return {
    position,
    setPosition,
    step: (by: number) => setPosition((current) => Math.round(current) + by),
    front,
    solo,
    shown,
    variants,
    variant: PROJECTS[shown].variants[variants[shown]],
    choose: (project: number, variant: number) =>
      setVariants((all) => all.map((value, index) => (index === project ? variant : value))),
    open: solo !== null && opened === solo,
    setOpen: (open: boolean) => setOpened(open ? solo : null),
    turn: turned.project === solo ? turned.amount : 0,
    setTurn: (next: (amount: number) => number) =>
      setTurned((current) => ({
        project: solo ?? -1,
        amount: next(current.project === solo ? current.amount : 0),
      })),
    undoable,
  };
}

export type Site = ReturnType<typeof useSite>;
