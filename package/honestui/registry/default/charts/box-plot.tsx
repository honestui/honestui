"use client";

import {
  Distribution,
  Grid,
  XAxis,
  YAxis,
  Tooltip,
  Boxes,
  type DistributionProps,
} from "../ui/charts/distribution";

export type { ChartConfig } from "../ui/charts/chart";
export type { DistributionGroup, BoxesProps } from "../ui/charts/distribution";
export type BoxPlotProps = DistributionProps;

export function BoxPlot(props: BoxPlotProps) {
  return <Distribution {...props} kind="box-plot" />;
}

BoxPlot.Grid = Grid;
BoxPlot.XAxis = XAxis;
BoxPlot.YAxis = YAxis;
BoxPlot.Boxes = Boxes;
BoxPlot.Tooltip = Tooltip;
