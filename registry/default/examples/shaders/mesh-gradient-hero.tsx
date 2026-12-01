import { MeshGradient } from "honestui/shaders";

export default function MeshGradientHero() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl bg-[#f2ece6] text-neutral-900">
      <div className="absolute inset-0">
        <MeshGradient
          className="size-full"
          colors={["#fbf7f1", "#f3ddd0", "#dfe6f3"]}
          grain={0.15}
          sharpness={0.2}
          speed={0.3}
        />
      </div>
      <div className="relative px-8 py-16">
        <h3 className="max-w-sm text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Furniture for slow mornings
        </h3>
        <p className="mt-3 max-w-xs text-[15px] leading-6 text-neutral-700">
          Solid oak, linen, and wool, made to order in Porto.
        </p>
      </div>
    </section>
  );
}
