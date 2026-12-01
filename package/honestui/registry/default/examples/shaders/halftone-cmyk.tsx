import { Halftone } from "honestui/shaders";

const src = "https://images.unsplash.com/photo-1776348568867-24146d18b736?auto=format&fit=crop&w=1200&q=85";

export default function HalftoneCmyk() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <figure>
        <Halftone
          alt="An alpine lake at sunset, printed in overlapping cyan, magenta, yellow, and black dots."
          className="h-64 rounded-xl"
          cellSize={6}
          mode="cmyk"
          src={src}
        />
        <figcaption className="mt-2 text-center text-[13px] text-muted-foreground">CMYK</figcaption>
      </figure>
      <figure>
        <Halftone
          alt="The same lake, printed as dark blue lines on cream paper."
          angle={20}
          cellSize={7}
          className="h-64 rounded-xl"
          inkColor="#1d2f6f"
          paperColor="#f4efe2"
          shape="line"
          src={src}
        />
        <figcaption className="mt-2 text-center text-[13px] text-muted-foreground">Line screen</figcaption>
      </figure>
    </div>
  );
}
