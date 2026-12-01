import { Aurora } from "honestui/shaders";

export default function AuroraLight() {
  return (
    <section className="relative h-64 w-full overflow-hidden rounded-xl bg-[#f6f7fb]">
      <div className="absolute inset-0">
        <Aurora
          className="size-full"
          colorStops={["#0f9f7a", "#2f6fdb", "#7a4fd6"]}
          height={0.4}
          intensity={0.45}
          speed={0.6}
        />
      </div>
      <p className="relative px-6 pt-8 text-center text-xl font-medium tracking-tight text-neutral-900">
        Good morning, Priya
      </p>
    </section>
  );
}
