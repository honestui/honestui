import { AspectRatio } from "@/registry/default/ui/aspect-ratio"

export default function AspectRatioDemo() {
  return (
    <figure className="m-0 w-full max-w-md">
      <AspectRatio
        ratio={16 / 9}
        className="rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)]"
      >
        <img
          src="https://picsum.photos/id/29/1280/720?grayscale"
          alt="Snowy mountains behind a wooded valley"
          width={1280}
          height={720}
        />
      </AspectRatio>
      <figcaption className="mt-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)]">
        The valley above the north trailhead, in a 16:9 frame.
      </figcaption>
    </figure>
  )
}
