"use client"

import { useEffect, useRef, type RefObject } from "react"

import { build, colorReader } from "@/components/landing/tide-canvas"

const RINGS = 6
/** A ring this old has faded out. */
const RING_SECONDS = 3.2
const IDLE_SECONDS = 2.6

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uScale;
uniform vec2 uCenter;
uniform float uHalo;
uniform vec3 uSea;
uniform vec3 uBack;
uniform vec2 uRing[${RINGS}];
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;
  vec2 at = (floor(p / 5.0) + 0.5) * 5.0;
  vec2 cell = mod(p, 5.0);
  float dot5 = step(cell.x, 3.6) * step(cell.y, 3.6);
  float d = length((at - uCenter) * vec2(1.0, 1.35)) / max(1.0, uSize.x / 1600.0);

  float v = uHalo * 0.62 * exp(-d * d / 61000.0);
  for (int i = 0; i < ${RINGS}; i++) {
    float age = uRing[i].x;
    if (age < 0.0) continue;
    float off = (d - age * 330.0) / (34.0 + age * 26.0);
    v += uRing[i].y * exp(-off * off) * exp(-age * 1.25);
  }

  // The headline is above and the screen ends all around; keep both clean.
  v *= smoothstep(0.0, 90.0, at.y) * smoothstep(0.0, 60.0, uSize.y - at.y);
  v *= smoothstep(0.0, 120.0, at.x) * smoothstep(0.0, 120.0, uSize.x - at.x);

  float on = step(hash(floor(p / 5.0)) * 0.96 + 0.04, v);
  fragColor = vec4(mix(uBack, uSea, on * dot5 * min(0.35 + v, 0.95)), 1.0);
}`

/**
 * The page's wave, as ripples around the button: one every few seconds while it
 * waits, and one whenever a piece of the product answers it.
 */
export function SceneDots({ stage }: { stage: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const host = stage.current
    if (!canvas || !host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" })
    const program = gl && build(gl, FRAGMENT)
    if (!gl || !program) return

    gl.useProgram(program)
    const [uSize, uScale, uCenter, uHalo, uSea, uBack, uRing] = [
      "uSize", "uScale", "uCenter", "uHalo", "uSea", "uBack", "uRing",
    ].map((name) => gl.getUniformLocation(program, name))

    const style = getComputedStyle(canvas)
    const sea = colorReader()
    const back = colorReader()
    const rings = Array.from({ length: RINGS }, () => ({ age: -1, strength: 0 }))
    let next = 0
    let idle = IDLE_SECONDS
    let frame = 0
    let last = 0
    let scale = 1
    let size = { width: 0, height: 0 }

    const ring = (strength: number) => {
      rings[next] = { age: 0, strength }
      next = (next + 1) % RINGS
    }

    const resize = () => {
      scale = Math.min(window.devicePixelRatio || 1, 2)
      size = { width: canvas.offsetWidth, height: canvas.offsetHeight }
      canvas.width = Math.round(size.width * scale)
      canvas.height = Math.round(size.height * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const progress = Number(host.style.getPropertyValue("--p") || 1)
      const waiting = Math.max(1 - progress / 0.3, 0)

      idle += dt
      if (waiting > 0.2 && idle > IDLE_SECONDS) {
        idle = 0
        ring(0.5)
      }
      for (const item of rings) {
        if (item.age >= 0) item.age = item.age > RING_SECONDS ? -1 : item.age + dt
      }

      const button = host.querySelector("[data-scene-start]")?.getBoundingClientRect()
      const box = canvas.getBoundingClientRect()
      gl.uniform2f(uSize, size.width, size.height)
      gl.uniform1f(uScale, scale)
      if (button) gl.uniform2f(uCenter, button.x + button.width / 2 - box.x, button.y + button.height / 2 - box.y)
      gl.uniform1f(uHalo, button ? waiting : 0)
      gl.uniform3fv(uSea, sea(style.color))
      gl.uniform3fv(uBack, back(style.backgroundColor))
      gl.uniform2fv(uRing, rings.flatMap((item) => [item.age, item.strength]))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const onPulse = () => ring(0.85)
    const onLost = (event: Event) => {
      event.preventDefault()
      stop()
      canvas.style.visibility = "hidden"
    }
    const sized = new ResizeObserver(resize)
    sized.observe(canvas)
    const visible = new IntersectionObserver(([entry]) => {
      stop()
      if (!entry.isIntersecting || canvas.style.visibility === "hidden") return
      last = performance.now()
      frame = requestAnimationFrame(draw)
    })
    visible.observe(canvas)
    host.addEventListener("scene-pulse", onPulse)
    canvas.addEventListener("webglcontextlost", onLost)
    resize()

    return () => {
      stop()
      sized.disconnect()
      visible.disconnect()
      host.removeEventListener("scene-pulse", onPulse)
      canvas.removeEventListener("webglcontextlost", onLost)
    }
  }, [stage])

  return (
    <canvas
      aria-hidden="true"
      className="absolute inset-0 size-full"
      ref={ref}
      style={{ backgroundColor: "var(--hui-color-background-base-primary)", color: "var(--sea)" }}
    />
  )
}
