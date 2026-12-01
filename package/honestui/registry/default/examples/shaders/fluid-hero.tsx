"use client";

import { Fluid } from "honestui/shaders";

export default function FluidHero() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl bg-[#0b0d12] text-center text-white">
      <Fluid
        className="absolute inset-0"
        colorIntensity={0.18}
        colors={["#3d5afe", "#00a3a3"]}
        densityDissipation={1}
        dyeResolution={512}
        listenOnWindow
      />
      <div className="relative px-6 py-20">
        <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Mix something new</h3>
        <p className="mx-auto mt-3 max-w-xs text-[15px] leading-6 text-white/85">
          A color studio for people who think with their hands.
        </p>
        <button
          type="button"
          className="mt-6 h-10 cursor-pointer rounded-lg bg-white px-4 text-sm font-medium text-neutral-950 outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0d12]"
        >
          Open the studio
        </button>
      </div>
    </section>
  );
}
