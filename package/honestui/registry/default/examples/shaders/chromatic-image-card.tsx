import { ChromaticImage } from "honestui/shaders";

export default function ChromaticImageCard() {
  return (
    <figure className="w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background">
      <ChromaticImage
        alt="Blue and orange apartment buildings against a clear sky."
        chromaticShift={0.02}
        className="h-56"
        displacement={0.03}
        src="https://images.unsplash.com/photo-1553933420-77617bac448e?auto=format&fit=crop&w=1600&q=85"
        tilt={0}
        zoom={0.08}
      />
      <figcaption className="p-5">
        <p className="text-base font-medium text-foreground">Color block</p>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">
          Prints from the new city series. Edition of 50.
        </p>
      </figcaption>
    </figure>
  );
}
