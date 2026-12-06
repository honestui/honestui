/** The Usage example on each shader page, in HTML. */
const photo = 'alt="A mountain lake at sunset." src="/images/lake.jpg"';

const background = (name: string, color: string, attributes = "") =>
  `<div style="height: 320px; background: ${color}">\n  <hui-shader name="${name}" height="100%" style="height: 100%"${attributes}></hui-shader>\n</div>`;

/** A background layer with normal HTML above it. */
const behind = (name: string, color: string, attributes: string, content: string) =>
  `<div style="position: relative; height: 320px; overflow: hidden; background: ${color}">
  <hui-shader name="${name}" height="100%" style="position: absolute; inset: 0"${attributes}></hui-shader>
  <h2 style="position: relative; margin: 0; padding: 48px">${content}</h2>
</div>`;

export const shaderExamples: Record<string, string> = {
  "ai-glow-border": `<p role="status" id="reply-status">Ready</p>
<hui-shader name="ai-glow-border" id="composer-glow" state="idle">
  <form style="border: 1px solid; border-radius: 16px; padding: 16px">
    <label for="prompt">Message</label>
    <textarea id="prompt" name="prompt"></textarea>
    <button type="submit">Send</button>
  </form>
</hui-shader>`,
  ascii: '<hui-shader name="ascii" height="320" cell-size="14" color="#9ae6b4" background-color="#06120b"></hui-shader>',
  "audio-orb": `<hui-shader name="audio-orb" height="256" style="width: 256px" state="listening" input-level="0.4"></hui-shader>`,
  aurora: background("aurora", "#0b0f1a", ` color-stops='["#7ee0c3", "#6aa8f0", "#a58cf0"]' intensity="0.85"`),
  "chromatic-image": `<hui-shader name="chromatic-image" height="320" ${photo}></hui-shader>`,
  "contour-lines": behind("contour-lines", "transparent", ' fade="radial"', "Know the terrain."),
  dissolve: `<hui-shader
  id="kitchen"
  name="dissolve"
  height="320"
  from="/kitchen-before.jpg"
  from-alt="The kitchen before the renovation, with dark oak cabinets."
  to="/kitchen-after.jpg"
  to-alt="The kitchen after the renovation, with white cabinets and brass handles."
  show="from"
></hui-shader>`,
  "dither-wave": `<hui-shader name="dither-wave" height="600">
  <div style="padding: 104px 32px; text-align: center; color: white">
    <h1>Ship on calm water.</h1>
    <p>Plan, review, and release from one place.</p>
  </div>
</hui-shader>`,
  dither: `<hui-shader
  name="dither"
  height="320"
  alt="Blue and orange apartment buildings against a clear sky."
  color-mode="duotone"
  primary-color="#111827"
  secondary-color="#f97316"
  src="/images/buildings.jpg"
></hui-shader>`,
  "dot-grid": behind("dot-grid", "transparent", ' fade="radial" wave="0.3"', "Ship it calmly."),
  "dotted-globe": `<hui-shader
  name="dotted-globe"
  height="400"
  style="max-width: 400px"
  markers='[{ "lat": 51.51, "lng": -0.13 }, { "lat": 40.71, "lng": -74 }]'
  arcs='[{ "from": { "lat": 40.71, "lng": -74 }, "to": { "lat": 51.51, "lng": -0.13 } }]'
  rotation="-30"
></hui-shader>`,
  fluid: behind("fluid", "#0a0a0a; color: white", ` colors='["#4f8bff", "#ff5fb4"]' listen-on-window`, "Mix something new"),
  "fluted-glass": `<hui-shader name="fluted-glass" height="320" source-colors='["#0e1226", "#ff7448", "#8d7bff"]' flute-size="40"></hui-shader>`,
  "gradient-blinds": background("gradient-blinds", "black", `\n    gradient-colors='["#ffb86b", "#f9f4e8", "#4f7cff"]'\n    angle="18" blind-count="12" mix-blend-mode="normal"`),
  grainient: background("grainient", "#d8d3c5", ' color1="#ffb257" color2="#d8d3c5" color3="#335c67" grain-amount="0.08"'),
  guilloche: behind("guilloche", "transparent", "", "Engraved, not printed."),
  halftone: '<hui-shader name="halftone" height="320" cell-size="10" ink-color="#1d2433" paper-color="#f4f1ea"></hui-shader>',
  "iridescent-foil": `<hui-shader name="iridescent-foil" height="240" style="max-width: 380px; overflow: hidden; border: 1px solid; border-radius: 16px">
  <div style="padding: 24px">
    <p>Honest Pro</p>
    <p>Member since March 2024</p>
  </div>
</hui-shader>`,
  "iso-blocks": behind("iso-blocks", "transparent", ' fade="top" highlight-color="#3b82f6"', "Built block by block."),
  "light-rays": background("light-rays", "black", ' rays-color="#b8d6ff" rays-origin="top-right" light-spread="0.72" follow-mouse="false"'),
  "line-waves": background("line-waves", "transparent", ' line-count="48" fade="edges"'),
  "liquid-glass": `<div style="position: relative; display: grid; place-items: center; height: 384px; overflow: hidden">
  <img src="/images/buildings.jpg" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover">
  <hui-shader name="liquid-glass" style="position: relative; width: 320px" radius="32" bezel="24" refraction="0.65">
    <div style="padding: 20px 24px">Glass Houses by Lumen Arc</div>
  </hui-shader>
</div>`,
  "liquid-metal": background("liquid-metal", "#0a0a0a", ' shape="circle" shape-scale="0.7"'),
  "magnet-field": behind("magnet-field", "transparent", ' fade="radial" highlight-color="#3b82f6"', "Find your direction."),
  "mesh-gradient": background("mesh-gradient", "#9aa9cf", `\n    colors='["#f3ebe2", "#e5b9a4", "#9aa9cf", "#3e4a70"]' distortion="0.6" swirl="0.25"`),
  metaballs: background("metaballs", "#0a0a0a", ` colors='["#6366f1", "#ec4899"]' count="8"`),
  "perspective-grid": behind("perspective-grid", "transparent", ' glow="0.3" glow-color="#3b82f6"', "Launch week"),
  pixelate: `<hui-shader
  name="pixelate"
  height="320"
  alt="Blue and orange apartment buildings against a clear sky."
  pixel-size="14"
  reveal
  src="/images/buildings.jpg"
></hui-shader>`,
  "pulsing-border": `<hui-shader id="report-glow" name="pulsing-border" active="false" radius="14">
  <div style="border: 1px solid; border-radius: 14px; padding: 16px">
    <p role="status" id="report-status">Report ready to build</p>
    <button type="button" id="build-report">Build report</button>
  </div>
</hui-shader>`,
  "reaction-diffusion": behind("reaction-diffusion", "transparent", ' pattern="coral" opacity="0.35" fade="radial"', "Grown, not drawn."),
  ripple: background("ripple", "transparent"),
  "shimmer-text": `<h1>
  <hui-shader name="shimmer-text" data-layout="contents">Ideas, made real.</hui-shader>
</h1>`,
  "signal-grid": behind("signal-grid", "transparent", ' fade="radial" signal-color="#3b82f6"', "Every request, traced."),
  silk: `<hui-shader name="silk" height="384" color="#2b3350" secondary-color="#3b2f4d" style="background: #2b3350">
  <h2 style="margin: 0; padding: 48px; color: white">Made to be touched.</h2>
</hui-shader>`,
  "smoke-ring": `<div style="position: relative; height: 320px; background: #0c0d14">
  <hui-shader name="smoke-ring" height="100%" style="height: 100%" colors='["#ffffff", "#b4bcfa", "#5560cf"]'></hui-shader>
  <p style="position: absolute; inset: 0; display: grid; place-items: center; margin: 0; color: white">Listening</p>
</div>`,
  truchet: behind("truchet", "transparent", ' fade="radial" highlight-color="#3b82f6"', "Paths that rewire."),
  voronoi: background("voronoi", "#16181d", ` colors='["#16181d", "#21252e"]' edge-color="#5eead4" scale="6"`),
  warp: background("warp", "#2c3552", `\n    colors='["#14161f", "#2c3552", "#6f7fa8", "#d9c8b4", "#f6efe6"]' pattern="fbm" warp="1"`),
  water: background("water", "#1d7a8c", ' deep-color="#0b3a4f" shallow-color="#1d7a8c"'),
};
