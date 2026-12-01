import { PerspectiveGrid } from "honestui/shaders";

export default function PerspectiveGridLaunch() {
  return (
    <section className="relative h-96 w-full overflow-hidden rounded-xl bg-[#0a0a14] text-center text-white">
      <div className="absolute inset-0">
        <PerspectiveGrid
          className="size-full"
          color="#a78bfa"
          glow={0.8}
          glowColor="#ec4899"
          horizon={0.45}
          opacity={0.6}
        />
      </div>
      <div className="relative px-6 pt-14">
        <p className="text-sm text-white/75">June 9 to 13</p>
        <h3 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Launch week</h3>
      </div>
    </section>
  );
}
