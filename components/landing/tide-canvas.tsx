"use client"

import { useEffect, useRef } from "react"

// The Dither Wave's own edge, in its 1280 by 620 box. The canvas draws the same
// shape, so it can take over from the server-rendered wave without a jump.
const CURVE: readonly (readonly [number, number])[][] = [
  [[1680, 350], [1580, 315], [1150, 300], [1040, 350]],
  [[1040, 350], [960, 390], [940, 430], [860, 450]],
  [[860, 450], [700, 495], [560, 500], [420, 460]],
  [[420, 460], [280, 420], [120, 400], [-400, 440]],
]
const BOX = { width: 1280, height: 620 }
const SAMPLES = 64

/** The water's surface, as a grid of heights in pixels. */
const CELL = 7
const MOST_CELLS = 240
const STEP = 1 / 60
/** Pixels per second a ripple travels, and how fast it dies away. */
const SPEED = 230
const DRAG = 1.9
/** How far around the pointer the water is pushed. */
const REACH = 19

function bezier(points: readonly (readonly [number, number])[], t: number, axis: 0 | 1) {
  const u = 1 - t
  return (
    u * u * u * points[0][axis] +
    3 * u * u * t * points[1][axis] +
    3 * u * t * t * points[2][axis] +
    t * t * t * points[3][axis]
  )
}

/** Height of the edge at evenly spaced x, left to right. */
function sampleCurve() {
  const dense = CURVE.flatMap((points) =>
    Array.from({ length: 120 }, (_, i) => [bezier(points, i / 119, 0), bezier(points, i / 119, 1)] as const),
  ).sort((a, b) => a[0] - b[0])
  return Float32Array.from({ length: SAMPLES }, (_, i) => {
    const x = (i / (SAMPLES - 1)) * BOX.width
    const at = Math.max(dense.findIndex((point) => point[0] >= x), 1)
    const [a, b] = [dense[at - 1], dense[at]]
    return a[1] + ((b[1] - a[1]) * (x - a[0])) / Math.max(b[0] - a[0], 0.001)
  })
}

export const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uScale;
uniform float uTime;
uniform float uLift;
uniform float uFade;
uniform vec3 uSea;
uniform vec3 uDeep;
uniform vec3 uBack;
uniform float uCurve[${SAMPLES}];
uniform sampler2D uWater;
uniform vec2 uTexel;
out vec4 fragColor;

vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash(i), f), dot(hash(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
    mix(dot(hash(i + vec2(0, 1)), f - vec2(0, 1)), dot(hash(i + vec2(1, 1)), f - vec2(1, 1)), u.x),
    u.y
  );
}

float edge(float x) {
  float at = clamp(x / uSize.x, 0.0, 1.0) * ${SAMPLES - 1}.0;
  int i = int(min(floor(at), ${SAMPLES - 2}.0));
  return mix(uCurve[i], uCurve[i + 1], at - float(i)) * uSize.y / ${BOX.height}.0;
}

