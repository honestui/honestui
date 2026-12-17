/** Equal width intervals. A boundary belongs to the bin on its right except at the upper limit. */
export type HistogramBin = { start: number; end: number; count: number };

export function binHistogram(
  values: readonly number[],
  { binCount, binWidth }: { binCount?: number; binWidth?: number } = {},
): HistogramBin[] {
  let min = Infinity;
  let max = -Infinity;
  let n = 0;
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
    n++;
  }
  if (!n) return [];
  const limit = 1000;
  let edges: number[] = [];
  // Snap only the computed grid to correct division noise (such as 0.3 / 0.1).
  // Compare the actual samples against these edges without rounding them.
  if (binWidth !== undefined && Number.isFinite(binWidth) && binWidth > 0) {
    const multiple = (value: number) => {
      const quotient = value / binWidth;
      const nearest = Math.round(quotient);
      return Math.abs(nearest - quotient) <= Number.EPSILON * Math.abs(quotient) ? nearest : quotient;
    };
    const first = Math.floor(multiple(min));
    const last = Math.ceil(multiple(max));
    const count = Math.max(1, last - first);
    if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last) || count > limit) {
      return binHistogram(values, { binCount: limit });
    }
    edges = Array.from({ length: count + 1 }, (_, i) => {
      const value = (first + i) * binWidth;
      return Math.abs(first + i) < 1e15 ? Number(value.toPrecision(15)) : value;
    });
  } else if (max === min) {
    const half = Math.max(0.5, Math.abs(min) * Number.EPSILON);
    edges = [min - half, min + half];
  } else {
    const target = binCount && Number.isFinite(binCount) ? Math.floor(binCount) : Math.ceil(Math.log2(n)) + 1;
    const count = Math.min(limit, Math.max(1, target));
    const span = max - min;
    for (let i = 0; i <= count; i++) {
      const fraction = i / count;
      const edge = Number.isFinite(span) ? min + fraction * span : (1 - fraction) * min + fraction * max;
      edges.push(i === 0 ? min : i === count ? max : edge);
    }
  }
  // Endpoints can coincide when the requested width is below floating-point resolution.
  const bins: HistogramBin[] = [];
  for (let i = 1; i < edges.length; i++) {
    const start = Math.max(-Number.MAX_VALUE, edges[i - 1]);
    const end = Math.min(Number.MAX_VALUE, edges[i]);
    if (end > start) bins.push({ start, end, count: 0 });
  }
  if (!bins.length) return binHistogram(values, { binCount: 1 });
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    let low = 0;
    let high = bins.length - 1;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (value < bins[middle].end) high = middle;
      else low = middle + 1;
    }
    bins[low].count++;
  }
  return bins;
}

export type DistributionSummary = {
  count: number;
  min: number;
  lowerWhisker: number;
  q1: number;
  median: number;
  q3: number;
  upperWhisker: number;
  max: number;
  outliers: number[];
};

/** Linear interpolation between sample ranks (R type 7). Whiskers end at observed values. */
export function summarizeDistribution(samples: readonly number[]): DistributionSummary | null {
  const values = samples.filter(Number.isFinite).sort((a, b) => a - b);
  const count = values.length;
  if (!count) return null;
  const quantile = (fraction: number) => {
    const rank = (count - 1) * fraction;
    const left = Math.floor(rank);
    return values[left] + (values[Math.ceil(rank)] - values[left]) * (rank - left);
  };
  const q1 = quantile(0.25);
  const q3 = quantile(0.75);
  const fence = 1.5 * (q3 - q1);
  let low = 0;
  let high = count - 1;
  while (values[low] < q1 - fence) low++;
  while (values[high] > q3 + fence) high--;
  return {
    count,
    min: values[0],
    lowerWhisker: values[low],
    q1,
    median: quantile(0.5),
    q3,
    upperWhisker: values[high],
    max: values[count - 1],
    outliers: [...values.slice(0, low), ...values.slice(high + 1)],
  };
}

/** Gaussian kernel density, scaled to peak width per group and clipped at the observed extrema. */
export function violinDensity(samples: readonly number[], summary: DistributionSummary, bandwidth?: number) {
  const { min, max, count } = summary;
  if (max === min) return [];
  const values = samples.filter(Number.isFinite);
  const mean = values.reduce((total, v) => total + v, 0) / count;
  const deviation = Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (count - 1));
  const h = bandwidth && bandwidth > 0 && Number.isFinite(bandwidth) ? bandwidth : deviation * count ** -0.2;
  const curve = Array.from({ length: 81 }, (_, i) => {
    const y = min + ((max - min) * i) / 80;
    let density = 0;
    for (const x of values) density += Math.exp(-0.5 * ((y - x) / h) ** 2);
    return { y, density };
  });
  const peak = Math.max(...curve.map((point) => point.density));
  return curve.map(({ y, density }) => ({ y, width: density / peak }));
}
/** Largest remainders keep the grid full while preserving the original totals for labels. */
export function allocateCells(values: readonly number[], count: number) {
  const positive = values.map((value) => (Number.isFinite(value) && value > 0 ? value : 0));
  const total = positive.reduce((a, b) => a + b, 0);
  if (!total) return positive;
  if (!Number.isFinite(total)) {
    const largest = positive.reduce((max, value) => Math.max(max, value), 0);
    return allocateCells(
      positive.map((value) => value / largest),
      count,
    );
  }
  const shares = positive.map((value) => (value / total) * count);
  const cells = shares.map(Math.floor);
  const order = shares
    .map((value, i) => ({ i, fraction: value - cells[i] }))
    .sort((a, b) => b.fraction - a.fraction);
  const remaining = count - cells.reduce((a, b) => a + b, 0);
  for (let i = 0; i < remaining; i++) cells[order[i].i]++;
  return cells;
}
