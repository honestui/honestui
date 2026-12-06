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
import { Truchet, type TruchetFade, type TruchetPattern } from "honestui/shaders";

interface TruchetSettings {
  pattern: TruchetPattern;
  tileSize: number;
  lineWidth: number;
  color: string;
  opacity: number;
  activity: number;
  speed: number;
  interactive: boolean;
  highlightColor: string;
  highlightRadius: number;
  fade: TruchetFade;
  paused: boolean;
}

const defaults: TruchetSettings = {
  pattern: "arcs",
  tileSize: 48,
  lineWidth: 1.25,
  color: "currentColor",
  opacity: 0.3,
  activity: 0.5,
  speed: 1,
  interactive: true,
  highlightColor: "#3b82f6",
  highlightRadius: 160,
  fade: "radial",
  paused: false,
};

export default function TruchetDemo() {
  const { settings, update, reset } = useShaderSettings(defaults);
  const code = buildShaderCode({
    componentName: "Truchet",
    props: Object.entries(settings) as [string, string | number | boolean][],
  });

  return (
    <ShaderPlayground
      code={code}
      onReset={reset}
      preview={
        <div className="bg-background text-foreground relative size-full">
          <Truchet className="absolute inset-0" {...settings} />
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <p className="text-foreground text-2xl font-medium tracking-tight">Paths that rewire.</p>
          </div>
        </div>
      }
      title="Truchet"
    >
      <ShaderSelectControl
        label="Pattern"
        onChange={(value) => update("pattern", value as TruchetPattern)}
        options={[
          { label: "Arcs", value: "arcs" },
          { label: "Lines", value: "lines" },
        ]}
        value={settings.pattern}
      />
      <ShaderSelectControl
        label="Fade"
        onChange={(value) => update("fade", value as TruchetFade)}
        options={[
          { label: "None", value: "none" },
          { label: "Radial", value: "radial" },
          { label: "Edges", value: "edges" },
          { label: "Top", value: "top" },
          { label: "Bottom", value: "bottom" },
        ]}
        value={settings.fade}
      />
      <ShaderSliderControl label="Tile size" max={120} min={16} onChange={(value) => update("tileSize", value)} step={2} value={settings.tileSize} />
      <ShaderSliderControl label="Line width" max={6} min={0.5} onChange={(value) => update("lineWidth", value)} step={0.25} value={settings.lineWidth} />
      <ShaderSliderControl label="Opacity" max={1} min={0.05} onChange={(value) => update("opacity", value)} step={0.05} value={settings.opacity} />
      <ShaderSliderControl label="Activity" max={1} min={0} onChange={(value) => update("activity", value)} step={0.05} value={settings.activity} />
      <ShaderSliderControl label="Speed" max={4} min={0} onChange={(value) => update("speed", value)} step={0.05} value={settings.speed} />
      <ShaderColorControl label="Highlight color" onChange={(value) => update("highlightColor", value)} value={settings.highlightColor} />
      <ShaderSliderControl label="Highlight radius" max={360} min={40} onChange={(value) => update("highlightRadius", value)} step={10} value={settings.highlightRadius} />
      <ShaderSwitchControl checked={settings.interactive} label="Turn under pointer" onChange={(value) => update("interactive", value)} />
      <ShaderSwitchControl checked={settings.paused} label="Paused" onChange={(value) => update("paused", value)} />
    </ShaderPlayground>
  );
}
