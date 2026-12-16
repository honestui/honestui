import { useId } from "react";
import type { PlaygroundExample } from "./examples";

// Small, static drawings of the actual examples. The home screen doesn't
// mount four renderers, chart engines, or form controls behind the buttons.
const paper = "var(--art-paper,var(--hui-color-background-panel,var(--hui-color-background-base-primary)))";
const line = "var(--art-edge,var(--hui-color-border-base-secondary))";
const ink = "var(--hui-color-foreground-base-primary)";
const shade = "drop-shadow(0 1px 1px #1118270a) drop-shadow(0 4px 5px var(--art-shadow,#11182712))";

export function ExampleArt({ example }: { example: PlaygroundExample }) {
  const gradient = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 128 84"
      className="h-[clamp(4rem,11cqi,5.25rem)] max-w-full overflow-visible dark:[--art-paper:var(--hui-color-border-base-secondary)] dark:[--art-edge:var(--hui-color-border-base-focus)] dark:[--art-shadow:#0003]"
      fill="none"
    >
      {example.id === "sales" && (
        <g color="var(--hui-accent-9)">
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".32" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".02" />
            </linearGradient>
          </defs>
          <g transform="rotate(-5 64 42)" className="dark:text-[color-mix(in_srgb,var(--hui-accent-9),white_24%)]">
            <rect
              style={{ filter: shade }}
              x="21"
              y="16"
              width="86"
              height="54"
              rx="8"
              fill={paper}
              stroke={line}
            />
            <path d="M30 30H98M30 42H98M30 54H98" stroke={ink} strokeOpacity=".12" strokeDasharray="2 3" />
            <path
              d="M30 54C38 52 40 42 47 42S54 47 60 44 67 31 74 32 81 38 86 34L98 23V62H30Z"
              fill={`url(#${gradient})`}
            />
            <path
              d="M30 54C38 52 40 42 47 42S54 47 60 44 67 31 74 32 81 38 86 34L98 23"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="98" cy="23" r="4" fill="currentColor" stroke={paper} strokeWidth="2" />
          </g>
          <g className="origin-[35px_20px] motion-safe:transition-transform motion-safe:group-hover/example:-translate-y-0.5">
            <rect x="14" y="10" width="46" height="20" rx="6" fill="currentColor" />
            <path
              d="m21 23 6-6m-5 0h5v5"
              stroke="white"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x="31" y="23.5" fontSize="10.5" letterSpacing="-.3" fontWeight="600" fill="white">
              18%
            </text>
          </g>
        </g>
      )}

      {example.id === "split" && (
        <g color="var(--hui-color-viz-jade-9)">
          <g style={{ filter: shade }} transform="rotate(7 61 42)">
            <rect x="39" y="10" width="54" height="60" rx="6" fill="currentColor" />
          </g>
          <g transform="rotate(-7 59 42)">
            <path
              style={{ filter: shade }}
              d="M32 14a5 5 0 0 1 5-5h44a5 5 0 0 1 5 5v58l-4.5-3-4.5 3-4.5-3-4.5 3-4.5-3-4.5 3-4.5-3-4.5 3-4.5-3-4.5 3-4.5-3-4.5 3Z"
              fill={paper}
              stroke={line}
              strokeLinejoin="round"
            />
            <path
              d="M40 20h15m14 0h9M40 27h23m6 0h9M40 34h11m18 0h9"
              stroke={ink}
              strokeOpacity=".24"
              strokeLinecap="round"
              strokeWidth="2.25"
            />
            <path d="M39 42H79" stroke={ink} opacity=".21" strokeDasharray="3 2" />
            <text x="39" y="58" fill={ink} fontSize="13" fontWeight="600" letterSpacing="-.5">
              $55.35
            </text>
          </g>
          <g className="motion-safe:transition-transform motion-safe:group-hover/example:translate-x-0.5">
            <circle cx="91" cy="54" r="12.5" fill="currentColor" stroke={paper} strokeWidth="2" />
            <path d="M86 54h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <circle cx="91" cy="49.5" r="1.5" fill="white" />
            <circle cx="91" cy="58.5" r="1.5" fill="white" />
          </g>
        </g>
      )}

      {example.id === "trip" && (
        <g color="var(--hui-color-viz-orange-9)" transform="rotate(6 64 42)">
          <rect
            style={{ filter: shade }}
            x="30"
            y="18"
            width="68"
            height="54"
            rx="9"
            fill={paper}
            stroke={line}
          />
          <rect x="30" y="14" width="68" height="55" rx="8" fill={paper} stroke={line} />
          <path d="M30 29v-7a8 8 0 0 1 8-8h52a8 8 0 0 1 8 8v7Z" fill="currentColor" />
          {[45, 83].map((x) => (
            <g key={x}>
              <circle cx={x} cy="21" r="3.2" fill="black" opacity=".28" />
              <path d={`M${x} 11v10`} stroke={ink} strokeWidth="4" strokeLinecap="round" />
              <path
                d={`M${x - 0.6} 11v9`}
                stroke={paper}
                strokeOpacity=".5"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>
          ))}
          {Array.from({ length: 21 }, (_, i) => (
            <circle
              key={i}
              cx={40 + (i % 7) * 8}
              cy={38 + Math.floor(i / 7) * 11}
              r="1.9"
              fill={ink}
              opacity={i < 2 || i > 18 ? ".06" : ".23"}
            />
          ))}
          <g className="motion-safe:transition-transform motion-safe:group-hover/example:translate-x-1">
            <rect x="51" y="44" width="26" height="10" rx="5" fill="currentColor" />
            <path d="M56 49h0m8 0h0m8 0h0" stroke="white" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      )}

      {example.id === "quiz" && (
        <g color="var(--hui-color-viz-iris-9)" className="dark:text-[color-mix(in_srgb,var(--hui-color-viz-iris-9),white_18%)]">
          <rect
            x="37"
            y="15"
            width="61"
            height="52"
            rx="8"
            fill="currentColor"
            transform="rotate(11 68 41)"
          />
          <g transform="rotate(-6 62 42)">
            <rect
              style={{ filter: shade }}
              x="25"
              y="14"
              width="72"
              height="57"
              rx="8"
              fill={paper}
              stroke={line}
            />
            <path d="M35 24h20" stroke={ink} strokeOpacity=".65" strokeWidth="3" strokeLinecap="round" />
            {[35, 47, 59].map((y, i) => (
              <g key={y}>
                <circle
                  cx="38"
                  cy={y}
                  r="3.6"
                  fill={i === 1 ? "currentColor" : "none"}
                  stroke={i === 1 ? "currentColor" : line}
                  strokeWidth="1.5"
                />
                <path
                  d={`M48 ${y}h${[22, 36, 27][i]}`}
                  stroke={i === 1 ? "currentColor" : ink}
                  strokeOpacity={i === 1 ? ".7" : ".19"}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            ))}
            <circle cx="38" cy="47" r="1.7" fill="white" />
          </g>
          <g className="motion-safe:transition-transform motion-safe:group-hover/example:-translate-y-0.5">
            <circle cx="92" cy="20" r="12" fill="currentColor" stroke={paper} strokeWidth="2" />
            <path
              d="m87 20 3.5 3.5 6.5-7"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}
    </svg>
  );
}
