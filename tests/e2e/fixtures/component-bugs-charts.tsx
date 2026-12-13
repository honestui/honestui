import * as echarts from "echarts/core";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { AreaChart } from "@/registry/default/charts/area-chart";
import { BulletChart } from "@/registry/default/charts/bullet-chart";
import { FunnelChart } from "@/registry/default/charts/funnel-chart";
import { Heatmap } from "@/registry/default/charts/heatmap";
import { LineChart, type CurveType } from "@/registry/default/charts/line-chart";
import { SankeyChart } from "@/registry/default/charts/sankey-chart";
import { ScatterChart } from "@/registry/default/charts/scatter-chart";
import { Tracker } from "@/registry/default/charts/tracker";
import { Treemap } from "@/registry/default/charts/treemap";

const size = { width: 640, height: 320 };
const fill = "h-full w-full";
const blue = { light: ["#2563eb"], dark: ["#2563eb"] };

const days = [
  { day: "Mon", sales: 4, limit: 90 },
  { day: "Tue", sales: 9, limit: 90 },
  { day: "Wed", sales: 3, limit: 90 },
  { day: "Thu", sales: 8, limit: 90 },
];
const sales = { sales: { label: "Sales", colors: blue } };
const Star = () => (
  <svg viewBox="0 0 10 10" data-testid="star">
    <circle cx="5" cy="5" r="5" fill="currentColor" />
  </svg>
);
const people = [
  { area: 1, use: 1000000 },
  { area: 2, use: 2000000 },
];
const steep = [
  { stage: "Visited", n: 1000 },
  { stage: "Signed up", n: 120 },
  { stage: "Paid", n: 100 },
];

function curve(type: CurveType) {
  return (
    <LineChart data={days} config={sales} xDataKey="day" curveType={type} animation={false} className={fill}>
      <LineChart.Line dataKey="sales" />
    </LineChart>
  );
}

const cases: Record<string, ReactNode> = {
  names: (
    <LineChart
      data={[{ size: "Size <M> & above", count: 45 }, { size: "Other", count: 25 }]}
      config={{ count: { label: "Returns & exchanges", colors: blue } }}
      xDataKey="size"
      animation={false}
      className={fill}
    >
      <LineChart.Tooltip />
      <LineChart.Line dataKey="count" />
    </LineChart>
  ),
  scoped: (
    <LineChart
      data={days}
      config={{ sales: { label: "Sales", colors: { light: ["#2563eb"], dark: ["#facc15"] } } }}
      xDataKey="day"
      animation={false}
      className={fill}
    >
      <LineChart.Legend />
      <LineChart.Line dataKey="sales" />
    </LineChart>
  ),
  icons: (
    <LineChart
      data={days}
      config={{ sales: { label: "Sales", icon: Star, colors: blue } }}
      xDataKey="day"
      animation={false}
      className={fill}
    >
      <LineChart.Legend />
      <LineChart.Tooltip />
      <LineChart.Line dataKey="sales" />
    </LineChart>
  ),
  spaces: (
    <Treemap
      data={[
        { name: "Fruit & nuts", value: 5 },
        { name: "Fresh bread", value: 3 },
      ]}
      config={{
        "Fruit & nuts": { label: "Fruit", colors: blue },
        "Fresh bread": { label: "Bread", colors: { light: ["#dc2626"], dark: ["#dc2626"] } },
      }}
      animation={false}
      className={fill}
    >
      <Treemap.Tiles />
      <Treemap.Legend />
    </Treemap>
  ),
  "treemap-loading": <Treemap data={[]} config={{}} isLoading className={fill} />,
  "line-range": (
    <LineChart data={days} config={sales} xDataKey="day" animation={false} className={fill}>
      <LineChart.YAxis dataKey="limit" />
      <LineChart.Line dataKey="sales" />
    </LineChart>
  ),
  "area-range": (
    <AreaChart data={days} config={sales} xDataKey="day" animation={false} className={fill}>
      <AreaChart.YAxis dataKey="limit" />
      <AreaChart.Area dataKey="sales" />
    </AreaChart>
  ),
  "line-loading": (
    <LineChart data={days} config={sales} xDataKey="day" isLoading className={fill}>
      <LineChart.Line dataKey="sales" />
    </LineChart>
  ),
  "scatter-axes": (
    <ScatterChart data={people} config={{ area: {}, use: { colors: blue } }} xDataKey="area" yDataKey="use" className={fill}>
      <ScatterChart.XAxis label="Floor area" />
      <ScatterChart.YAxis label="Energy use" tickFormatter={(value) => `${value.toLocaleString()} kilowatt hours`} />
      <ScatterChart.Legend />
      <ScatterChart.Scatter dataKey="use" />
    </ScatterChart>
  ),
  heatmap: (
    <Heatmap
      data={[
        { x: "A", y: "One", n: 0 },
        { x: "B", y: "One", n: 10 },
      ]}
      config={{ n: { label: "n", colors: { light: ["#ffffff", "#111111"], dark: ["#ffffff", "#111111"] } } }}
      xDataKey="x"
      yDataKey="y"
      valueDataKey="n"
      animation={false}
      className={fill}
    >
      <Heatmap.YAxis />
      <Heatmap.Cells showValues />
    </Heatmap>
  ),
  bullet: (
    <BulletChart
      data={[{ name: "Sales", actual: 60, goal: 80 }]}
      config={{ actual: { label: "Actual", colors: blue }, goal: { label: "Goal" } }}
      labelDataKey="name"
      valueDataKey="actual"
      targetDataKey="goal"
      animation={false}
      className={fill}
    >
      <BulletChart.Measure />
      <BulletChart.Target width={12} />
      <BulletChart.Legend />
    </BulletChart>
  ),
  tracker: (
    <Tracker
      data={[
        { day: "Mon", status: "up" },
        { day: "Tue", status: "down" },
        { day: "Wed", status: "up" },
      ]}
      config={{ up: { label: "Up", colors: blue }, down: { label: "Down", colors: blue } }}
      statusKey="status"
      labelKey="day"
      animation={false}
      onBlockClick={({ label }) => {
        const log = document.body.dataset;
        log.clicked = `${log.clicked ?? ""}${label} `;
      }}
    />
  ),
  funnel: (
    <FunnelChart data={steep} config={{ n: { colors: blue } }} nameKey="stage" dataKey="n" animation={false} className={fill}>
      <FunnelChart.Labels />
      <FunnelChart.Funnel variant="tapered" />
    </FunnelChart>
  ),
  "funnel-horizontal": (
    <FunnelChart
      data={steep}
      config={{ n: { colors: blue } }}
      nameKey="stage"
      dataKey="n"
      layout="horizontal"
      animation={false}
      className={fill}
    >
      <FunnelChart.Labels />
      <FunnelChart.Funnel variant="tapered" />
    </FunnelChart>
  ),
  sankey: (
    <SankeyChart
      data={[
        { from: "A", to: "Big", value: 10 },
        { from: "B", to: "Small", value: 1 },
      ]}
      config={{}}
      sourceKey="from"
      targetKey="to"
      valueKey="value"
      nodes={["A", "B", "Small", "Big"]}
      animation={false}
      className={fill}
    >
      <SankeyChart.Nodes />
    </SankeyChart>
  ),
};
for (const type of ["linear", "step", "smooth", "bump", "monotone", "monotoneX", "monotoneY", "natural"] as const) {
  cases[`curve-${type}`] = curve(type);
}

