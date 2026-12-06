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
import { IsoBlocks, type IsoBlocksFade } from "honestui/shaders";

interface IsoBlocksSettings {
  color: string;
  opacity: number;
  blockSize: number;
  depth: number;
  scale: number;
  edges: number;
  speed: number;
  interactive: boolean;
  highlightColor: string;
  highlightRadius: number;
  fade: IsoBlocksFade;
  paused: boolean;
}

const defaults: IsoBlocksSettings = {
  color: "currentColor",
  opacity: 0.22,
  blockSize: 36,
  depth: 2,
  scale: 1,
  edges: 0.5,
  speed: 1,
  interactive: true,
  highlightColor: "#3b82f6",
  highlightRadius: 150,
  fade: "none",
  paused: false,
};

export default function IsoBlocksDemo() {
  const { settings, update, reset } = useShaderSettings(defaults);
  const code = buildShaderCode({
    componentName: "IsoBlocks",
    props: Object.entries(settings) as [string, string | number | boolean][],
  });

  return (
    <ShaderPlayground
      code={code}
      onReset={reset}
      preview={
        <div className="bg-background text-foreground relative size-full">
          <IsoBlocks className="absolute inset-0" {...settings} />
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <p className="text-foreground text-2xl font-medium tracking-tight">Built block by block.</p>
          </div>
        </div>
      }
      title="Iso Blocks"
    >
      <ShaderSelectControl
        label="Fade"
        onChange={(value) => update("fade", value as IsoBlocksFade)}
        options={[
          { label: "None", value: "none" },
          { label: "Radial", value: "radial" },
          { label: "Edges", value: "edges" },
          { label: "Top", value: "top" },
          { label: "Bottom", value: "bottom" },
        ]}
        value={settings.fade}
      />
      <ShaderSliderControl label="Block size" max={96} min={12} onChange={(value) => update("blockSize", value)} step={2} value={settings.blockSize} />
      <ShaderSliderControl label="Depth" max={4} min={0} onChange={(value) => update("depth", value)} step={0.1} value={settings.depth} />
      <ShaderSliderControl label="Scale" max={3} min={0.3} onChange={(value) => update("scale", value)} step={0.05} value={settings.scale} />
      <ShaderSliderControl label="Edges" max={1} min={0} onChange={(value) => update("edges", value)} step={0.05} value={settings.edges} />
      <ShaderSliderControl label="Opacity" max={1} min={0.05} onChange={(value) => update("opacity", value)} step={0.01} value={settings.opacity} />
      <ShaderSliderControl label="Speed" max={3} min={0} onChange={(value) => update("speed", value)} step={0.05} value={settings.speed} />
      <ShaderColorControl label="Highlight color" onChange={(value) => update("highlightColor", value)} value={settings.highlightColor} />
      <ShaderSliderControl label="Highlight radius" max={360} min={40} onChange={(value) => update("highlightRadius", value)} step={10} value={settings.highlightRadius} />
      <ShaderSwitchControl checked={settings.interactive} label="Lift under pointer" onChange={(value) => update("interactive", value)} />
      <ShaderSwitchControl checked={settings.paused} label="Paused" onChange={(value) => update("paused", value)} />
    </ShaderPlayground>
  );
}
