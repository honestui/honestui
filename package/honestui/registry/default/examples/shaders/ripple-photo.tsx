import { Ripple } from "honestui/shaders";

export default function RipplePhoto() {
  return (
    <figure className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-background">
      <Ripple
        alt="An alpine lake reflecting an orange sunset between dark mountain ridges."
        autoplay={2600}
        className="h-64"
        src="https://images.unsplash.com/photo-1776348568867-24146d18b736?auto=format&fit=crop&w=1600&q=85"
        strength={16}
        trigger="click"
      />
      <figcaption className="px-5 py-4 text-sm text-muted-foreground">
        Lake at dusk. Click or tap the water.
      </figcaption>
    </figure>
  );
}
