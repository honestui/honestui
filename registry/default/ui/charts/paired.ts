import { formatNumber, labelOf, quantity, type PlotProps, type PlotTooltipProps } from "./plot";

export type PairedValue = { name: string; start: number; end: number };
export interface PairedChartProps extends PlotProps {
  data: PairedValue[];
  /** Formats the absolute difference before a sign is added, e.g. percentage points. */
  changeFormatter?: (value: number) => string;
  min?: number;
  max?: number;
  onPointClick?: (row: PairedValue) => void;
}

export function pairedValues(
  { config, data, changeFormatter }: PairedChartProps,
  tooltip?: PlotTooltipProps,
) {
  const rows = data.filter((row) => Number.isFinite(row.start) && Number.isFinite(row.end));
  const format = tooltip?.valueFormatter ?? formatNumber;
  const start = labelOf(config, "start");
  const end = labelOf(config, "end");
  const details = (i: number) => {
    const row = rows[i];
    const change = row.end - row.start;
    return [
      { key: "start", label: start, value: format(row.start) },
      { key: "end", label: end, value: format(row.end) },
      {
        label: "Change",
        value: (change > 0 ? "+" : change < 0 ? "−" : "") + (changeFormatter ?? format)(Math.abs(change)),
      },
    ];
  };
  const summary =
    `${start} to ${end} for ${quantity(rows.length, "category", "categories")}. ` +
    rows
      .slice(0, 6)
      .map((row) => `${row.name} ${format(row.start)} to ${format(row.end)}`)
      .join(", ");
  return { rows, start, end, details, summary, format };
}
