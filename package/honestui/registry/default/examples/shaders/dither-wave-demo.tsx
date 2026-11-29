"use client";

import {
  ShaderColorControl,
  ShaderPlayground,
  ShaderSliderControl,
  ShaderSwitchControl,
  useShaderSettings,
} from "@/components/docs/shaders/shader-playground";
import { DitherWave } from "honestui/shaders";

interface DitherWaveSettings {
  color: string;
  dotSize: number;
  softness: number;
  foam: boolean;
  speed: number;
  paused: boolean;
}

const defaults: DitherWaveSettings = {
  color: "#2563ff",
  dotSize: 5,
  softness: 30,
  foam: true,
  speed: 1,
  paused: false,
};

// Split so the shader index does not read the sample as this file's export.
const SAMPLE_EXPORT = ["export", "function Demo()"].join(" ");

function buildCode(settings: DitherWaveSettings) {
  return `import { DitherWave } from "honestui/shaders"

${SAMPLE_EXPORT} {
  return (
    <DitherWave
      className="min-h-[600px]"
      color="${settings.color}"
      dotSize={${settings.dotSize}}
      softness={${settings.softness}}
      foam={${settings.foam}}
      speed={${settings.speed}}
      paused={${settings.paused}}
    >
      <div className="px-8 pt-26 text-center text-white">
        <h1 className="text-4xl leading-[1.06] font-medium tracking-[-0.04em] sm:text-[52px]">
          Ship on calm water.
        </h1>
        <p className="mx-auto mt-4 max-w-95 text-[15px] leading-normal">
          Plan, review, and release from one place.
        </p>
      </div>
    </DitherWave>
  )
}`;
}

export default function DitherWaveDemo() {
  const { settings, update, reset } = useShaderSettings(defaults);

  return (
    <ShaderPlayground
      code={buildCode(settings)}
      onReset={reset}
      preview={
        <DitherWave className="size-full" {...settings}>
          <div className="px-6 pt-10 text-center text-white sm:pt-14">
            <p className="text-3xl leading-[1.06] font-medium tracking-[-0.04em] sm:text-[40px]">
              Ship on calm water.
            </p>
            <p className="mx-auto mt-3 max-w-95 text-[15px] leading-normal">
              Plan, review, and release from one place.
            </p>
          </div>
        </DitherWave>
      }
      title="Dither Wave"
    >
      <ShaderColorControl label="Color" onChange={(value) => update("color", value)} value={settings.color} />
      <ShaderSliderControl label="Dot size" max={16} min={2} onChange={(value) => update("dotSize", value)} step={0.5} value={settings.dotSize} formatValue={(value) => `${value}px`} />
      <ShaderSliderControl label="Softness" max={60} min={0} onChange={(value) => update("softness", value)} step={1} value={settings.softness} formatValue={(value) => `${value}px`} />
      <ShaderSliderControl label="Speed" max={4} min={0} onChange={(value) => update("speed", value)} step={0.1} value={settings.speed} />
      <ShaderSwitchControl checked={settings.foam} label="Foam" onChange={(value) => update("foam", value)} />
      <ShaderSwitchControl checked={settings.paused} label="Paused" onChange={(value) => update("paused", value)} />
    </ShaderPlayground>
  );
}
