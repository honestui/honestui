// Site alias for `honestui/charts`: the same exports as the package entry,
// read from this repository's registry so the site uses one React install.
// Regenerate from package/honestui/src/charts.ts when that entry changes.
export { AreaChart } from "@/registry/default/charts/area-chart"
export type {
  AreaAnimationType,
  AreaChartProps,
  AreaProps,
  AreaVariant,
  CurveType as AreaCurveType,
  DotProps as AreaDotProps,
  LegendProps as AreaLegendProps,
  StackType as AreaStackType,
  StrokeVariant as AreaStrokeVariant,
  TooltipProps as AreaTooltipProps,
  XAxisProps as AreaXAxisProps,
  YAxisProps as AreaYAxisProps,
} from "@/registry/default/charts/area-chart"

export { BarChart } from "@/registry/default/charts/bar-chart"
export type {
  BarAnimationType,
  BarChartProps,
  BarLayout,
  BarProps,
  BarVariant,
  LegendProps as BarLegendProps,
  StackType as BarStackType,
  TooltipProps as BarTooltipProps,
  XAxisProps as BarXAxisProps,
  YAxisProps as BarYAxisProps,
} from "@/registry/default/charts/bar-chart"

export { Heatmap } from "@/registry/default/charts/heatmap"
export type {
  AxisProps as HeatmapAxisProps,
  CellsProps as HeatmapCellsProps,
  HeatmapCell,
  HeatmapProps,
  HeatmapVariant,
  LegendProps as HeatmapLegendProps,
  TooltipProps as HeatmapTooltipProps,
  YAxisProps as HeatmapYAxisProps,
} from "@/registry/default/charts/heatmap"

export { LineChart } from "@/registry/default/charts/line-chart"
export type {
  CurveType as LineCurveType,
  DotProps as LineDotProps,
  LegendProps as LineLegendProps,
  LineAnimationType,
  LineChartProps,
  LineProps,
  StrokeVariant as LineStrokeVariant,
  TooltipProps as LineTooltipProps,
  XAxisProps as LineXAxisProps,
  YAxisProps as LineYAxisProps,
} from "@/registry/default/charts/line-chart"

export { PieChart } from "@/registry/default/charts/pie-chart"
export type {
  BackgroundProps as PieBackgroundProps,
  BackgroundVariant as PieBackgroundVariant,
  CenterProps as PieCenterProps,
  LabelPosition as PieLabelPosition,
  LabelProps as PieLabelProps,
  LegendProps as PieLegendProps,
  PieChartProps,
  PieProps,
  PieVariant,
  TooltipProps as PieTooltipProps,
} from "@/registry/default/charts/pie-chart"

export { ScatterChart } from "@/registry/default/charts/scatter-chart"
export type {
  AxisProps as ScatterAxisProps,
  LegendProps as ScatterLegendProps,
  QuadrantLabels as ScatterQuadrantLabels,
  QuadrantsProps as ScatterQuadrantsProps,
  ScatterChartProps,
  ScatterHonestyText,
  ScatterPoint,
  ScatterProps,
  ScatterSymbol,
  ScatterVariant,
  TooltipProps as ScatterTooltipProps,
} from "@/registry/default/charts/scatter-chart"

export * from "@/registry/default/ui/charts/brush"
export * from "@/registry/default/ui/charts/chart"
export {
  DATA_STATUSES,
  DataStatusKey,
  resolveDataStatusText,
} from "@/registry/default/ui/charts/data-quality"
export type {
  DataStatus,
  DataStatusMark,
  DataStatusText,
  ResolvedDataStatusText,
} from "@/registry/default/ui/charts/data-quality"
export {
  Band,
  fillMissingRows,
  PartialPeriod,
  resolveHonestyText,
} from "@/registry/default/ui/charts/honesty"
export type {
  BandProps,
  ChartHonestyText,
  GapInterval,
  GapsOption,
  PartialPeriodProps,
  PartialPeriodUnit,
  ResolvedChartHonestyText,
  SampleSizeDisplay,
} from "@/registry/default/ui/charts/honesty"

export type { GrainientFillOptions } from "@/registry/default/ui/charts/grainient-fill"
export * from "@/registry/default/ui/charts/dot"
export * from "@/registry/default/ui/charts/legend"
export * from "@/registry/default/ui/charts/tooltip"

export { BarList } from "@/registry/default/charts/bar-list"
export type {
  BarListItem,
  BarListProps,
  BarListSortOrder,
  BarListVariant,
} from "@/registry/default/charts/bar-list"

