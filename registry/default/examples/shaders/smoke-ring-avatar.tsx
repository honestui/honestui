import { SmokeRing } from "honestui/shaders";

export default function SmokeRingAvatar() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center rounded-xl bg-[#140d0a] px-6 pb-8 text-center text-white">
      <div className="relative size-64">
        <SmokeRing
          className="size-full"
          colors={["#fff1d6", "#f6a354", "#7a2e12"]}
          innerGlow={0}
          radius={0.3}
          thickness={0.3}
        />
        <div className="absolute inset-0 grid place-items-center">
          <span className="grid size-20 place-items-center rounded-full bg-[#2a1a12] text-2xl font-medium">MK</span>
        </div>
      </div>
      <p className="text-base font-medium">Mara Kessler</p>
      <p className="mt-1 text-sm text-white/75">On air since 20:00</p>
    </div>
  );
}
