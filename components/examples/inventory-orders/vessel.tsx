import { useId } from "react";

import { cn } from "@/lib/utils";

export type Glaze = "chalk" | "celadon" | "indigo" | "iron" | "ochre" | "charcoal";
export type Form =
  | "tumbler"
  | "espresso"
  | "mug"
  | "bowl"
  | "ramen"
  | "plate"
  | "platter"
  | "teapot"
  | "budvase"
  | "vase"
  | "carafe"
  | "jar";

interface Shape {
  /** Distance from the top of the box, then half the width, from rim to foot. */
  profile: [number, number][];
  /** How far down the glaze runs before bare clay. */
  glazeTo: number;
  handle?: "cup" | "pot";
  lid?: boolean;
}

/** Each piece is thrown from its outline, in a box 100 wide and 100 tall. */
const SHAPES: Record<Form, Shape> = {
  tumbler: { profile: [[34, 21], [48, 20.500], [68, 19], [86, 16.5], [94, 14]], glazeTo: 82 },
  espresso: { profile: [[56, 18], [66, 18], [78, 17], [88, 13.5], [94, 11]], glazeTo: 85 },
  mug: { profile: [[42, 21], [56, 21.5], [74, 21.5], [88, 19], [94, 15]], glazeTo: 84, handle: "cup" },
  bowl: { profile: [[58, 34], [68, 32], [80, 25], [89, 15], [94, 13]], glazeTo: 86 },
  ramen: { profile: [[50, 38], [60, 37], [74, 31], [86, 18], [89, 14], [94, 14]], glazeTo: 84 },
  plate: { profile: [[82, 41], [85, 38], [90, 26], [94, 20]], glazeTo: 90.5 },
  platter: { profile: [[79, 47], [84, 44], [90, 32], [94, 26]], glazeTo: 90 },
  teapot: { profile: [[50, 13], [53, 18], [62, 27], [74, 29], [86, 23], [94, 15]], glazeTo: 85, handle: "pot", lid: true },
  budvase: { profile: [[34, 6.5], [40, 5], [52, 5.5], [64, 14], [76, 19], [87, 16], [94, 11]], glazeTo: 84 },
  vase: { profile: [[10, 13], [16, 10.5], [26, 11.5], [42, 22], [58, 25.500], [78, 20], [94, 13]], glazeTo: 79 },
  carafe: { profile: [[14, 13], [22, 10], [36, 10], [52, 17], [66, 23], [82, 24], [94, 19]], glazeTo: 83 },
  jar: { profile: [[44, 18], [48, 21], [60, 25], [74, 25.5], [87, 21], [94, 15]], glazeTo: 84, lid: true },
};

const GLAZES: Record<Glaze, { base: string; light: string; dark: string; inside: string }> = {
  chalk: { base: "#e9e4da", light: "#f8f5ee", dark: "#bdb5a6", inside: "#cfc8ba" },
  celadon: { base: "#a9bfae", light: "#c9d9cb", dark: "#748c7c", inside: "#8fa796" },
  indigo: { base: "#3f5680", light: "#6881ab", dark: "#243453", inside: "#2f4267" },
  iron: { base: "#9c4e35", light: "#c47a5b", dark: "#65301f", inside: "#7d3c28" },
  ochre: { base: "#cf9f4e", light: "#e6c17e", dark: "#946b2b", inside: "#b1853b" },
  charcoal: { base: "#4a4846", light: "#76726e", dark: "#272524", inside: "#353331" },
};

const CLAY = { base: "#c6a587", light: "#dcc2a8", dark: "#8f7159" };