export { CategoryBar } from "@/registry/default/charts/category-bar"
export type {
  CategoryBarMarker,
  CategoryBarProps,
} from "@/registry/default/charts/category-bar"

export { Sparkline } from "@/registry/default/charts/sparkline"
export type {
  DotProps as SparklineDotProps,
  ReferenceLineProps as SparklineReferenceLineProps,
  SparklineCurve,
  SparklineDotPoints,
  SparklineProps,
  SparklineReference,
  SparklineVariant,
  TooltipProps as SparklineTooltipProps,
} from "@/registry/default/charts/sparkline"

export { Tracker } from "@/registry/default/charts/tracker"
export type { TrackerBlock, TrackerProps } from "@/registry/default/charts/tracker"

export { GaugeChart } from "@/registry/default/charts/gauge-chart"
export type {
  ArcProps as GaugeArcProps,
  BandsProps as GaugeBandsProps,
  CenterProps as GaugeCenterProps,
  GaugeArcType,
  GaugeBand,
  GaugeChartProps,
  LegendProps as GaugeLegendProps,
  NeedleProps as GaugeNeedleProps,
  TicksProps as GaugeTicksProps,
} from "@/registry/default/charts/gauge-chart"

export { RadarChart } from "@/registry/default/charts/radar-chart"
export type {
  AxisProps as RadarAxisProps,
  GridProps as RadarGridProps,
  LegendProps as RadarLegendProps,
  RadarChartProps,
  RadarGridShape,
  RadarGridVariant,
  RadarProps,
  RadarVariant,
  TooltipProps as RadarTooltipProps,
} from "@/registry/default/charts/radar-chart"

export { RadialChart } from "@/registry/default/charts/radial-chart"
export type {
  BarProps as RadialBarProps,
  CenterProps as RadialCenterProps,
  LabelProps as RadialLabelProps,
  LegendProps as RadialLegendProps,
  RadialChartProps,
  TooltipProps as RadialTooltipProps,
} from "@/registry/default/charts/radial-chart"

export { ComboChart } from "@/registry/default/charts/combo-chart"
export type {
  ComboAxisId,
  ComboBarProps,
  ComboBarVariant,
  ComboChartProps,
  ComboCurveType,
  ComboDotProps,
  ComboHonestyText,
  ComboLegendProps,
  ComboLineProps,
  ComboStackType,
  ComboStrokeVariant,
  ComboTooltipProps,
  ComboXAxisProps,
  ComboYAxisProps,
} from "@/registry/default/charts/combo-chart"

export {
  WaterfallChart,
  WATERFALL_KEYS,
  computeWaterfall,
} from "@/registry/default/charts/waterfall-chart"
export type {
  WaterfallBarsProps,
  WaterfallChartProps,
  WaterfallKind,
  WaterfallLegendProps,
  WaterfallStep,
  WaterfallTooltipProps,
  WaterfallXAxisProps,
  WaterfallYAxisProps,
} from "@/registry/default/charts/waterfall-chart"

export {
  CANDLESTICK_KEYS,
  CandlestickChart,
} from "@/registry/default/charts/candlestick-chart"
export type {
  Candle,
  CandleVariant,
  CandlesProps,
  CandlestickChartProps,
  CandlestickTooltipProps,
  CandlestickXAxisProps,
  CandlestickYAxisProps,
  VolumeProps as CandlestickVolumeProps,
} from "@/registry/default/charts/candlestick-chart"

export { BulletChart } from "@/registry/default/charts/bullet-chart"
export type {
  BulletAxisProps,
  BulletChartProps,
  BulletLegendProps,
  BulletMeasureProps,
  BulletRow,
  BulletTargetProps,
  BulletTooltipProps,
} from "@/registry/default/charts/bullet-chart"

export { ContributionGraph } from "@/registry/default/charts/contribution-graph"
export type {
  CellsProps as ContributionCellsProps,
  ContributionDateInput,
  ContributionDay,
  ContributionGraphProps,
  LegendProps as ContributionLegendProps,
  MonthsProps as ContributionMonthsProps,
  TooltipProps as ContributionTooltipProps,
  WeekdaysProps as ContributionWeekdaysProps,
  WeekStart as ContributionWeekStart,
} from "@/registry/default/charts/contribution-graph"

export { FunnelChart } from "@/registry/default/charts/funnel-chart"
export type {
  AxisProps as FunnelAxisProps,
  FunnelCalculateFrom,
  FunnelChartProps,
  FunnelLayout,
  FunnelProps,
  FunnelStage,
  FunnelVariant,
  LabelsProps as FunnelLabelsProps,
  TooltipProps as FunnelTooltipProps,
} from "@/registry/default/charts/funnel-chart"

