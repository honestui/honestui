"use client";

import { color, getMap, registerMap, use as registerFeatures } from "echarts/core";
import { MapChart, type MapSeriesOption } from "echarts/charts";
import { LabelLayout } from "echarts/features";
import { getColorsCount, indicatorBackground, withAlpha } from "../ui/charts/chart";
import { usStates } from "../ui/charts/us-states";
import {
  PlotFrame,
  clamp,
  formatNumber,
  labelOf,
  part,
  quantity,
  readPart,
  type PlotProps,
  type PlotTooltipProps,
} from "../ui/charts/plot";

export type { ChartConfig } from "../ui/charts/chart";

registerFeatures([MapChart, LabelLayout]);

export type ChoroplethRegion = { name: string; value: number | null };

export type ChoroplethGeometry = {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    properties: { name: string; code?: string };
    geometry:
      | { type: "Polygon"; coordinates: number[][][] }
      | { type: "MultiPolygon"; coordinates: number[][][][] };
  }[];
};

export interface ChoroplethMapProps extends PlotProps {
  data: ChoroplethRegion[];
  map?: { name: string; geoJSON: ChoroplethGeometry };
  min?: number;
  max?: number;
  noDataLabel?: string;
  onPointClick?: (region: ChoroplethRegion) => void;
}

export interface ChoroplethRegionsProps {
  dataKey?: string;
  borderWidth?: number;
  showLabels?: boolean;
  roam?: boolean;
}

export interface ChoroplethLegendProps {
  valueFormatter?: (value: number) => string;
  showMissing?: boolean;
}

const Regions = part<ChoroplethRegionsProps>("ChoroplethMap.Regions");
const Legend = part<ChoroplethLegendProps>("ChoroplethMap.Legend");
const Tooltip = part<PlotTooltipProps>("ChoroplethMap.Tooltip");
// Pick the higher contrast ink for labels placed directly over the ramp.
function labelColor(fill: string) {
  const [r, g, b] = (color.parse(fill) ?? [0, 0, 0]).slice(0, 3).map((channel) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000" : "#fff";
}

const defaultMap = { name: "us-states", geoJSON: usStates };

export function ChoroplethMap({
  data,
  map = defaultMap,
  min,
  max,
  noDataLabel = "No data",
  onPointClick,
  children,
  ...props
}: ChoroplethMapProps) {
  const regions = readPart(children, Regions);
  const legend = readPart(children, Legend);
  const tooltip = readPart(children, Tooltip);
  const key = regions?.dataKey ?? "value";
  const config = props.config[key];
  const format = tooltip?.valueFormatter ?? formatNumber;
  const tick = legend?.valueFormatter ?? format;
  const byName = new Map(data.map((row) => [row.name, row]));
  const areas = map.geoJSON.features.map(({ properties: { name, code } }) => {
    const row = byName.get(name) ?? (code ? byName.get(code) : undefined);
    return { name, code, row, value: row && Number.isFinite(row.value) ? row.value : null };
  });
  const measured = areas.flatMap((area) => (area.value == null ? [] : [area.value]));
  const low = min ?? (measured.length ? Math.min(...measured) : 0);
  const high = max ?? (measured.length ? Math.max(...measured) : 1);
  const missing = measured.length < areas.length;
  const label = labelOf(props.config, key);
  const summary =
    `${label} across ${measured.length} of ${quantity(areas.length, "region")}.` +
    (measured.length
      ? ` Values range from ${format(Math.min(...measured))} to ${format(Math.max(...measured))}.`
      : "");
  const stops = getColorsCount(config ?? {});
  const ramp = indicatorBackground(key, stops);
  const scale = legend && (
    <div
      role="group"
      aria-label={`${label} scale`}
      className="text-muted-foreground flex shrink-0 flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] tabular-nums"
    >
      {measured.length > 0 && (
        <span className="flex items-center gap-2">
          {tick(low)}
          <span
            className="h-2 w-24 rounded-sm sm:w-32"
            style={{
              background:
                stops > 1
                  ? ramp
                  : `linear-gradient(to right, var(--background, var(--hui-chart-surface, #fff)), ${ramp})`,
            }}
          />
          {tick(high)}
        </span>
      )}
      {missing && legend.showMissing !== false && (
        <span className="flex items-center gap-1.5">
          <span className="bg-foreground/10 size-2.5 rounded-[3px]" />
          {noDataLabel}
        </span>
      )}
    </div>
  );

  return (
    <PlotFrame
      {...props}
      name="choropleth-map"
      count={areas.length}
      summary={summary}
      tooltip={tooltip}
      footer={scale}
      onItemClick={
        onPointClick &&
        ((i) => {
          const area = areas[i];
          if (area?.row && area.value != null) onPointClick(area.row);
        })
      }
      render={(view) => {
        if (!areas.length) return { series: [] };
        const mapName = `honestui:${map.name}`;
        if (getMap(mapName)?.geoJSON !== map.geoJSON) registerMap(mapName, map.geoJSON);
        const palette = view.series[key] ?? [view.tokens.mutedForeground];
        const colors = palette.length > 1 ? palette : [view.tokens.background, palette[0]];
        const neutral = withAlpha(view.tokens.foreground, 0.1);
        const series: MapSeriesOption = {
          type: "map",
          map: mapName,
          aspectScale: 1,
          preserveAspect: true,
          top: 4,
          bottom: 4,
          left: 4,
          right: 4,
          roam: !view.loading && !!regions?.roam,
          scaleLimit: { min: 1, max: 8 },
          silent: view.loading,
          selectedMode: false,
          itemStyle: {
            areaColor: neutral,
            borderColor: view.tokens.background,
            borderWidth: regions?.borderWidth ?? 1.2,
          },
          label: {
            show: !!regions?.showLabels && !view.loading,
            fontSize: 10,
            fontWeight: 500,
            formatter: ({ dataIndex }) => areas[dataIndex].code ?? areas[dataIndex].name,
          },
          labelLayout: { hideOverlap: true },
          emphasis: {
            label: { show: false },
            itemStyle: { areaColor: undefined, borderColor: view.tokens.foreground, borderWidth: 1.5 },
          },
          data: areas.map(({ name, value, row }, i) => {
            const ratio = value == null || high === low ? 0.5 : clamp((value - low) / (high - low), 0, 1);
            const fill = view.loading
              ? withAlpha(view.tokens.foreground, 0.05 + (i % 3) * 0.04)
              : value == null
                ? neutral
                : (color.lerp(ratio, colors) ?? neutral);
            return {
              name,
              value: value ?? NaN,
              itemStyle: { areaColor: fill },
              label: { color: value == null ? view.tokens.foreground : labelColor(fill) },
              emphasis: { itemStyle: { areaColor: fill } },
              cursor: row && value != null && onPointClick ? "pointer" : "default",
            };
          }),
        };
        return {
          series: [series],
          tooltip: {
            formatter: ({ dataIndex: i }: { dataIndex: number }) => {
              const { name, value } = areas[i];
              return view.tip(name, [
                {
                  key: value == null ? undefined : key,
                  label,
                  value: value == null ? noDataLabel : format(value),
                },
              ]);
            },
          },
        };
      }}
    />
  );
}

ChoroplethMap.Regions = Regions;
ChoroplethMap.Legend = Legend;
ChoroplethMap.Tooltip = Tooltip;
