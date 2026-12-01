"use client";

import { useState } from "react";

import { ReorderList } from "@/registry/default/animated/reorder-list";

const TRACKS = [
  { id: "harbor", title: "Harbor Lights", length: "3:42" },
  { id: "paper", title: "Paper Maps", length: "4:05" },
  { id: "north", title: "North of Here", length: "2:58" },
  { id: "low", title: "Low Tide", length: "5:16" },
];

export default function ReorderListWholeRow() {
  const [tracks, setTracks] = useState(TRACKS);
  const [locked, setLocked] = useState(false);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <p className="text-sm font-semibold text-foreground">Playlist</p>
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-muted-foreground">
          <input
            type="checkbox"
            checked={locked}
            onChange={(event) => setLocked(event.target.checked)}
            className="size-4 accent-foreground"
          />
          Lock order
        </label>
      </div>
      <ReorderList
        label="Playlist"
        items={tracks}
        onReorder={setTracks}
        getKey={(track) => track.id}
        getLabel={(track) => track.title}
        handle={false}
        disabled={locked}
        renderItem={(track, { active }) => (
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className={active ? "font-semibold text-foreground" : "text-foreground"}>{track.title}</span>
            <span className="text-muted-foreground tabular-nums">{track.length}</span>
          </div>
        )}
      />
    </div>
  );
}
