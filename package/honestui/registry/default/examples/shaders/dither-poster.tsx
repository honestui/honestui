import { DitherShader } from "honestui/shaders";

export default function DitherPoster() {
  return (
    <article className="w-full max-w-xs overflow-hidden rounded-xl bg-[#f3ead8] text-[#1c2340]">
      <DitherShader
        className="h-72"
        alt="Apartment buildings against a clear sky, printed in navy blocks on cream."
        brightness={-0.05}
        colorMode="duotone"
        ditherMode="bayer"
        gridSize={3}
        primaryColor="#1c2340"
        secondaryColor="#f3ead8"
        src="https://images.unsplash.com/photo-1553933420-77617bac448e?auto=format&fit=crop&w=1200&q=85"
      />
      <div className="p-5">
        <h3 className="text-2xl font-bold tracking-tight">Open House</h3>
        <p className="mt-1 text-sm">Architecture weekend, 12 and 13 September</p>
      </div>
    </article>
  );
}
