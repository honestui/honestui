"use client";

import {
  buildShaderCode,
  ShaderColorControl,
  ShaderPlayground,
  ShaderSelectControl,
  ShaderSliderControl,
  ShaderSwitchControl,
  useShaderSettings,
} from "@/components/docs/shaders/shader-playground";
import { MagnetField, type MagnetFieldFade } from "honestui/shaders";

interface MagnetFieldSettings {
  gap: number;
  needleLength: number;
  lineWidth: number;
  color: string;
  opacity: number;
  scale: number;
  speed: number;
  interactive: boolean;
  highlightColor: string;
  highlightRadius: number;
  fade: MagnetFieldFade;
  paused: boolean;
}

const defaults: MagnetFieldSettings = {
  gap: 26,
  needleLength: 14,
  lineWidth: 1.5,
  color: "currentColor",
  opacity: 0.56,
  scale: 1,
  speed: 1,
  interactive: true,
  highlightColor: "#3b82f6",
  highlightRadius: 180,
  fade: "radial",
  paused: false,
};

export default function MagnetFieldDemo() {
  const { settings, update, reset } = useShaderSettings(defaults);
  const code = buildShaderCode({
    componentName: "MagnetField",
    props: Object.entries(settings) as [string, string | number | boolean][],
  });

  return (
    <ShaderPlayground
      code={code}
      onReset={reset}
      preview={
        <div className="bg-background text-foreground relative size-full">
          <MagnetField className="absolute inset-0" {...settings} />
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <p className="text-foreground text-2xl font-medium tracking-tight">Find your direction.</p>
          </div>
        </div>
      }
      title="Magnet Field"
    >
      <ShaderSelectControl
        label="Fade"
        onChange={(value) => update("fade", value as MagnetFieldFade)}
        options={[
          { label: "None", value: "none" },
          { label: "Radial", value: "radial" },
          { label: "Edges", value: "edges" },
          { label: "Top", value: "top" },
          { label: "Bottom", value: "bottom" },
        ]}
        value={settings.fade}
      />
      <ShaderSliderControl label="Gap" max={64} min={12} onChange={(value) => update("gap", value)} step={1} value={settings.gap} />
      <ShaderSliderControl label="Needle length" max={48} min={2} onChange={(value) => update("needleLength", value)} step={1} value={settings.needleLength} />
      <ShaderSliderControl label="Line width" max={4} min={0.5} onChange={(value) => update("lineWidth", value)} step={0.25} value={settings.lineWidth} />
      <ShaderSliderControl label="Opacity" max={1} min={0.05} onChange={(value) => update("opacity", value)} step={0.05} value={settings.opacity} />
      <ShaderSliderControl label="Scale" max={3} min={0.3} onChange={(value) => update("scale", value)} step={0.05} value={settings.scale} />
      <ShaderSliderControl label="Speed" max={3} min={0} onChange={(value) => update("speed", value)} step={0.05} value={settings.speed} />
      <ShaderColorControl label="Highlight color" onChange={(value) => update("highlightColor", value)} value={settings.highlightColor} />
      <ShaderSliderControl label="Highlight radius" max={360} min={40} onChange={(value) => update("highlightRadius", value)} step={10} value={settings.highlightRadius} />
      <ShaderSwitchControl checked={settings.interactive} label="Follow pointer" onChange={(value) => update("interactive", value)} />
      <ShaderSwitchControl checked={settings.paused} label="Paused" onChange={(value) => update("paused", value)} />
    </ShaderPlayground>
  );
}
