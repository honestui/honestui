"use client"

import * as React from "react"

import { TranscriptViewer, type TranscriptSegment } from "@/registry/honest-ai/ai/transcript-viewer"

// Sample lines with made-up timings, from late in a long meeting.
const segments: TranscriptSegment[] = [
  { id: "a", speaker: "Priya", start: 3604, end: 3609, text: "Before we close, who owns the follow-up email?" },
  { id: "b", speaker: "Dana", start: 3609.5, end: 3615, text: "I will write it today. Sam, can you send me the final numbers?" },
  { id: "c", speaker: "Sam", start: 3615.5, end: 3621, text: "Yes, they will be in the shared folder by three." },
  { id: "d", speaker: "Priya", start: 3621.5, end: 3626, text: "Then we are done. Thanks, everyone." },
]

/** No audio plays. Choosing a line moves the highlight, as your player would. */
export default function TranscriptViewerLines() {
  const [time, setTime] = React.useState(3612)

  return (
    <div className="w-full max-w-[34rem]">
      <TranscriptViewer
        segments={segments}
        currentTime={time}
        onSeek={setTime}
        labels={{ title: "Planning meeting" }}
      />
    </div>
  )
}