/** A smooth curve through the outline, then back up the other side. */
function outline(profile: [number, number][], squash: number) {
  const right = profile.map(([y, r]) => [50 + r, y] as const);
  const curve = (points: readonly (readonly [number, number])[]) =>
    points
      .slice(1)
      .map((end, index) => {
        const before = points[index - 1] ?? points[index];
        const start = points[index];
        const after = points[index + 2] ?? end;
        const a = [start[0] + (end[0] - before[0]) / 6, start[1] + (end[1] - before[1]) / 6];
        const b = [end[0] - (after[0] - start[0]) / 6, end[1] - (after[1] - start[1]) / 6];
        return `C${[...a, ...b, ...end].map((value) => value.toFixed(2)).join(" ")}`;
      })
      .join("");
  const left = [...right].reverse().map(([x, y]) => [100 - x, y] as const);
  const [footX, footY] = right[right.length - 1];
  const [rimX, rimY] = right[0];
  const footR = footX - 50;
  const rimR = rimX - 50;
  return (
    `M${rimX} ${rimY}${curve(right)}` +
    `A${footR} ${(footR * squash * 0.8).toFixed(2)} 0 0 1 ${100 - footX} ${footY}` +
    `${curve(left)}A${rimR} ${(rimR * squash).toFixed(2)} 0 0 0 ${rimX} ${rimY}Z`
  );
}

/** Where a piece starts across its box, and how wide it is. */
function span(form: Form): [number, number] {
  const { profile, handle } = SHAPES[form];
  const widest = Math.max(...profile.map(([, r]) => r));
  if (handle === "cup") return [26, 68];
  if (handle === "pot") return [9, 73];
  return [50 - widest - 2, widest * 2 + 4];
}

export const aspectOf = (form: Form) => span(form)[1] / 100;
/** The share of its box a piece fills, from the line it stands on. */
export function heightOf(form: Form) {
  const { profile, handle, lid } = SHAPES[form];
  const top = handle === "pot" ? 29 : profile[0][0] - (lid ? 14 : profile[0][1] * 0.17);
  return (96 - top) / 100;
}
export const stacks = (form: Form) => form === "plate" || form === "platter";
/** How far one piece of a stack sits above the one under it, in the same box. */
export const STACK_STEP = 8;

