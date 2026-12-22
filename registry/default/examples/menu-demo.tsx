"use client"

import { useState } from "react"
import {
  Pause as PauseIcon,
  Play as PlayIcon,
  SkipBack as SkipBackIcon,
  SkipForward as SkipForwardIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuSub,
  MenuSubPopup,
  MenuSubTrigger,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuDemo() {
  const tracks = ["Daybreak", "Afterglow", "In transit"]
  const [track, setTrack] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [playlist, setPlaylist] = useState("")
  const [shuffle, setShuffle] = useState(true)
  const [repeat, setRepeat] = useState(false)
  const [sortBy, setSortBy] = useState("artist")

  function skip(step: number) {
    setTrack((track + step + tracks.length) % tracks.length)
    setPlaylist("")
  }
  return (
    <div className="flex w-full max-w-sm flex-wrap items-center gap-3">
      <div
        aria-hidden="true"
        className="relative size-14 overflow-hidden rounded-lg bg-linear-to-br from-indigo-950 via-violet-500 to-amber-200"
      >
        <div className="absolute inset-x-3 top-2 aspect-square rounded-full bg-orange-200" />
        <div className="absolute -inset-x-2 top-8 h-8 -rotate-12 bg-linear-to-b from-indigo-400 to-indigo-950" />
      </div>
      <div role="status" className="flex-1 text-sm font-semibold">
        <span data-track={JSON.stringify(tracks)}>{tracks[track]}</span>
        <p className="text-xs font-normal text-muted-foreground">
          {playlist || (playing ? "Playing" : "Paused")}
        </p>
      </div>
      <Menu>
        <MenuTrigger render={<Button variant="secondary" />}>
          Playback
        </MenuTrigger>
        <MenuPopup>
          <MenuGroup>
            <MenuGroupLabel>Playback</MenuGroupLabel>
            <MenuItem
              data-playback="play"
              disabled={playing}
              onClick={() => {
                setPlaying(true)
                setPlaylist("")
              }}
            >
              <PlayIcon className="opacity-72" />
              Play
            </MenuItem>
            <MenuItem
              data-playback="pause"
              disabled={!playing}
              onClick={() => {
                setPlaying(false)
                setPlaylist("")
              }}
            >
              <PauseIcon className="opacity-72" />
              Pause
            </MenuItem>
            <MenuItem data-playback="previous" onClick={() => skip(-1)}>
              <SkipBackIcon className="opacity-72" />
              Previous
            </MenuItem>
            <MenuItem data-playback="next" onClick={() => skip(1)}>
              <SkipForwardIcon className="opacity-72" />
              Next
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>Queue options</MenuSubTrigger>
            <MenuSubPopup>
              <MenuCheckboxItem checked={shuffle} onCheckedChange={setShuffle}>
                Shuffle
              </MenuCheckboxItem>
              <MenuCheckboxItem checked={repeat} onCheckedChange={setRepeat}>
                Repeat
              </MenuCheckboxItem>
              <MenuCheckboxItem disabled>Enhanced audio</MenuCheckboxItem>
              <MenuSeparator />
              <MenuGroup>
                <MenuGroupLabel>Sort by</MenuGroupLabel>
                <MenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                  <MenuRadioItem value="artist">Artist</MenuRadioItem>
                  <MenuRadioItem value="album">Album</MenuRadioItem>
                  <MenuRadioItem value="title">Title</MenuRadioItem>
                </MenuRadioGroup>
              </MenuGroup>
            </MenuSubPopup>
          </MenuSub>
          <MenuSub>
            <MenuSubTrigger>Add to playlist</MenuSubTrigger>
            <MenuSubPopup>
              <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Jazz")}>
                Jazz
              </MenuItem>
              <MenuSub>
                <MenuSubTrigger>Rock</MenuSubTrigger>
                <MenuSubPopup>
                  <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Hard rock")}>
                    Hard rock
                  </MenuItem>
                  <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Soft rock")}>
                    Soft rock
                  </MenuItem>
                  <MenuItem data-playback="playlist"
                    onClick={() => setPlaylist("Added to Classic rock")}
                  >
                    Classic rock
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Metal")}>
                    Metal
                  </MenuItem>
                  <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Punk")}>
                    Punk
                  </MenuItem>
                  <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Grunge")}>
                    Grunge
                  </MenuItem>
                  <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Alternative")}>
                    Alternative
                  </MenuItem>
                  <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Indie")}>
                    Indie
                  </MenuItem>
                  <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Electronic")}>
                    Electronic
                  </MenuItem>
                </MenuSubPopup>
              </MenuSub>
              <MenuItem data-playback="playlist" onClick={() => setPlaylist("Added to Pop")}>
                Pop
              </MenuItem>
            </MenuSubPopup>
          </MenuSub>
        </MenuPopup>
      </Menu>
    </div>
  )
}
