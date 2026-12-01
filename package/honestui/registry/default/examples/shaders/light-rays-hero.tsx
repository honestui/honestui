import { LightRays } from "honestui/shaders";

export default function LightRaysHero() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl bg-[#0a0d14] text-center text-white">
      <LightRays className="absolute inset-0" followMouse={false} lightSpread={0.8} rayLength={3} fadeDistance={2} raysColor="#ffe3bd" raysSpeed={0.6} />
      <div className="relative px-6 pt-28 pb-14">
        <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Opening night</h3>
        <p className="mx-auto mt-3 max-w-xs text-[15px] leading-6 text-white/75">
          Nine short plays, one stage. Doors at 19:30.
        </p>
      </div>
    </section>
  );
}
