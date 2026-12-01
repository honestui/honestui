import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/default/ui/frame"

const files = [
  { name: "Brand guidelines.pdf", size: "4.2 MB" },
  { name: "Launch photos", size: "186 MB" },
  { name: "Press kit.zip", size: "62 MB" },
]

export default function FrameDemo() {
  return (
    <Frame className="w-full max-w-md">
      <FrameHeader>
        <FrameTitle>Shared files</FrameTitle>
        <FrameDescription>Anyone with the link can view these.</FrameDescription>
      </FrameHeader>
      <FramePanel>
        <ul className="grid gap-3 text-sm">
          {files.map((file) => (
            <li key={file.name} className="flex justify-between gap-4">
              <span>{file.name}</span>
              <span className="text-muted-foreground">{file.size}</span>
            </li>
          ))}
        </ul>
      </FramePanel>
      <FrameFooter className="text-xs text-muted-foreground">
        Updated March 4, 2026
      </FrameFooter>
    </Frame>
  )
}
