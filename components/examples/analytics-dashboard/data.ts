/**
 * Two years of hourly sample data for Oakline, a fictional home goods store.
 *
 * Everything on the page is added up from the same hourly cells, so totals,
 * breakdowns, filters, and comparisons always agree with each other. The cells
 * come from a fixed seed and a fixed "now", so they never change between
 * renders. To use real data, replace `buildReport` and keep its return type.
 */

export const MARKETS = ["United States", "United Kingdom", "Canada"] as const;
export const CHANNELS = [
  "Organic search",
  "Direct",
  "Paid social",
  "Email",
  "Referral",
] as const;
export const METRICS = ["revenue", "orders", "conversion", "averageOrder"] as const;

export type Market = (typeof MARKETS)[number];
export type Channel = (typeof CHANNELS)[number];
export type Metric = (typeof METRICS)[number];
export type Comparison = "year" | "period" | "none";

export interface Filters {
  /** Whole days since 1970-01-01, both included. */
  from: number;
  to: number;
  market: Market | "all";
  channel: Channel | null;
  comparison: Comparison;
}

/** A value is null when it was not recorded, which is different from zero. */
export type MetricValues = Record<Metric, number | null>;

export type SeriesPoint = {
  key: string;
  label: string;
  previousLabel: string;
  current: MetricValues;
  previous: MetricValues | null;
};

export interface Report {
  granularity: "hour" | "day" | "week";
  points: SeriesPoint[];
  totals: MetricValues;
  previousTotals: MetricValues | null;
  /** The bucket that is still filling up, when the range reaches today. */
  partial: { key: string; label: string; progress: number } | null;
  /** The range the comparison covers, for captions. */
  previousRange: { from: number; to: number } | null;
  events: { key: string; label: string }[];
  /** True when the range includes days with no session tracking. */
  hasTrackingGap: boolean;
  channels: { channel: Channel; revenue: number }[];
  funnel: { stage: string; people: number }[];
  products: {
    name: string;
    category: string;
    revenue: number;
    change: number | null;
    trend: { label: string; revenue: number }[];
  }[];
  customerTotals: { returning: number; first: number };
  orderTimes: { day: string; hour: string; orders: number }[];
}

/* Calendar ---------------------------------------------------------------- */

const DAY_MS = 86_400_000;

export function dayIndex(year: number, month: number, day: number) {
  return Math.round(Date.UTC(year, month - 1, day) / DAY_MS);
}

export function fromDate(date: Date) {
  return dayIndex(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function toDate(day: number) {
  const utc = new Date(day * DAY_MS);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
}

const FORMATS = {
  short: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
  full: new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }),
  year: new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }),
};

export function formatDay(day: number, style: keyof typeof FORMATS = "short") {
  return FORMATS[style].format(day * DAY_MS);
}

export function formatDayRange(from: number, to: number) {
  return from === to ? formatDay(from, "year") : `${formatDay(from)} – ${formatDay(to, "year")}`;
}

