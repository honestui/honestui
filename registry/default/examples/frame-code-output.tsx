import {
  Frame,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/default/ui/frame"

const lines = [
  "Compiled in 824 ms",
  "Checked 148 files",
  "42 tests passed, 0 failed",
]

export default function FrameCodeOutput() {
  return (
    <Frame className="w-full max-w-md">
      <FrameHeader>
        <FrameTitle>Build output</FrameTitle>
      </FrameHeader>
      <FramePanel>
        <pre className="overflow-x-auto font-mono text-xs leading-6 text-muted-foreground">
          {lines.join("\n")}
        </pre>
      </FramePanel>
      <FrameFooter className="text-xs text-muted-foreground">
        Finished at 10:42
      </FrameFooter>
    </Frame>
  )
}
