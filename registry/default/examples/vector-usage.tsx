import { Abstract1Shapes, Scribble1Sketch } from "honestui/vectors"

export default function VectorUsage() {
  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-primary)] p-[var(--hui-space-7)]">
      <Abstract1Shapes
        aria-hidden="true"
        className="absolute -end-6 -top-6 size-32 text-[var(--hui-color-viz-blue-8)]"
      />
      <p className="relative max-w-56 text-xl font-medium">Workshops for small teams</p>
      <Scribble1Sketch
        aria-hidden="true"
        className="relative mt-2 h-6 w-32 text-[var(--hui-color-viz-orange-9)]"
      />
      <p className="relative mt-3 text-sm text-[var(--hui-color-foreground-base-secondary)]">
        Two hours, online, every Thursday.
      </p>
    </div>
  )
}
