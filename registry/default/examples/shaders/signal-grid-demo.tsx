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
import { SignalGrid, type SignalGridFade } from "honestui/shaders";

interface SignalGridSettings {
  cellSize: number;
  lineWidth: number;
  color: string;
  opacity: number;
  signalColor: string;
  signalLength: number;
  density: number;
  speed: number;
  interactive: boolean;
  highlightRadius: number;
  fade: SignalGridFade;
  paused: boolean;
}

const defaults: SignalGridSettings = {
  cellSize: 48,
  lineWidth: 1,
  color: "currentColor",
  opacity: 0.12,
  signalColor: "#3b82f6",
  signalLength: 140,
  density: 0.4,
  speed: 1,
  interactive: true,
  highlightRadius: 200,
  fade: "radial",
  paused: false,
};

export default function SignalGridDemo() {
  const { settings, update, reset } = useShaderSettings(defaults);
  const code = buildShaderCode({
    componentName: "SignalGrid",
    props: Object.entries(settings) as [string, string | number | boolean][],
  });

  return (
    <ShaderPlayground
      code={code}
      onReset={reset}
      preview={
        <div className="bg-background text-foreground relative size-full">
          <SignalGrid className="absolute inset-0" {...settings} />
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <p className="text-foreground text-2xl font-medium tracking-tight">Every request, traced.</p>
          </div>
        </div>
      }
      title="Signal Grid"
    >
      <ShaderSelectControl
        label="Fade"
        onChange={(value) => update("fade", value as SignalGridFade)}
        options={[
          { label: "None", value: "none" },
          { label: "Radial", value: "radial" },
          { label: "Edges", value: "edges" },
          { label: "Top", value: "top" },
          { label: "Bottom", value: "bottom" },
        ]}
        value={settings.fade}
      />
      <ShaderSliderControl label="Cell size" max={120} min={16} onChange={(value) => update("cellSize", value)} step={2} value={settings.cellSize} />
      <ShaderSliderControl label="Line width" max={3} min={0.5} onChange={(value) => update("lineWidth", value)} step={0.25} value={settings.lineWidth} />
      <ShaderSliderControl label="Opacity" max={0.6} min={0.02} onChange={(value) => update("opacity", value)} step={0.01} value={settings.opacity} />
      <ShaderColorControl label="Signal color" onChange={(value) => update("signalColor", value)} value={settings.signalColor} />
      <ShaderSliderControl label="Signal length" max={400} min={20} onChange={(value) => update("signalLength", value)} step={10} value={settings.signalLength} />
      <ShaderSliderControl label="Density" max={1} min={0} onChange={(value) => update("density", value)} step={0.05} value={settings.density} />
      <ShaderSliderControl label="Speed" max={3} min={0} onChange={(value) => update("speed", value)} step={0.05} value={settings.speed} />
      <ShaderSliderControl label="Highlight radius" max={400} min={40} onChange={(value) => update("highlightRadius", value)} step={10} value={settings.highlightRadius} />
      <ShaderSwitchControl checked={settings.interactive} label="Pointer highlight" onChange={(value) => update("interactive", value)} />
      <ShaderSwitchControl checked={settings.paused} label="Paused" onChange={(value) => update("paused", value)} />
    </ShaderPlayground>
  );
}
