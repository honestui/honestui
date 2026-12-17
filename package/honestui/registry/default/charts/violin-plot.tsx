"use client";

import {
  Distribution,
  Grid,
  XAxis,
  YAxis,
  Tooltip,
  Violins,
  type DistributionProps,
} from "../ui/charts/distribution";

export type { ChartConfig } from "../ui/charts/chart";
export type { DistributionGroup, ViolinsProps } from "../ui/charts/distribution";
export type ViolinPlotProps = DistributionProps;

export function ViolinPlot(props: ViolinPlotProps) {
  return <Distribution {...props} kind="violin-plot" />;
}

ViolinPlot.Grid = Grid;
ViolinPlot.XAxis = XAxis;
ViolinPlot.YAxis = YAxis;
ViolinPlot.Violins = Violins;
ViolinPlot.Tooltip = Tooltip;
