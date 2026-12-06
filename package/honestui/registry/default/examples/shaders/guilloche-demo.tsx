"use client";

import {
  buildShaderCode,
  ShaderPlayground,
  ShaderSelectControl,
  ShaderSliderControl,
  ShaderSwitchControl,
  useShaderSettings,
} from "@/components/docs/shaders/shader-playground";
import { Guilloche, type GuillocheFade, type GuillocheVariant } from "honestui/shaders";

interface GuillocheSettings {
  variant: GuillocheVariant;
  color: string;
  opacity: number;
  lineWidth: number;
  rings: number;
  lines: number;
  petals: number;
  amplitude: number;
  scale: number;
  speed: number;
  interactive: boolean;
  fade: GuillocheFade;
  paused: boolean;
}

const defaults: GuillocheSettings = {
  variant: "rosette",
  color: "currentColor",
  opacity: 0.45,
  lineWidth: 1,
  rings: 3,
  lines: 8,
  petals: 12,
  amplitude: 1,
  scale: 1,
  speed: 1,
  interactive: true,
  fade: "none",
  paused: false,
};

export default function GuillocheDemo() {
  const { settings, update, reset } = useShaderSettings(defaults);
  const code = buildShaderCode({
    componentName: "Guilloche",
    props: Object.entries(settings) as [string, string | number | boolean][],
  });

  return (
    <ShaderPlayground
      code={code}
      onReset={reset}
      preview={
        <div className="bg-background text-foreground relative size-full">
          <Guilloche className="absolute inset-0" {...settings} />
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <p className="text-foreground text-2xl font-medium tracking-tight">Engraved, not printed.</p>
          </div>
        </div>
      }
      title="Guilloche"
    >
      <ShaderSelectControl
        label="Variant"
        onChange={(value) => update("variant", value as GuillocheVariant)}
        options={[
          { label: "Rosette", value: "rosette" },
          { label: "Band", value: "band" },
        ]}
        value={settings.variant}
      />
      <ShaderSelectControl
        label="Fade"
        onChange={(value) => update("fade", value as GuillocheFade)}
        options={[
          { label: "None", value: "none" },
          { label: "Radial", value: "radial" },
          { label: "Edges", value: "edges" },
          { label: "Top", value: "top" },
          { label: "Bottom", value: "bottom" },
        ]}
        value={settings.fade}
      />
      <ShaderSliderControl label="Rings" max={4} min={1} onChange={(value) => update("rings", value)} step={1} value={settings.rings} />
      <ShaderSliderControl label="Lines" max={16} min={2} onChange={(value) => update("lines", value)} step={1} value={settings.lines} />
      <ShaderSliderControl label="Petals" max={32} min={2} onChange={(value) => update("petals", value)} step={1} value={settings.petals} />
      <ShaderSliderControl label="Amplitude" max={2} min={0} onChange={(value) => update("amplitude", value)} step={0.05} value={settings.amplitude} />
      <ShaderSliderControl label="Line width" max={3} min={0.5} onChange={(value) => update("lineWidth", value)} step={0.25} value={settings.lineWidth} />
      <ShaderSliderControl label="Opacity" max={1} min={0.05} onChange={(value) => update("opacity", value)} step={0.05} value={settings.opacity} />
      <ShaderSliderControl label="Scale" max={2.5} min={0.4} onChange={(value) => update("scale", value)} step={0.05} value={settings.scale} />
      <ShaderSliderControl label="Speed" max={3} min={0} onChange={(value) => update("speed", value)} step={0.05} value={settings.speed} />
      <ShaderSwitchControl checked={settings.interactive} label="Twist with pointer" onChange={(value) => update("interactive", value)} />
      <ShaderSwitchControl checked={settings.paused} label="Paused" onChange={(value) => update("paused", value)} />
    </ShaderPlayground>
  );
}
