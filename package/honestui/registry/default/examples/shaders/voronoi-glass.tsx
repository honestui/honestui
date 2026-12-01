import { Voronoi } from "honestui/shaders";

export default function VoronoiGlass() {
  return (
    <div className="h-72 w-full overflow-hidden rounded-xl bg-[#2b4a6f]">
      <Voronoi
        className="size-full"
        colors={["#c8553d", "#f0b34a", "#2f6f73", "#2b4a6f", "#e9d8b4", "#7d3b5c"]}
        edgeColor="#1a1410"
        edgeWidth={4}
        glow={0}
        jitter={1}
        scale={4}
        shading={0.35}
        speed={0.2}
      />
    </div>
  );
}
