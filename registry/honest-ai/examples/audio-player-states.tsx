"use client"

import { AudioPlayer } from "@/registry/honest-ai/ai/audio-player"

// Not a playable file, so the player shows its error.
const brokenFile = "data:audio/wav;base64,AAAA"

export default function AudioPlayerStates() {
  return (
    <div className="flex w-full max-w-[30rem] min-w-0 flex-col gap-[var(--hui-space-4)]">
      <AudioPlayer title="Weekly sync · Recording is being prepared" />
      <AudioPlayer src={brokenFile} title="Voice memo · Pricing review" />
    </div>
  )
}