export { SankeyChart } from "@/registry/default/charts/sankey-chart"
export type {
  LabelsProps as SankeyLabelsProps,
  LinksProps as SankeyLinksProps,
  NodesProps as SankeyNodesProps,
  SankeyChartProps,
  SankeyLink,
  SankeyLinkColor,
  SankeyNode,
  SankeyNodeAlign,
  SankeyOrient,
  TooltipProps as SankeyTooltipProps,
} from "@/registry/default/charts/sankey-chart"

export { Treemap } from "@/registry/default/charts/treemap"
export type {
  LegendProps as TreemapLegendProps,
  TilesProps as TreemapTilesProps,
  TooltipProps as TreemapTooltipProps,
  TreemapNode,
  TreemapProps,
  TreemapTile,
} from "@/registry/default/charts/treemap"

export {
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
} from "@/registry/default/ui/charts/reference"
export type {
  ReferenceAreaProps,
  ReferenceDotProps,
  ReferenceLabelPosition,
  ReferenceLineProps,
  ReferenceStroke,
  ReferenceValue,
} from "@/registry/default/ui/charts/reference"
export { Zoom } from "@/registry/default/ui/charts/zoom"
export type { ZoomProps } from "@/registry/default/ui/charts/zoom"

export { BoxPlot } from "@/registry/default/charts/box-plot"
export type {
  BoxPlotProps,
  DistributionGroup,
  BoxesProps,
} from "@/registry/default/charts/box-plot"

export { BumpChart } from "@/registry/default/charts/bump-chart"
export type {
  BumpChartProps,
  BumpLineProps,
  BumpRow,
} from "@/registry/default/charts/bump-chart"

export { ChoroplethMap } from "@/registry/default/charts/choropleth-map"
export type {
  ChoroplethMapProps,
  ChoroplethGeometry,
  ChoroplethRegion,
  ChoroplethLegendProps,
  ChoroplethRegionsProps,
} from "@/registry/default/charts/choropleth-map"

export { DumbbellChart } from "@/registry/default/charts/dumbbell-chart"
export type {
  DumbbellChartProps,
  DumbbellDotsProps,
  PairedValue,
} from "@/registry/default/charts/dumbbell-chart"

export { GanttChart } from "@/registry/default/charts/gantt-chart"
export type {
  GanttChartProps,
  GanttTask,
  GanttTasksProps,
  GanttAxisProps,
} from "@/registry/default/charts/gantt-chart"

export { Histogram, binHistogram } from "@/registry/default/charts/histogram"
export type {
  HistogramProps,
  HistogramBin,
  HistogramBarsProps,
} from "@/registry/default/charts/histogram"

export { NetworkGraph } from "@/registry/default/charts/network-graph"
export type {
  NetworkGraphProps,
  NetworkNode,
  NetworkLink,
  NetworkNodesProps,
  NetworkLinksProps,
  NetworkLabelsProps,
} from "@/registry/default/charts/network-graph"

export { RangeBarChart } from "@/registry/default/charts/range-bar-chart"
export type {
  RangeBarChartProps,
  RangeBarRow,
  RangeBarsProps,
} from "@/registry/default/charts/range-bar-chart"

export { SlopeChart } from "@/registry/default/charts/slope-chart"
export type {
  SlopeChartProps,
  SlopeLinesProps,
  SlopeLabelsProps,
} from "@/registry/default/charts/slope-chart"

export { SunburstChart } from "@/registry/default/charts/sunburst-chart"
export type {
  SunburstChartProps,
  SunburstNode,
  SunburstSegment,
  SunburstRingsProps,
  SunburstCenterProps,
  SunburstLabelsProps,
} from "@/registry/default/charts/sunburst-chart"

export { ViolinPlot } from "@/registry/default/charts/violin-plot"
export type {
  ViolinPlotProps,
  ViolinsProps,
} from "@/registry/default/charts/violin-plot"

export { WaffleChart } from "@/registry/default/charts/waffle-chart"
export type {
  WaffleChartProps,
  WaffleItem,
  WaffleCellsProps,
} from "@/registry/default/charts/waffle-chart"

export { summarizeDistribution } from "@/registry/default/ui/charts/statistics"
export type { DistributionSummary } from "@/registry/default/ui/charts/statistics"
export type {
  PlotLegendProps,
  PlotTooltipProps,
  ValueAxisProps as ChartValueAxisProps,
  CategoryAxisProps as ChartCategoryAxisProps,
} from "@/registry/default/ui/charts/plot"
