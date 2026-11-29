import type { Metric } from "./data";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const moneyExact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const moneyCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const count = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const countCompact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatMoney = (value: number) => money.format(value);
export const formatMoneyCompact = (value: number) => moneyCompact.format(value);
export const formatCount = (value: number) => count.format(value);
export const formatCountCompact = (value: number) =>
  value < 10_000 ? count.format(value) : countCompact.format(value);

export interface MetricInfo {
  label: string;
  format: (value: number) => string;
  formatAxis: (value: number) => string;
}

export const METRIC_INFO: Record<Metric, MetricInfo> = {
  revenue: {
    label: "Revenue",
    format: formatMoney,
    formatAxis: formatMoneyCompact,
  },
  orders: {
    label: "Orders",
    format: formatCount,
    formatAxis: formatCount,
  },
  conversion: {
    label: "Conversion rate",
    format: (value) => percent.format(value),
    formatAxis: (value) => `${Number((value * 100).toFixed(1))}%`,
  },
  averageOrder: {
    label: "Average order",
    format: (value) => moneyExact.format(value),
    formatAxis: formatMoney,
  },
};

export interface ChangeValue {
  /** Above zero is up, below zero is down. */
  direction: number;
  text: string;
}

/** A change that rounds to zero has no direction, so it is never colored. */
function signed(value: number, digits: number, unit: string): ChangeValue {
  const text = Math.abs(value).toFixed(digits);
  if (Number(text) === 0) return { direction: 0, text: `0${unit}` };
  return { direction: value, text: `${value > 0 ? "+" : "−"}${text}${unit}` };
}

/** A relative change such as "+12.4%", with a real minus sign. */
export function relativeChange(change: number | null): ChangeValue | null {
  if (change === null) return null;
  const percentage = change * 100;
  return signed(percentage, Math.abs(percentage) >= 100 ? 0 : 1, "%");
}

/** Rates change by points, because a percent of a percent is easy to misread. */
export function metricChange(
  metric: Metric,
  current: number | null,
  previous: number | null | undefined,
): ChangeValue | null {
  if (current === null || previous === null || previous === undefined || previous === 0) return null;
  if (metric === "conversion") {
    return signed((current - previous) * 100, 2, " pts");
  }
  return relativeChange(current / previous - 1);
}
