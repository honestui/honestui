import { DitherWave } from "honestui/shaders";

export default function DitherWaveCard() {
  return (
    <DitherWave
      className="h-80 w-full max-w-sm rounded-xl border border-border"
      color="#0f766e"
      dotSize={4}
      softness={18}
    >
      <div className="px-6 pt-6 text-white">
        <p className="text-sm text-white/85">Balance</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">$12,480.00</p>
      </div>
    </DitherWave>
  );
}
