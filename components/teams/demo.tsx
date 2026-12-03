"use client";

import { useState } from "react";

import landing from "@/components/landing/landing.module.css";
import { RebuildStage } from "@/components/teams/rebuild-stage";
import styles from "@/components/teams/teams.module.css";

/** What changed, as the landing page's notes: the old line struck out, the new one under it. */
const NOTES = [
  {
    was: "Apply to all",
    now: "Review 48 changes",
    title: "See every change first",
    text: "Each product shows its current and new price before anything is saved.",
  },
  {
    was: "✓ Prices updated.",
    now: "46 of 48 updated",
    title: "Count what happened",
    text: "The old screen said it worked while two rows failed. The result now counts both.",
  },
  {
    was: "Which rows failed?",
    now: "Summit Pack: locked",
    title: "Name every failure",
    text: "Each failed row is named, with the reason, so nobody has to go looking.",
  },
];

type Focus = { line: number; side: "before" | "after" };

/**
 * The stage, with what changed written under it as the landing page's notes.
 * Pointing at a note marks the parts of the screen it's about and pulls the
 * stage over: the struck line shows the old screen, the rest the rebuild.
 */
export function Demo() {
  const [focus, setFocus] = useState<Focus | null>(null);

  return (
    <>
      <RebuildStage focus={focus} />

      <div
        className={`${landing.notes} ${styles.changes}`}
        onMouseLeave={() => setFocus(null)}
      >
        {NOTES.map((note, index) => (
          <div
            data-active={focus?.line === index || undefined}
            key={note.title}
            onMouseEnter={() => setFocus({ line: index, side: "after" })}
          >
            <p aria-hidden="true" className={landing.noteSpecimen}>
              <del onMouseEnter={(event) => {
                event.stopPropagation();
                setFocus({ line: index, side: "before" });
              }}
              >
                {note.was}
              </del>
              <ins onMouseEnter={() => setFocus({ line: index, side: "after" })}>
                {note.now}
              </ins>
            </p>
            <h3>{note.title}</h3>
            <p>{note.text}</p>
          </div>
        ))}
      </div>
    </>
  );
}