/** A piece of stoneware, glazed above and bare clay at the foot. It stands on the bottom edge of its box. */
export function Vessel({
  form,
  glaze,
  ghost = false,
  tight = false,
  className,
}: {
  form: Form;
  glaze: Glaze;
  /** Draws only the outline, for a piece that is not here yet. */
  ghost?: boolean;
  /** Trims the box to the width of the piece, so pieces can stand side by side. */
  tight?: boolean;
  className?: string;
}) {
  const id = useId();
  const { profile, glazeTo, handle, lid } = SHAPES[form];
  const color = GLAZES[glaze];
  const flat = form === "plate" || form === "platter";
  const squash = flat ? 0.085 : 0.17;
  const [rimY, rimR] = profile[0];
  const body = outline(profile, squash);
  const rimRy = rimR * squash;
  const widest = Math.max(...profile.map(([, r]) => r));
  const [from, width] = tight ? span(form) : [0, 100];
  const box = `${from} 0 ${width} 100`;

  if (ghost) {
    return (
      <svg aria-hidden="true" className={cn("block overflow-visible", className)} viewBox={box}>
        <g
          fill="none"
          stroke="currentColor"
          strokeDasharray="3.5 3"
          strokeLinecap="round"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        >
          {handle === "cup" && <path d="M71 52c13-3 18 4 16 13S77 80 70.500 79" />}
          {handle === "pot" && (
            <>
              <path d="M27 70c-7 0-8-11-14-16l5-2.500c6 3 8 8 13 8" />
              <path d="M29 52C28 24 72 24 71 52" />
            </>
          )}
          <path d={body} />
          {lid ? (
            <path
              d={`M${50 - rimR} ${rimY}C${50 - rimR} ${rimY - 6} ${50 - 6} ${rimY - 8} 50 ${rimY - 8}S${50 + rimR} ${rimY - 6} ${50 + rimR} ${rimY}`}
            />
          ) : (
            <path d={`M${50 - rimR} ${rimY}A${rimR} ${rimRy} 0 0 1 ${50 + rimR} ${rimY}`} />
          )}
        </g>
      </svg>
    );
  }

  // The glaze stops at an uneven line, lower where it ran.
  const edge = `M0 0H100V${glazeTo - 1}C86 ${glazeTo + 1} 74 ${glazeTo - 2} 62 ${glazeTo}S44 ${glazeTo + 2.4} 34 ${glazeTo + 0.4}S12 ${glazeTo - 1.6} 0 ${glazeTo}Z`;

  return (
    <svg aria-hidden="true" className={cn("block overflow-visible", className)} viewBox={box}>
      <defs>
        <linearGradient id={`${id}-g`} x1={50 - widest} x2={50 + widest} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color.dark} />
          <stop offset="0.14" stopColor={color.base} />
          <stop offset="0.34" stopColor={color.light} />
          <stop offset="0.6" stopColor={color.base} />
          <stop offset="1" stopColor={color.dark} />
        </linearGradient>
        <linearGradient id={`${id}-c`} x1={50 - widest} x2={50 + widest} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={CLAY.dark} />
          <stop offset="0.3" stopColor={CLAY.light} />
          <stop offset="0.62" stopColor={CLAY.base} />
          <stop offset="1" stopColor={CLAY.dark} />
        </linearGradient>
        <linearGradient id={`${id}-i`} x1="0" x2="1">
          <stop offset="0" stopColor={color.dark} />
          <stop offset="1" stopColor={color.inside} />
        </linearGradient>
        <radialGradient id={`${id}-s`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-e`}>
          <path d={edge} />
        </clipPath>
      </defs>

      <ellipse cx="50" cy="96" fill={`url(#${id}-s)`} rx={profile[profile.length - 1][1] * 1.7} ry="3.6" />

      {handle === "cup" && (
        <path
          d="M71 52c13-3 18 4 16 13S77 80 70.500 79"
          fill="none"
          stroke={color.dark}
          strokeLinecap="round"
          strokeWidth="5.4"
        />
      )}
      {handle === "cup" && (
        <path
          d="M71 51.500c12-2.600 16.500 3.800 14.700 12"
          fill="none"
          stroke={color.base}
          strokeLinecap="round"
          strokeWidth="3.4"
        />
      )}
      {handle === "pot" && (
        <>
          <path d="M28 70c-8 0-9-11-15-16l5-2.500c6 3 8 8 13 8Z" fill={color.dark} />
          <path d="M28 66c-6-1-8-9-13-13l3-1.500c6 3 8 8 13 8Z" fill={color.base} />
          <path
            d="M29 52C28 24 72 24 71 52"
            fill="none"
            stroke={color.dark}
            strokeLinecap="round"
            strokeWidth="3.800"
          />
          <path
            d="M29.500 48C30 25 64 26 70 44"
            fill="none"
            stroke={color.base}
            strokeLinecap="round"
            strokeWidth="1.8"
          />
        </>
      )}

      <path d={body} fill={`url(#${id}-c)`} />
      <path clipPath={`url(#${id}-e)`} d={body} fill={`url(#${id}-g)`} />

      {lid ? (
        <>
          <path
            d={`M${50 - rimR} ${rimY}C${50 - rimR} ${rimY - 6} ${50 - 6} ${rimY - 8} 50 ${rimY - 8}S${50 + rimR} ${rimY - 6} ${50 + rimR} ${rimY}A${rimR} ${rimRy} 0 0 1 ${50 - rimR} ${rimY}Z`}
            fill={`url(#${id}-g)`}
          />
          <path
            d={`M${50 - rimR} ${rimY}A${rimR} ${rimRy} 0 0 0 ${50 + rimR} ${rimY}`}
            fill="none"
            stroke={color.dark}
            strokeWidth="0.9"
          />
          <ellipse cx="50" cy={rimY - 10} fill={`url(#${id}-g)`} rx="4" ry="3.4" />
        </>
      ) : (
        <>
          <ellipse cx="50" cy={rimY} fill={color.light} rx={rimR} ry={rimRy} />
          <ellipse
            cx="50"
            cy={rimY + 0.35}
            fill={flat ? color.base : `url(#${id}-i)`}
            rx={rimR - 1.3}
            ry={Math.max(0.6, rimRy - (flat ? 0.9 : 1))}
          />
        </>
      )}
    </svg>
  );
}