function isoDay(day: number) {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/** 0 is Monday. 1970-01-01 was a Thursday. */
function weekday(day: number) {
  return (((day + 3) % 7) + 7) % 7;
}

function formatHour(hour: number) {
  return `${hour % 12 === 0 ? 12 : hour % 12} ${hour < 12 ? "AM" : "PM"}`;
}

/** Thursday, October 29, 2026 at 2 PM. Today has fourteen finished hours. */
export const TODAY = dayIndex(2026, 10, 29);
const HOURS_TODAY = 14;

/** Hidden days before this one only feed year-over-year comparisons. */
export const FIRST_DAY = dayIndex(2025, 11, 1);
const DATA_START = dayIndex(2024, 11, 1);
const DAYS = TODAY - DATA_START + 1;

/** Session tracking was down on these days. Orders were still recorded. */
const TRACKING_GAP = { from: dayIndex(2026, 10, 18), to: dayIndex(2026, 10, 19) };

/** The autumn collection lifts demand, then fades over about two weeks. */
const LAUNCHES = [
  { day: dayIndex(2025, 10, 10), lift: 0.16 },
  { day: dayIndex(2026, 10, 8), lift: 0.46 },
];

const EVENTS = [{ day: dayIndex(2026, 10, 10), label: "Autumn collection" }];

/* Generation -------------------------------------------------------------- */

const MARKET_SHARE = [0.6, 0.24, 0.16];
const MARKET_CONVERSION = [1.06, 0.97, 0.86];
const MARKET_ORDER = [1, 0.93, 0.95];

const CHANNEL_SHARE = [0.32, 0.25, 0.2, 0.13, 0.1];
const CHANNEL_CONVERSION = [0.0232, 0.0281, 0.0126, 0.0372, 0.0195];
const CHANNEL_ORDER = [1, 1.02, 0.9, 1.07, 0.98];
const CHANNEL_RETURNING = [0.29, 0.52, 0.14, 0.68, 0.22];

const WEEKDAY_TRAFFIC = [1.03, 0.96, 0.93, 0.94, 0.98, 1.07, 1.1];
const WEEKDAY_HOURS = [
  8, 5, 3, 2, 2, 4, 10, 20, 32, 40, 46, 52, 58, 55, 48, 45, 46, 50, 58, 70, 78, 72, 48, 24,
];
const WEEKEND_HOURS = [
  12, 8, 5, 3, 2, 3, 6, 14, 30, 52, 70, 78, 76, 72, 68, 64, 60, 56, 56, 60, 64, 58, 40, 22,
];

const PRODUCTS = [
  { name: "Ridge table lamp", category: "Lighting", weight: 21, drift: 0.5, sale: 1.2 },
  { name: "Linen duvet set", category: "Bedding", weight: 18, drift: -0.16, sale: 0.62 },
  { name: "Arc lounge chair", category: "Furniture", weight: 15, drift: 0.18, sale: 1.75 },
  { name: "Stoneware dinner set", category: "Kitchen", weight: 14, drift: 0.34, sale: 0.9 },
  { name: "Wool throw", category: "Bedding", weight: 11, drift: 0.12, sale: 0.5 },
  { name: "Oak bookshelf", category: "Furniture", weight: 10, drift: -0.28, sale: 0.8 },
  { name: "Cast iron pot", category: "Kitchen", weight: 7, drift: 0.06, sale: 1.3 },
  { name: "Beeswax candles", category: "Decor", weight: 4, drift: 0.3, sale: 0.4 },
];

/** [traffic, conversion] during the year's busy stretches. */
function demand(day: number): [number, number] {
  for (const friday of [dayIndex(2024, 11, 29), dayIndex(2025, 11, 28), dayIndex(2026, 11, 27)]) {
    const offset = day - friday;
    if (offset === 0) return [2.35, 1.52];
    if (offset === 1) return [1.75, 1.3];
    if (offset === 2) return [1.6, 1.22];
    if (offset === 3) return [2.1, 1.5];
    if (offset === -1) return [1.42, 1.1];
    if (offset < 0 && offset >= -6) return [1.08 + (offset + 6) * 0.03, 1];
  }
  let launch = 0;
  for (const { day: start, lift } of LAUNCHES) {
    const age = day - start;
    if (age >= -1 && age <= 21) {
      launch = lift * (age < 2 ? (age + 2) / 4 : Math.exp(-(age - 2) / 5));
    }
  }
  const date = new Date(day * DAY_MS);
  const month = date.getUTCMonth() + 1;
  const dom = date.getUTCDate();
  if (month === 12) return dom <= 17 ? [1.26, 1.08] : dom <= 25 ? [0.92, 0.9] : [1.02, 1];
  if (month === 1) return [0.94, 0.95];
  if (month === 5 && dom >= 21 && dom <= 25) return [1.42, 1.18];
  if (month === 9 && dom >= 4 && dom <= 7) return [1.3, 1.12];
  if (month >= 6 && month <= 8) return [0.95, 0.97];
  if (month === 10) {
    const gifting = Math.max(0, dom - 16) * 0.012;
    return [1 + launch + gifting, 1 + launch * 0.16];
  }
  return [1, 1];
}

function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normal(random: () => number) {
  return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
}

function poisson(mean: number, random: () => number) {
  if (mean > 24) return Math.max(0, Math.round(mean + Math.sqrt(mean) * normal(random)));
  const limit = Math.exp(-mean);
  let count = 0;
  let product = random();
  while (product > limit) {
    count += 1;
    product *= random();
  }
  return count;
}

const CELLS = MARKETS.length * CHANNELS.length;

interface Store {
  /** Indexed by day, then market and channel, then hour. */
  sessions: Uint16Array;
  orders: Uint16Array;
  revenue: Uint32Array;
}

function generate(): Store {
  const size = DAYS * CELLS * 24;
  const store: Store = {
    sessions: new Uint16Array(size),
    orders: new Uint16Array(size),
    revenue: new Uint32Array(size),
  };
  const random = createRandom(20261129);
  const hourTotals = [WEEKDAY_HOURS, WEEKEND_HOURS].map((hours) =>
    hours.reduce((sum, value) => sum + value, 0),
  );

  for (let d = 0; d < DAYS; d++) {
    const day = DATA_START + d;
    const dow = weekday(day);
    const weekend = dow >= 5 ? 1 : 0;
    const hours = weekend ? WEEKEND_HOURS : WEEKDAY_HOURS;
    const [traffic, conversion] = demand(day);
    // About 24% more traffic year over year, with day-to-day noise.
    const trend = Math.exp((day - TODAY) * 0.00059);
    const noise = 1 + (random() - 0.5) * 0.03;
    const daySessions = 9400 * trend * WEEKDAY_TRAFFIC[dow] * traffic * noise;
    const lastHour = day === TODAY ? HOURS_TODAY : 24;

    for (let m = 0; m < MARKETS.length; m++) {
      for (let c = 0; c < CHANNELS.length; c++) {
        // Newsletters go out on Tuesdays and Thursdays.
        const campaign = c === 3 ? (dow === 1 || dow === 3 ? 1.25 : 0.9) : 1;
        const cellSessions = daySessions * MARKET_SHARE[m] * CHANNEL_SHARE[c] * campaign;
        const rate = CHANNEL_CONVERSION[c] * MARKET_CONVERSION[m] * conversion;
        const orderValue = 92 * MARKET_ORDER[m] * CHANNEL_ORDER[c] * (conversion > 1.2 ? 1.09 : 1);

        for (let h = 0; h < lastHour; h++) {
          const i = (d * CELLS + m * CHANNELS.length + c) * 24 + h;
          const sessions = poisson((cellSessions * hours[h]) / hourTotals[weekend], random);
          const orders = Math.min(sessions, poisson(sessions * rate, random));
          store.sessions[i] = sessions;
          store.orders[i] = orders;
          if (orders > 0) {
            const spread = Math.max(0.35, 1 + (normal(random) * 0.3) / Math.sqrt(orders));
            store.revenue[i] = Math.round(orders * orderValue * spread);
          }
        }
      }
    }
  }
  return store;
}

let cached: Store | null = null;
function getStore() {
  return (cached ??= generate());
}

/* Aggregation ------------------------------------------------------------- */

interface Sums {
  sessions: number;
  orders: number;
  revenue: number;
  /** Orders placed while sessions were being tracked. */
  trackedOrders: number;
}

const emptySums = (): Sums => ({ sessions: 0, orders: 0, revenue: 0, trackedOrders: 0 });

function isTracked(day: number) {
  return day < TRACKING_GAP.from || day > TRACKING_GAP.to;
}

function matchingCells(market: Filters["market"], channel: Filters["channel"]) {
  const cells: number[] = [];
  MARKETS.forEach((name, m) => {
    if (market !== "all" && market !== name) return;
    CHANNELS.forEach((source, c) => {
      if (channel === null || channel === source) cells.push(m * CHANNELS.length + c);
    });
  });
  return cells;
}

function addDay(sums: Sums, day: number, cells: number[], hourFrom = 0, hourTo = 24) {
  const { sessions, orders, revenue } = getStore();
  const tracked = isTracked(day);
  const base = (day - DATA_START) * CELLS;
  for (const cell of cells) {
    const start = (base + cell) * 24;
    for (let i = start + hourFrom; i < start + hourTo; i++) {
      sums.orders += orders[i];
      sums.revenue += revenue[i];
      if (tracked) {
        sums.sessions += sessions[i];
        sums.trackedOrders += orders[i];
      }
    }
  }
}

function metricsOf(sums: Sums): MetricValues {
  return {
    revenue: sums.revenue,
    orders: sums.orders,
    conversion: sums.sessions > 0 ? sums.trackedOrders / sums.sessions : null,
    averageOrder: sums.orders > 0 ? sums.revenue / sums.orders : null,
  };
}

/** Each product's share of one day's revenue in one market and channel. */
function productShares(day: number, cell: number) {
  const age = (day - TODAY) / 364;
  const onSale = demand(day)[1] > 1.2;
  const weights = PRODUCTS.map((product, p) => {
    const wave =
      Math.sin(day * (0.16 + p * 0.03) + p * 1.9) * 0.28 + Math.sin(day * 1.7 + p * 4 + cell) * 0.1;
    const bias = 1 + (((p * 7 + cell * 3) % 5) - 2) * 0.07;
    return product.weight * Math.exp(product.drift * age) * bias * (1 + wave) * (onSale ? product.sale : 1);
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => weight / total);
}

function productRevenue(day: number, cells: number[], hourFrom = 0, hourTo = 24) {
  const totals = PRODUCTS.map(() => 0);
  for (const cell of cells) {
    const sums = emptySums();
    addDay(sums, day, [cell], hourFrom, hourTo);
    productShares(day, cell).forEach((share, p) => {
      totals[p] += sums.revenue * share;
    });
  }
  return totals;
}

function returningRevenue(day: number, cells: number[], hourFrom = 0, hourTo = 24) {
  let total = 0;
  for (const cell of cells) {
    const sums = emptySums();
    addDay(sums, day, [cell], hourFrom, hourTo);
    const wobble = 1 + Math.sin(day * 0.43 + cell) * 0.07;
    // Big sale days bring in more first-time customers.
    const sale = demand(day)[1] > 1.2 ? 0.86 : 1;
    total += sums.revenue * CHANNEL_RETURNING[cell % CHANNELS.length] * wobble * sale;
  }
  return total;
}

export function buildReport(filters: Filters): Report {
  const { from, to, market, channel, comparison } = filters;
  const cells = matchingCells(market, channel);
  const length = to - from + 1;
  const granularity = length === 1 ? "hour" : length <= 92 ? "day" : "week";
  const endsToday = to === TODAY;

  // A year back is 364 days, so Fridays line up with Fridays.
  const shift = comparison === "none" ? null : comparison === "year" ? 364 : length;
  const hasPrevious = shift !== null && from - shift >= DATA_START;

  const points: SeriesPoint[] = [];
  let partial: Report["partial"] = null;

  if (granularity === "hour") {
    const hours = endsToday ? HOURS_TODAY : 24;
    for (let h = 0; h < hours; h++) {
      const current = emptySums();
      addDay(current, from, cells, h, h + 1);
      let previous: Sums | null = null;
      if (hasPrevious) {
        previous = emptySums();
        addDay(previous, from - shift, cells, h, h + 1);
      }
      points.push({
        key: `${isoDay(from)}T${String(h).padStart(2, "0")}`,
        label: `${formatDay(from)}, ${formatHour(h)}`,
        previousLabel: hasPrevious ? `${formatDay(from - shift, "year")}, ${formatHour(h)}` : "",
        current: metricsOf(current),
        previous: previous && metricsOf(previous),
      });
    }
  } else {
    const step = granularity === "day" ? 1 : 7;
    for (let start = from; start <= to; start += step) {
      const end = Math.min(to, start + step - 1);
      const current = emptySums();
      const previous = hasPrevious ? emptySums() : null;
      for (let day = start; day <= end; day++) {
        addDay(current, day, cells);
        if (previous) addDay(previous, day - shift!, cells);
      }
      const key = isoDay(start);
      points.push({
        key,
        label: step === 1 ? formatDay(start, "full") : formatDayRange(start, end),
        previousLabel: hasPrevious
          ? step === 1
            ? formatDay(start - shift, "full")
            : formatDayRange(start - shift, end - shift)
          : "",
        current: metricsOf(current),
        previous: previous && metricsOf(previous),
      });
      const daysSoFar = end - start + 1 - (end === TODAY ? 1 - HOURS_TODAY / 24 : 0);
      if (daysSoFar < step) {
        partial = {
          key,
          label: step === 1 ? "Today so far" : "Week so far",
          progress: daysSoFar / step,
        };
      }
    }
  }

  // Totals stop at the same hour in both periods, so a day that is still
  // filling up is never compared with a finished one.
  const totalSums = emptySums();
  const previousSums = emptySums();
  const productTotals = PRODUCTS.map(() => 0);
  const productPrevious = PRODUCTS.map(() => 0);
  const trends = PRODUCTS.map((): { label: string; revenue: number }[] => []);
  const trendStep = Math.max(1, Math.ceil(length / 30));
  let returningTotal = 0;

  for (let day = from; day <= to; day++) {
    const offset = day - from;
    addDay(totalSums, day, cells);

    const sold = productRevenue(day, cells);
    sold.forEach((value, p) => {
      productTotals[p] += value;
      if (offset % trendStep === 0) trends[p].push({ label: formatDay(day), revenue: 0 });
      trends[p][trends[p].length - 1].revenue += value;
    });

    if (hasPrevious) {
      const hourTo = day === TODAY ? HOURS_TODAY : 24;
      addDay(previousSums, day - shift, cells, 0, hourTo);
      productRevenue(day - shift, cells, 0, hourTo).forEach((value, p) => {
        productPrevious[p] += value;
      });
    }

    returningTotal += returningRevenue(day, cells);
  }

  // A single day is too little for daily buckets, so show its hours instead.
  if (granularity === "hour") {
    trends.forEach((trend) => (trend.length = 0));
    for (let h = 0; h < (endsToday ? HOURS_TODAY : 24); h++) {
      productRevenue(from, cells, h, h + 1).forEach((value, p) => {
        trends[p].push({ label: formatHour(h), revenue: value });
      });
    }
  }

  // Channels ignore the channel filter, because they are the filter.
  const channels = CHANNELS.map((name) => {
    const sums = emptySums();
    const channelCells = matchingCells(market, name);
    for (let day = from; day <= to; day++) addDay(sums, day, channelCells);
    return { channel: name, revenue: sums.revenue };
  });

  const { sessions, trackedOrders } = totalSums;
  const checkouts = Math.round(trackedOrders * 1.58);
  const carts = Math.round(trackedOrders * 3.12);
  const funnel = [
    { stage: "Visited", people: sessions },
    { stage: "Viewed", people: Math.round(sessions * 0.54 + trackedOrders * 2) },
    { stage: "In cart", people: carts },
    { stage: "Checkout", people: checkouts },
    { stage: "Ordered", people: trackedOrders },
  ];

  const orderTimes = buildOrderTimes(from, to, cells);

  return {
    granularity,
    points,
    totals: metricsOf(totalSums),
    previousTotals: hasPrevious ? metricsOf(previousSums) : null,
    partial,
    previousRange: hasPrevious ? { from: from - shift, to: to - shift } : null,
    events:
      granularity === "day"
        ? EVENTS.filter(({ day }) => day >= from && day <= to).map(({ day, label }) => ({
            key: isoDay(day),
            label,
          }))
        : [],
    hasTrackingGap: from <= TRACKING_GAP.to && to >= TRACKING_GAP.from,
    channels,
    funnel,
    products: PRODUCTS.map((product, p) => ({
      name: product.name,
      category: product.category,
      revenue: productTotals[p],
      change: hasPrevious && productPrevious[p] > 0 ? productTotals[p] / productPrevious[p] - 1 : null,
      trend: trends[p],
    })).sort((a, b) => b.revenue - a.revenue),
    customerTotals: { returning: returningTotal, first: totalSums.revenue - returningTotal },
    orderTimes,
  };
}

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

/** Average orders per hour. Hours that have not happened yet are not averaged in. */
function buildOrderTimes(from: number, to: number, cells: number[]) {
  const { orders } = getStore();
  const totals = new Float64Array(7 * 24);
  const counts = new Uint16Array(7 * 24);
  for (let day = from; day <= to; day++) {
    const dow = weekday(day);
    const lastHour = day === TODAY ? HOURS_TODAY : 24;
    for (let h = 0; h < lastHour; h++) {
      counts[dow * 24 + h] += 1;
      for (const cell of cells) {
        totals[dow * 24 + h] += orders[((day - DATA_START) * CELLS + cell) * 24 + h];
      }
    }
  }
  return WEEKDAYS.flatMap((name, dow) =>
    Array.from({ length: 24 }, (_, h) => ({ name, dow, h })),
  ).flatMap(({ name, dow, h }) => {
    const count = counts[dow * 24 + h];
    return count > 0
      ? [{ day: name, hour: formatHour(h), orders: totals[dow * 24 + h] / count }]
      : [];
  });
}


export interface TodayReport {
  /** Running revenue by the end of each hour. Null for hours still to come. */
  points: { hour: string; today: number | null; before: number }[];
  revenue: number;
  /** Revenue by the same hour one week earlier. */
  before: number;
  weekday: string;
  asOf: string;
}

/** Today against the same weekday last week, hour by hour. */
export function buildToday(market: Filters["market"], channel: Filters["channel"]): TodayReport {
  const cells = matchingCells(market, channel);
  let today = 0;
  let before = 0;
  let beforeNow = 0;
  const points = Array.from({ length: 24 }, (_, h) => {
    const current = emptySums();
    const previous = emptySums();
    addDay(previous, TODAY - 7, cells, h, h + 1);
    before += previous.revenue;
    if (h < HOURS_TODAY) {
      addDay(current, TODAY, cells, h, h + 1);
      today += current.revenue;
      beforeNow = before;
    }
    return { hour: formatHour((h + 1) % 24), today: h < HOURS_TODAY ? today : null, before };
  });
  return {
    points,
    revenue: today,
    before: beforeNow,
    weekday: WEEKDAYS[weekday(TODAY)],
    asOf: formatHour(HOURS_TODAY),
  };
}
