import { Aurora } from "honestui/shaders";

export default function AuroraHero() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl bg-[#0b0f1a] text-center text-white">
      <div className="absolute inset-0">
        <Aurora className="size-full" height={0.72} intensity={0.75} />
      </div>
      <div className="relative px-6 pt-44 pb-12">
        <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Northern lights, live
        </h3>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-6 text-white/75">
          Tonight’s forecast for Tromsø, updated every ten minutes.
        </p>
        <button
          type="button"
          className="mt-6 h-10 cursor-pointer rounded-lg bg-white px-4 text-sm font-medium text-neutral-950 outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0f1a]"
        >
          See the forecast
        </button>
      </div>
    </section>
  );
}
