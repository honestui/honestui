"use client";

import { AreaChart, BarList, CategoryBar, FunnelChart, Heatmap, Sparkline } from "honestui/charts";
import { Armchair, BedDouble, CookingPot, Flame, LampDesk, Layers, Library, Soup } from "honestui/icons";
import { useMemo } from "react";

import { ACCENT, FAINT, HEAT, INK, QUIET } from "./colors";
import type { Channel, Report, TodayReport } from "./data";
import {
  formatCount,
  formatCountCompact,
  formatMoney,
  formatMoneyCompact,
  relativeChange,
} from "./format";
import { Card, CardHeading, Change } from "./ui";

const TODAY_CONFIG = {
  today: { label: "Today", colors: ACCENT },
  before: { label: "Last week" },
};
const CHANNEL_CONFIG = { revenue: { label: "Revenue", colors: INK } };
const CUSTOMER_CONFIG = {
  returning: { label: "Returning", colors: ACCENT },
  first: { label: "First order", colors: FAINT },
};
const TREND_CONFIG = { revenue: { label: "Revenue", colors: QUIET } };
const FUNNEL_CONFIG = { people: { label: "Sessions", colors: ACCENT } };
const HEAT_CONFIG = { orders: { label: "Orders", colors: HEAT } };

const PRODUCT_ICONS: Record<string, React.ElementType> = {
  "Ridge table lamp": LampDesk,
  "Linen duvet set": BedDouble,
  "Arc lounge chair": Armchair,
  "Stoneware dinner set": Soup,
  "Wool throw": Layers,
  "Oak bookshelf": Library,
  "Cast iron pot": CookingPot,
  "Beeswax candles": Flame,
};

export function TodayCard({ today }: { today: TodayReport }) {
  const chartOptions = useMemo(
    () => ({
      grid: { left: 0, right: 0, top: 8, bottom: 2 },
      yAxis: { type: "value", show: false, min: 0 },
      xAxis: { type: "category", show: false, boundaryGap: false, data: today.points.map(({ hour }) => hour) },
      tooltip: { show: false },
    }),
    [today],
  );
  const change = today.before > 0 ? relativeChange(today.revenue / today.before - 1) : null;

  return (
    <Card aria-labelledby="today">
      <div className="flex flex-col gap-1 px-6 pt-6 sm:px-7 sm:pt-7">
        <h2
          className="text-[13px] leading-5 font-normal text-[var(--hui-color-foreground-base-secondary)]"
          data-slot="section-heading"
          id="today"
        >
          Today by {today.asOf}
        </h2>
        <p className="text-[28px] leading-9 font-medium tracking-[-0.03em] text-[var(--hui-color-foreground-base-primary)] tabular-nums">
          {formatMoney(today.revenue)}
        </p>
        <p className="text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
          <Change value={change} /> vs. last {today.weekday} by {today.asOf}
        </p>
      </div>
      <AreaChart
        ariaLabel={`Revenue through the day. ${formatMoney(today.revenue)} by ${today.asOf}, compared with ${formatMoney(today.before)} last ${today.weekday}.`}
        chartOptions={chartOptions}
        className="mt-auto -ml-2 h-44 w-[calc(100%+8px)]"
        config={TODAY_CONFIG}
        curveType="linear"
        data={today.points}
        xDataKey="hour"
      >
        <AreaChart.Area
          compareDataKey="before"
          dataKey="today"
          strokeVariant="solid"
          strokeWidth={2}
          variant="gradient"
        />
      </AreaChart>
    </Card>
  );
}

export function ChannelsCard({
  report,
  channel,
  onChannelChange,
}: {
  report: Report;
  channel: Channel | null;
  onChannelChange: (channel: Channel | null) => void;
}) {
  const total = report.channels.reduce((sum, row) => sum + row.revenue, 0);
  const top = report.channels.reduce((best, row) => (row.revenue > best.revenue ? row : best));
  const shown = report.channels.find((row) => row.channel === channel) ?? top;

  return (
    <Card aria-labelledby="channels" className="gap-5 p-6 sm:p-7">
      <CardHeading id="channels" label="Channels">
        {shown.channel} brings in {total > 0 ? Math.round((shown.revenue / total) * 100) : 0}%
      </CardHeading>
      <BarList
        animation={false}
        ariaLabel="Revenue by channel. Choose a channel to filter the page."
        className="mt-auto [&_.font-mono]:font-sans [&_.font-mono]:font-normal [&_.opacity-30]:opacity-100 [&_.opacity-30_.absolute]:opacity-25 [&_li]:text-[13px] [&_li]:leading-5 [&_ul]:gap-1.5"
        config={CHANNEL_CONFIG}
        data={report.channels}
        nameKey="channel"
        onValueChange={(item) =>
          onChannelChange(item.name === channel ? null : (item.name as Channel))
        }
        selectedName={channel}
        valueFormatter={formatMoney}
        valueKey="revenue"
        variant="track"
      />
    </Card>
  );
}