float cover(float depth, float blur) {
  float x = depth / (blur * 1.41421);
  float q = x * x;
  return 0.5 + 0.5 * sign(x) * sqrt(1.0 - exp(-q * (1.27324 + 0.147 * q) / (1.0 + 0.147 * q)));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;

  // The water the pointer has set moving: its height, and which way it leans.
  vec2 uv = p / uSize;
  float water = texture(uWater, uv).r;
  vec2 lean = vec2(
    texture(uWater, uv + vec2(uTexel.x, 0.0)).r - texture(uWater, uv - vec2(uTexel.x, 0.0)).r,
    texture(uWater, uv + vec2(0.0, uTexel.y)).r - texture(uWater, uv - vec2(0.0, uTexel.y)).r
  ) / (2.0 * uTexel * uSize);
  // A flat fill can carry on past the deep edge, so nothing may be cut off there.
  float calm = smoothstep(0.0, max(uFade, 0.001), p.y);
  water *= calm;
  lean *= calm;

  // The swell grows from nothing, so the first frame is the still wave.
  float grow = 1.0 - exp(-uTime * 0.6);
  float swell = grow * (
    15.0 * sin(p.x * 0.0052 - uTime * 0.62) +
    9.0 * sin(p.x * 0.0113 + uTime * 0.47) +
    5.0 * sin(p.x * 0.0231 - uTime * 0.83)
  );
  float base = edge(p.x) + uLift + swell;
  // The break leans with the water, and its dots rise and fall on it.
  vec2 q = p - lean * 40.0;
  float near = base + (edge(q.x) - edge(p.x)) + 2.4 * water;
  float tide = mix(-6.0, 22.0, 0.5 - 0.5 * cos(uTime * 0.449));
  float tideFoam = mix(-6.0, 22.0, 0.5 - 0.5 * cos(uTime * 0.349 + 1.05));
  float unit = uSize.y / ${BOX.height}.0;

  vec2 cell = mod(p, 5.0);
  float dot5 = step(cell.x, 3.6) * step(cell.y, 3.6);
  float grain = min(1.7 * (0.5 + 0.62 * noise(p * 0.21)) - 0.35, 0.985);

  float wave = cover(near + tide - q.y, 30.0) + water * 0.03;
  float foam = cover(near + 32.0 * unit + tideFoam - q.y, 30.0) + water * 0.05;
  float solid = cover(near - 110.0 * unit + tide - q.y, 22.0);

  float g = (p.y / uSize.y - 0.16) / 0.97;
  vec3 sea = g < 0.55
    ? mix(uDeep, uSea, clamp(g / 0.55, 0.0, 1.0))
    : mix(uSea, mix(uBack, uSea, 0.6), clamp((g - 0.55) / 0.45, 0.0, 1.0));

  vec3 color = uBack;
  color = mix(color, mix(uBack, uSea, 0.28), dot5 * step(1.0, foam + grain));
  color = mix(color, sea, dot5 * step(1.0, wave + grain));
  // Over open sea a ripple is a halftone: light dots on its crest and dark ones in
  // its trough, larger the steeper it is. Both stay close to the sea, for the type above.
  float ripple = water * 0.2 - lean.y * 0.6;
  float size = 2.2 * sqrt(min(abs(ripple), 1.0));
  float bead = smoothstep(-0.5, 0.5, (size - length(cell - 2.5)) * uScale) * smoothstep(0.02, 0.1, abs(ripple));
  vec3 open = mix(sea, ripple < 0.0 ? sea * 0.86 : mix(sea, vec3(1.0), 0.16), bead);
  color = mix(color, open, solid);
  fragColor = vec4(color, 1.0);
}`

/** Any CSS color, as the browser itself resolves it. */
export function colorReader() {
  const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
    willReadFrequently: true,
  })
  let last = ""
  let value: [number, number, number] = [0, 0, 0]
  return (css: string) => {
    if (css !== last && context) {
      last = css
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = css
      context.fillRect(0, 0, 1, 1)
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data
      value = [r / 255, g / 255, b / 255]
    }
    return value
  }
}

export function build(gl: WebGL2RenderingContext, fragment = FRAGMENT) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/**
 * The moving sea. It follows the pointer and the scroll, and takes over from
 * the server-rendered wave below it once it can draw. Without WebGL, or with
 * reduced motion, that wave simply stays.
 */
export function TideCanvas({
  flipped,
  hero,
  surface,
  onLive,
}: {
  flipped: boolean
  /** The first sea is already in when the page opens; others come in with the scroll. */
  hero: boolean
  surface: "primary" | "secondary"
  onLive: (live: boolean) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    const gl = canvas?.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" })
    const program = gl && build(gl)
    if (!canvas || !host || !gl || !program) return

    gl.useProgram(program)
    const at = (name: string) => gl.getUniformLocation(program, name)
    const [uSize, uScale, uTime, uLift, uFade, uSea, uDeep, uBack, uCurve, uTexel] = [
      "uSize", "uScale", "uTime", "uLift", "uFade", "uSea", "uDeep", "uBack", "uCurve", "uTexel",
    ].map(at)
    gl.uniform1fv(uCurve, sampleCurve())
    gl.uniform1f(uFade, flipped ? 220 : 0)

    const style = getComputedStyle(canvas)
    const sea = colorReader()
    const deep = colorReader()
    const back = colorReader()
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ] as const) {
      gl.texParameteri(gl.TEXTURE_2D, name, value)
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)

    // The surface, the speed it moves at, and how much each cell holds on to it:
    // the rim lets go, so nothing bounces back off the edge of the page.
    let cols = 0
    let rows = 0
    let cell = CELL
    let water = new Float32Array(0)
    let speed = new Float32Array(0)
    let hold = new Float32Array(0)
    let moving = false
    let owed = 0
    let target: { x: number; y: number } | null = null
    let hand: { x: number; y: number } | null = null
    let frame = 0
    let last = 0
    let time = 0
    let live = false
    let lost = false
    let size = { width: 0, height: 0, scale: 1 }

    const resize = () => {
      const { offsetWidth: width, offsetHeight: height } = host
      // Dots are five pixels apart, so two samples per pixel is plenty.
      size = { width, height, scale: Math.min(window.devicePixelRatio || 1, 2) }
      canvas.width = Math.round(width * size.scale)
      canvas.height = Math.round(height * size.scale)
      gl.viewport(0, 0, canvas.width, canvas.height)

      cell = Math.max(CELL, width / MOST_CELLS)
      cols = Math.max(Math.ceil(width / cell), 4)
      rows = Math.max(Math.ceil(height / cell), 4)
      water = new Float32Array(cols * rows)
      speed = new Float32Array(cols * rows)
      hold = new Float32Array(cols * rows)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const rim = Math.min(x, y, cols - 1 - x, rows - 1 - y) / 7
          hold[y * cols + x] = Math.exp(-DRAG * STEP) * (rim >= 1 ? 1 : 0.8 + 0.2 * rim)
        }
      }
      moving = false
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, cols, rows, 0, gl.RED, gl.FLOAT, water)
      gl.uniform2f(uTexel, 1 / cols, 1 / rows)
    }

    /** Water piles up ahead of the pointer and drops behind it, like a bow. */
    const push = (x: number, y: number, dx: number, dy: number, force: number) => {
      const reach = Math.ceil((REACH * 2.6) / cell)
      const cx = Math.round(x / cell)
      const cy = Math.round(y / cell)
      for (let j = Math.max(cy - reach, 0); j <= Math.min(cy + reach, rows - 1); j++) {
        for (let i = Math.max(cx - reach, 0); i <= Math.min(cx + reach, cols - 1); i++) {
          const rx = (i + 0.5) * cell - x
          const ry = (j + 0.5) * cell - y
          const near = Math.exp(-(rx * rx + ry * ry) / (2 * REACH * REACH))
          speed[j * cols + i] += (force * near * (rx * dx + ry * dy)) / REACH
        }
      }
      moving = true
    }

    /** One step of the wave equation. */
    const step = () => {
      const pull = (SPEED / cell) ** 2 * STEP
      let most = 0
      for (let y = 0; y < rows; y++) {
        const up = y > 0 ? -cols : 0
        const down = y < rows - 1 ? cols : 0
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          const around = water[i + up] + water[i + down] + water[x > 0 ? i - 1 : i] + water[x < cols - 1 ? i + 1 : i]
          speed[i] = (speed[i] + (around - 4 * water[i]) * pull) * hold[i]
        }
      }
      for (let i = 0; i < water.length; i++) {
        water[i] += speed[i] * STEP
        most = Math.max(most, Math.abs(water[i]), Math.abs(speed[i]) * 0.1)
      }
      moving = most > 0.04
      if (!moving) {
        water.fill(0)
        speed.fill(0)
      }
    }

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      // A frame's own time can be a little before the moment it was asked for.
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05)
      last = now
      time += dt

      // The hand trails the pointer a little, so its path is a curve and its speed is even.
      if (target && hand) {
        const ease = 1 - Math.exp(-dt * 16)
        const dx = (target.x - hand.x) * ease
        const dy = (target.y - hand.y) * ease
        const far = Math.hypot(dx, dy)
        if (far > 0.25) {
          const parts = Math.min(Math.ceil(far / (REACH * 0.5)), 12)
          // Slow hands still leave a ripple, and fast ones do not make a splash.
          const force = (150 * Math.min(far / Math.max(dt, 0.004) / 620, 1) ** 0.75 * (dt * 60)) / parts
          for (let i = 1; i <= parts; i++) {
            push(hand.x + (dx * i) / parts, hand.y + (dy * i) / parts, dx / far, dy / far, force)
          }
          hand = { x: hand.x + dx, y: hand.y + dy }
        }
      }
      owed = Math.min(owed + dt, STEP * 3)
      let stepped = false
      while (owed >= STEP) {
        owed -= STEP
        if (!moving) continue
        step()
        stepped = true
      }
      if (stepped) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RED, gl.FLOAT, water)

      const box = host.getBoundingClientRect()
      const view = window.innerHeight
      const seen = Math.min(Math.max((view - box.top) / (view + box.height) / 0.4, 0), 1)
      const lift = hero ? Math.min(window.scrollY * 0.16, 130) : -150 * (1 - seen * seen * (3 - 2 * seen))

      gl.uniform2f(uSize, size.width, size.height)
      gl.uniform1f(uScale, size.scale)
      gl.uniform1f(uTime, time)
      gl.uniform1f(uLift, lift)
      gl.uniform3fv(uSea, sea(style.color))
      gl.uniform3fv(uDeep, deep(style.outlineColor))
      gl.uniform3fv(uBack, back(style.backgroundColor))
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      if (!live) {
        live = true
        onLive(true)
      }
    }

    const start = () => {
      if (frame || lost) return
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    const onMove = (event: PointerEvent) => {
      if (!frame) return
      const box = host.getBoundingClientRect()
      let x = event.clientX - box.left
      let y = event.clientY - box.top
      if (x < 0 || y < 0 || x > box.width || y > box.height) {
        target = hand = null
        return
      }
      if (flipped) {
        x = box.width - x
        y = box.height - y
      }
      target = { x, y }
      hand ??= target
    }

    const onLost = (event: Event) => {
      event.preventDefault()
      lost = true
      stop()
      onLive(false)
    }

    const sized = new ResizeObserver(resize)
    sized.observe(host)
    const visible = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    visible.observe(host)
    window.addEventListener("pointermove", onMove, { passive: true })
    canvas.addEventListener("webglcontextlost", onLost)
    resize()

    return () => {
      stop()
      sized.disconnect()
      visible.disconnect()
      window.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("webglcontextlost", onLost)
      gl.deleteTexture(texture)
      onLive(false)
    }
  }, [flipped, hero, onLive])

  return (
    <canvas
      className="absolute inset-0 size-full"
      ref={ref}
      style={{
        backgroundColor: `var(--hui-color-background-base-${surface})`,
        color: "var(--sea)",
        outlineColor: "var(--sea-deep)",
      }}
    />
  )
}
