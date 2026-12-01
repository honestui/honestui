"use client"

import * as React from "react"
import {
  Pause as PauseIcon,
  Play as PlayIcon,
  SkipBack as SkipBackIcon,
  SkipForward as SkipForwardIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
} from "@/registry/default/ui/toolbar"

const tracks = ["Morning standup", "Design review", "Customer call"]

export default function ToolbarMediaControls() {
  const [playing, setPlaying] = React.useState(false)
  const [track, setTrack] = React.useState(0)

  const skip = (step: number) =>
    setTrack((track + step + tracks.length) % tracks.length)

  return (
    <div className="grid justify-items-center gap-3">
      <p className="text-sm">{tracks[track]}</p>
      <Toolbar aria-label="Playback">
        <ToolbarGroup>
          <ToolbarButton
            render={<Button variant="ghost" size="icon" />}
            aria-label="Previous recording"
            onClick={() => skip(-1)}
          >
            <SkipBackIcon aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            render={<Button variant="ghost" size="icon" />}
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? (
              <PauseIcon aria-hidden="true" />
            ) : (
              <PlayIcon aria-hidden="true" />
            )}
          </ToolbarButton>
          <ToolbarButton
            render={<Button variant="ghost" size="icon" />}
            aria-label="Next recording"
            onClick={() => skip(1)}
          >
            <SkipForwardIcon aria-hidden="true" />
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>
    </div>
  )
}