type Model = {
  getComponent: (name: string) => { axis: { scale: { getExtent: () => number[] } } };
  getSeriesByIndex: (index: number) => {
    getGraph: () => { nodes: { id: string; getLayout: () => { y: number } }[] };
  };
};
type Shape = {
  type: string;
  style: { text?: string; fill?: string };
  getBoundingRect: () => { clone: () => Box };
  getComputedTransform: () => number[] | null;
  contain: (x: number, y: number) => boolean;
};
type Box = { x: number; y: number; width: number; height: number; applyTransform: (m: number[] | null) => void };

function instance() {
  const host = document.querySelector<HTMLElement>("[_echarts_instance_]");
  const chart = host && echarts.getInstanceByDom(host);
  if (!chart) throw new Error("No chart is mounted.");
  return chart;
}
const model = () => (instance() as unknown as { getModel: () => Model }).getModel();
const shapes = () =>
  (instance().getZr().storage.getDisplayList(true) as unknown as Shape[]);

// The text a chart draws, with the box each piece takes on the canvas.
function texts() {
  return shapes()
    .filter((shape) => shape.type === "tspan")
    .map((shape) => {
      const box = shape.getBoundingRect().clone();
      box.applyTransform(shape.getComputedTransform());
      return { text: shape.style.text ?? "", x: box.x, y: box.y, width: box.width, height: box.height };
    });
}

Object.assign(window, {
  harness: {
    mount: (id: string) => {
      const host = document.getElementById("root") as HTMLElement;
      createRoot(host).render(<div style={size}>{cases[id]}</div>);
    },
    texts,
    // Text whose box reaches into a drawn shape of the given type.
    covered: (type: string) =>
      texts()
        .filter(({ x, y, width, height }) =>
          shapes().some(
            (shape) =>
              shape.type === type &&
              [0, 0.5, 1].some((h) =>
                [0, 0.5, 1].some((v) => shape.contain(x + width * h, y + height * v)),
              ),
          ),
        )
        .map(({ text }) => text),
    extent: () => model().getComponent("yAxis").axis.scale.getExtent(),
    nodeOrder: () =>
      model()
        .getSeriesByIndex(0)
        .getGraph()
        .nodes.slice()
        .sort((a, b) => a.getLayout().y - b.getLayout().y)
        .map((node) => node.id),
    fills: () =>
      Object.fromEntries(
        shapes()
          .filter((shape) => shape.type === "tspan")
          .map((shape) => [shape.style.text, shape.style.fill]),
      ),
    image: () => instance().getDataURL(),
    pixel: (x: number, y: number) => {
      const canvas = document.querySelector("canvas") as HTMLCanvasElement;
      const ratio = canvas.width / canvas.clientWidth;
      return [...(canvas.getContext("2d") as CanvasRenderingContext2D).getImageData(x * ratio, y * ratio, 1, 1).data];
    },
  },
});