export function CustomersCard({ report }: { report: Report }) {
  const { returning, first } = report.customerTotals;
  const total = returning + first;
  const share = total > 0 ? returning / total : 0;
  const rows = [
    { type: "returning", label: "Returning", amount: returning, share, dot: "bg-[#3e63dd] dark:bg-[#7590f2]" },
    { type: "first", label: "First order", amount: first, share: 1 - share, dot: "bg-[#d6d6d6] dark:bg-[#454545]" },
  ];

  return (
    <Card aria-labelledby="customers" className="gap-5 p-6 sm:p-7 md:max-lg:col-span-2">
      <CardHeading id="customers" label="Customers">
        Repeat customers bring in {Math.round(share * 100)}%
      </CardHeading>
      <div className="mt-auto flex flex-col gap-5">
        <CategoryBar
          className="[&_[role=img]>div]:rounded-[8px]"
          config={CUSTOMER_CONFIG}
          data={rows}
          gap={3}
          height={104}
          nameKey="type"
          valueFormatter={formatMoney}
          valueKey="amount"
        />
        <dl className="flex flex-col gap-2.5 text-[13px] leading-5">
          {rows.map((row) => (
            <div className="flex items-center gap-2.5" key={row.type}>
              <span aria-hidden="true" className={`size-2 rounded-full ${row.dot}`} />
              <dt className="flex-1 text-[var(--hui-color-foreground-base-primary)]">{row.label}</dt>
              <dd className="text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                {formatMoneyCompact(row.amount)}
              </dd>
              <dd className="w-10 text-right text-[var(--hui-color-foreground-base-primary)] tabular-nums">
                {Math.round(row.share * 100)}%
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  );
}

export function ProductsCard({ report }: { report: Report }) {
  const compared = report.previousTotals !== null;
  const products = report.products.slice(0, 5);

  return (
    <Card aria-labelledby="products" className="gap-4 p-6 sm:p-7">
      <CardHeading id="products" label="Top products">
        {products[0].name} is out in front
      </CardHeading>
      <ol className="-mx-2 mt-auto flex flex-col">
        {products.map((product) => {
          const Icon = PRODUCT_ICONS[product.name];
          return (
            <li
              className="flex items-center gap-2.5 rounded-[var(--hui-radius-3)] px-2 py-2.5"
              key={product.name}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--hui-radius-3)] bg-[var(--tint)] text-[var(--hui-color-foreground-base-primary)]">
                <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.5} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-pretty text-sm leading-5 [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-primary)]">
                  {product.name}
                </span>
                <span className="block text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                  {product.category}
                </span>
              </span>
              <Sparkline
                ariaLabel={`${product.name} revenue trend`}
                className="h-8 w-8 shrink-0 sm:w-24"
                config={TREND_CONFIG}
                data={product.trend}
                dataKey="revenue"
                xDataKey="label"
              >
                <Sparkline.Tooltip valueFormatter={formatMoney} />
              </Sparkline>
              <span className="w-[68px] shrink-0 text-right sm:w-24">
                <span className="block text-sm leading-5 text-[var(--hui-color-foreground-base-primary)] tabular-nums">
                  {formatMoney(product.revenue)}
                </span>
                {compared && (
                  <Change className="block text-[13px] leading-5" value={relativeChange(product.change)} />
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

const formatShare = (share: number) =>
  `${(share * 100).toFixed(share < 0.1 ? 1 : 0)}%`;

export function CheckoutCard({ report }: { report: Report }) {
  const first = report.funnel[0].people;
  const last = report.funnel[report.funnel.length - 1].people;
  const rate = first > 0 ? ((last / first) * 100).toFixed(1) : "0";

  return (
    <Card aria-labelledby="checkout" className="gap-5 p-6 sm:p-7">
      <CardHeading id="checkout" label="Checkout">
        {rate}% of visits end in an order
      </CardHeading>
      <dl className="grid grid-cols-5 px-2 pt-1 text-center tabular-nums">
        {report.funnel.map(({ stage, people }) => (
          <div key={stage}>
            <dt className="sr-only">{stage}</dt>
            <dd className="text-[13px] leading-5 font-medium text-[var(--hui-color-foreground-base-primary)]">
              {first > 0 ? formatShare(people / first) : "0%"}
            </dd>
            <dd className="text-[11px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
              {formatCountCompact(people)}
            </dd>
          </div>
        ))}
      </dl>
      <FunnelChart
        calculateFrom="first"
        className="min-h-[200px] w-full flex-1"
        config={FUNNEL_CONFIG}
        data={report.funnel}
        dataKey="people"
        nameKey="stage"
      >
        <FunnelChart.Axis />
        <FunnelChart.Tooltip valueFormatter={formatCount} />
        <FunnelChart.Funnel dropOffLabels={false} radius={8} />
      </FunnelChart>
      {report.hasTrackingGap && (
        <p className="text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
          Leaves out Oct 18 – 19, when session tracking was down.
        </p>
      )}
    </Card>
  );
}

export function OrderTimesCard({ report }: { report: Report }) {
  const data = useMemo(
    () => report.orderTimes.map((cell) => ({ ...cell, orders: Number(cell.orders.toFixed(1)) })),
    [report.orderTimes],
  );
  const busiest = data.reduce((best, cell) => (cell.orders > best.orders ? cell : best));
  const rows = new Set(data.map((cell) => cell.day)).size;

  return (
    <Card aria-labelledby="order-times" className="gap-5 p-6 pb-3 sm:p-7 sm:pb-4">
      <CardHeading id="order-times" label="Order times">
        Busiest on {busiest.day}s at {busiest.hour}
      </CardHeading>
      <div style={{ height: 26 + rows * 28 }}>
        <Heatmap
          ariaLabel="Average orders for each hour of each weekday"
          className="h-full w-full"
          config={HEAT_CONFIG}
          data={data}
          min={0}
          valueDataKey="orders"
          xDataKey="hour"
          yDataKey="day"
        >
          <Heatmap.XAxis tickFormatter={(value, index) => (index % 3 === 0 ? value : "")} />
          <Heatmap.YAxis tickFormatter={(value) => value.slice(0, 3)} />
          <Heatmap.Tooltip valueFormatter={(value) => `${value} per hour`} />
          <Heatmap.Cells gap={4} radius={6} />
        </Heatmap>
      </div>
    </Card>
  );
}
