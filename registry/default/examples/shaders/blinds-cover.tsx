import { GradientBlinds } from "honestui/shaders";

export default function BlindsCover() {
  return (
    <article className="relative h-80 w-full max-w-md overflow-hidden rounded-xl bg-[#101828] text-white">
      <div className="absolute inset-0">
        <GradientBlinds
          className="size-full"
          gradientColors={["#0f2a4a", "#3f6fb5", "#e9a56b"]}
          angle={0}
          blindCount={7}
          noise={0.1}
          spotlightRadius={1.6}
          mixBlendMode="normal"
        />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/95 via-black/75 to-transparent px-6 pt-24 pb-6">
        <p className="text-[13px] text-white/80">Issue 12</p>
        <h3 className="mt-1 text-2xl font-semibold tracking-tight">The architecture of shade</h3>
      </div>
    </article>
  );
}
