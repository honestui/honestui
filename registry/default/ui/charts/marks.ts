import type { CustomSeriesOption } from "echarts/charts";

type Renderer = NonNullable<CustomSeriesOption["renderItem"]>;
export type Mark = Extract<NonNullable<ReturnType<Renderer>>, { type: "group" }>["children"][number];

export function line(x1: number, y1: number, x2: number, y2: number, stroke: string, lineWidth = 1.5): Mark {
  return { type: "line", shape: { x1, y1, x2, y2 }, style: { stroke, lineWidth, lineCap: "round" } };
}

export function dot(cx: number, cy: number, r: number, fill: string, stroke?: string, lineWidth = 1.5): Mark {
  return { type: "circle", shape: { cx, cy, r }, style: { fill, stroke, lineWidth } };
}

export function hitArea(x: number, y: number, width: number, height: number): Mark {
  return { type: "rect", shape: { x, y, width, height }, style: { fill: "transparent" } };
}
