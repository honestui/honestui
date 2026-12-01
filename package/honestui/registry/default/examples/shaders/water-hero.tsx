import { Water } from "honestui/shaders";

export default function WaterHero() {
  return (
    <section className="relative h-80 w-full overflow-hidden rounded-xl bg-[#1d7a8c] text-white">
      <div className="absolute inset-0">
        <Water
          className="size-full"
          deepColor="#0a4f63"
          distortion={0.4}
          intensity={0.55}
          scale={1.6}
          shallowColor="#23939c"
        />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-[#052b36] to-transparent px-7 pt-24 pb-7">
        <h3 className="text-2xl font-semibold tracking-tight">The pool opens June 1</h3>
        <p className="mt-1 text-sm text-white/85">Lanes from 6:00, families from 10:00.</p>
      </div>
    </section>
  );
}
