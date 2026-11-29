"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { AreaChart } from "@/registry/default/charts/area-chart";

import { PRODUCTS, SUPPLIERS, formatDate, formatDay, money, pieces, plural, type Product } from "./data";
import {
  OUTLOOK,
  REASONS,
  adjust,
  effectsOf,
  outlook,
  reorder,
  stateOf,
  stockOf,
  suggestedOrder,
  type Reason,
} from "./model";
import { effectText } from "./orders";
import { ACTIONS, Count, Detail, DetailHeading, ListGroup, ListHeading, ListRow, SECONDARY, Section, StockBar, TOKENS } from "./ui";
import type { ShopState } from "./use-shop";
import { Vessel } from "./vessel";

export function stockGroups({ shop }: ShopState) {
  const items = PRODUCTS.map((product) => {
    const stock = stockOf(shop, product.id);
    return { product, stock, state: stateOf(product.id, stock) };
  });
  return {
    short: items.filter((item) => item.state === "short"),
    low: items.filter((item) => item.state === "low"),
    fine: items.filter((item) => item.state === "fine"),
  };
}

export function firstProduct(state: ShopState) {
  const { short, low, fine } = stockGroups(state);
  return [...short, ...low, ...fine][0].product.id;
}

export function StockList({ state, current }: { state: ShopState; current?: string }) {
  const { short, low, fine } = stockGroups(state);
  const held = Object.values(state.shop.onShelf).reduce((total, count) => total + count, 0);

  const row = ({ product, stock }: (typeof short)[number]) => (
    <ListRow current={product.id === current} href={`#stock/${product.id}`} key={product.id}>
      <span aria-hidden="true" className="flex w-12 shrink-0 items-end justify-center">
        <Vessel className="h-11" form={product.form} glaze={product.glaze} tight />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">{product.name}</span>
        <span className={cn("truncate", SECONDARY)}>
          {product.glazeName}, shelf {product.bin}
        </span>
      </span>
      <span className="flex w-28 shrink-0 flex-col items-end gap-2">
        <span
          className={cn(
            "text-[13px] leading-4 tabular-nums",
            stock.short > 0 ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]",
          )}
        >
          {stock.short > 0 ? `${stock.short} short` : `${stock.free} free`}
        </span>
        <StockBar className="w-full" stock={stock} />
      </span>
    </ListRow>
  );

  return (
    <>
      <ListHeading title="Stock">
        {plural(held, "piece")} on {plural(PRODUCTS.length, "shelf", "shelves")}
      </ListHeading>
      <ListGroup count={short.length} title="Short">
        {short.map(row)}
      </ListGroup>
      <ListGroup count={low.length} title="Running low">
        {low.map(row)}
      </ListGroup>
      <ListGroup count={fine.length} title="In stock">
        {fine.map(row)}
      </ListGroup>
    </>
  );
}

/* ----------------------------------------------------------------- Detail */

export function StockDetail({ state, product }: { state: ShopState; product: Product }) {
  const { shop } = state;
  const stock = stockOf(shop, product.id);
  const [dialog, setDialog] = useState<"count" | "order" | null>(null);
  const supplier = SUPPLIERS[product.supplier];

  const promised = [...state.fulfilment.values()].flatMap((entry) =>
    entry.lines.filter((line) => line.product === product.id).map((line) => ({ entry, line })),
  );
  const history = shop.movements.filter((movement) => movement.product === product.id);

  return (
    <Detail back="#stock" backLabel="Stock">
      <div className="flex flex-wrap-reverse items-end justify-between gap-x-6 border-b-[0.5px] border-[var(--rule-strong)]">
        <div className="min-w-0 flex-1 basis-64 pb-7">
          <DetailHeading over={`${product.sku}, shelf ${product.bin}`} title={product.name}>
            {product.glazeName}, {money(product.price)}, from {supplier.name}
          </DetailHeading>
          <div className="flex gap-2 pt-5">
            <Button onClick={() => setDialog("order")}>Order more</Button>
            <Button onClick={() => setDialog("count")} variant="outline">
              Change count
            </Button>
          </div>
        </div>
        <Vessel
          className="-mb-[9px] h-44 shrink-0 max-sm:mx-auto max-sm:h-36 max-sm:mb-5 sm:me-6"
          form={product.form}
          glaze={product.glaze}
          tight
        />
      </div>

      <dl className="grid grid-cols-2 gap-y-6 pt-6 sm:grid-cols-4">
        <Figure label="On the shelf" value={stock.onShelf} />
        <Figure label="Promised" value={stock.promised} />
        {stock.short > 0 ? (
          <Figure caution label="Short" value={stock.short} />
        ) : (
          <Figure label="Free to sell" value={stock.free} />
        )}
        <Figure
          label={stock.nextArrival === null ? "On the way" : `Arrives ${formatDay(stock.nextArrival)}`}
          value={stock.incoming}
        />
      </dl>

      <Section
        note={
          stock.runsOut === null
            ? `Lasts past ${formatDate(OUTLOOK)}`
            : stock.runsOut === 0
              ? "The shelf is spoken for today"
              : `Runs out ${formatDay(stock.runsOut)}`
        }
        title="Next five weeks"
      >
        <Outlook product={product} state={state} />
      </Section>

      {promised.length > 0 && (
        <Section title="Promised to">
          <ul className="border-t-[0.5px] border-[var(--rule)]">
            {promised.map(({ entry, line }) => (
              <li className="border-b-[0.5px] border-[var(--rule)]" key={entry.order.id}>
                <a
                  className="flex min-h-13 items-center gap-4 rounded-[6px] py-2 outline-none focus-visible:[outline:var(--hui-focus-ring)]"
                  href={`#orders/${entry.order.id}`}
                >
                  <span className="min-w-0 flex-1 truncate text-sm leading-5 font-medium tracking-[-0.006em]">
                    {entry.order.customer}
                  </span>
                  <span
                    className={cn(
                      "text-[13px] leading-5 tabular-nums",
                      line.short > 0 ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]",
                    )}
                  >
                    {line.short > 0 ? `${line.got || "None"} of ${line.quantity} here` : `${line.quantity} here`}
                  </span>
                  <span className={cn("w-28 text-end max-sm:hidden", SECONDARY)}>
                    ships {formatDay(entry.order.shipBy)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {history.length > 0 && (
        <Section title="History">
          <ul className="border-t-[0.5px] border-[var(--rule)]">
            {history.map((movement) => (
              <li
                className="flex min-h-11 items-center gap-4 border-b-[0.5px] border-[var(--rule)] py-2 text-sm leading-5"
                key={movement.id}
              >
                <span className="min-w-0 flex-1 truncate">{movement.text}</span>
                <span className={cn("first-letter:uppercase", SECONDARY)}>{formatDay(movement.day)}</span>
                <span className="w-12 text-end tabular-nums">
                  {movement.change > 0 ? "+" : "−"}
                  {Math.abs(movement.change)}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <CountDialog
        key={`count-${dialog}-${stock.onShelf}`}
        onOpenChange={(open) => setDialog(open ? "count" : null)}
        open={dialog === "count"}
        product={product}
        state={state}
      />
      <OrderDialog
        key={`order-${dialog}-${stock.incoming}`}
        onOpenChange={(open) => setDialog(open ? "order" : null)}
        open={dialog === "order"}
        product={product}
        state={state}
      />
    </Detail>
  );
}

function Figure({ label, value, caution = false }: { label: string; value: number; caution?: boolean }) {
  return (
    <div className="flex flex-col-reverse justify-end gap-0.5">
      <dt className={SECONDARY}>{label}</dt>
      <dd
        className={cn(
          "text-[28px] leading-9 font-medium tracking-[-0.022em] tabular-nums",
          caution && "text-[var(--caution)]",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

const CONFIG = {
  stock: { label: "On the shelf", colors: { light: ["#3f3f3d"], dark: ["#d6d6d2"] } },
};

function Outlook({ state, product }: { state: ShopState; product: Product }) {
  const days = outlook(state.shop, product.id);
  const data = days.map(({ day, stock }) => ({ key: formatDate(day), stock: Math.round(stock) }));
  const arrivals = days.filter(({ arrived }) => arrived > 0);
  return (
    <AreaChart
      ariaLabel={`Pieces on the shelf from ${formatDate(0)} to ${formatDate(OUTLOOK)}, at ${product.perWeek} sold a week. ${arrivals
        .map(({ day, arrived }) => `${arrived} arrive ${formatDay(day)}.`)
        .join(" ")}`}
      className="h-[200px] w-full"
      config={CONFIG}
      curveType="step"
      data={data}
      xDataKey="key"
    >
      <AreaChart.XAxis hideDots />
      <AreaChart.YAxis hideDots />
      <AreaChart.Tooltip />
      {arrivals.map(({ day, arrived }) => (
        <AreaChart.ReferenceDot
          color="stock"
          key={day}
          label={`+${arrived}`}
          labelPosition="right"
          size={7}
          x={formatDate(day)}
          y={Math.round(days[day].stock)}
        />
      ))}
      <AreaChart.Area dataKey="stock" strokeVariant="solid" strokeWidth={2} variant="gradient">
        <AreaChart.ActiveDot variant="default" />
      </AreaChart.Area>
    </AreaChart>
  );
}

interface DialogProps {
  state: ShopState;
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Setting the count to what is really there, with what that does to orders. */
function CountDialog({ state, product, open, onOpenChange }: DialogProps) {
  const now = state.shop.onShelf[product.id];
  const [count, setCount] = useState<number | null>(now);
  const [reason, setReason] = useState<Reason>("Counted");
  const next = count === null ? null : adjust(state.shop, product.id, count, reason);
  const effects = next && count !== now ? effectsOf(state.shop, next) : [];

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogPopup className={cn(TOKENS, "w-[440px]")}>
        <DialogHeader>
          <DialogTitle>How many {product.many.toLowerCase()} are on shelf {product.bin}?</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-5 py-5">
          <div className="flex gap-2">
            <Count label="Pieces on the shelf" max={999} onChange={setCount} value={count} />
            <Select
              items={REASONS.map((item) => ({ value: item, label: item }))}
              onValueChange={(value) => {
                if (value) setReason(value as Reason);
              }}
              value={reason}
            >
              <SelectTrigger aria-label="Reason" className="min-w-0 flex-1">
                <SelectValue>{reason}</SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {REASONS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
          <div aria-live="polite" className="flex min-h-[22px] flex-col gap-2 text-sm leading-[22px]">
            {count === null ? (
              <p className={SECONDARY}>Enter a number.</p>
            ) : count === now ? (
              <p className="text-[var(--hui-color-foreground-base-secondary)]">No change from {now}.</p>
            ) : (
              <p>
                {count > now ? `${count - now} more` : `${now - count} fewer`} than before.
              </p>
            )}
            {effects.map((effect) => (
              <p
                className={effect.after.short > effect.before.short ? "text-[var(--caution)]" : undefined}
                key={effect.id}
              >
                {effectText(effect)}
              </p>
            ))}
          </div>
        </DialogBody>
        <DialogFooter className={ACTIONS}>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button
            disabled={next === null || count === now}
            onClick={() => {
              if (!next) return;
              onOpenChange(false);
              state.act(`${product.name} count set to ${count}`, next, ["stock", product.id]);
            }}
          >
            Save count
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}

function OrderDialog({ state, product, open, onOpenChange }: DialogProps) {
  const suggested = suggestedOrder(state.shop, product.id);
  const [quantity, setQuantity] = useState<number | null>(suggested);
  const supplier = SUPPLIERS[product.supplier];
  const whole = quantity !== null && quantity > 0 && quantity % product.crate === 0;
  const next = whole ? reorder(state.shop, product.id, quantity, supplier.leadDays) : null;
  const stock = stockOf(state.shop, product.id);
  const weeks =
    quantity === null
      ? 0
      : Math.max(0, Math.round((stock.onShelf + stock.incoming - stock.promised + quantity) / product.perWeek));
  const effects = next ? effectsOf(state.shop, next) : [];

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogPopup className={cn(TOKENS, "w-[440px]")}>
        <DialogHeader>
          <DialogTitle>Order {product.many.toLowerCase()} from {supplier.name}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-5 py-5">
          <div className="flex items-center gap-4">
            <Count
              label="Pieces to order"
              max={240}
              min={product.crate}
              onChange={setQuantity}
              step={product.crate}
              value={quantity}
            />
            <p className={SECONDARY}>{plural(product.crate, "piece")} to a crate</p>
          </div>
          <div aria-live="polite" className="flex flex-col gap-2 text-sm leading-[22px]">
            {!whole ? (
              <p className="text-[var(--caution)]">Order whole crates of {product.crate}.</p>
            ) : (
              <p>
                Arrives {formatDay(supplier.leadDays)} and lasts about {plural(weeks, "week")} at the usual{" "}
                {product.perWeek} a week.
              </p>
            )}
            {effects.map((effect) => (
              <p key={effect.id}>{effectText(effect)}</p>
            ))}
          </div>
        </DialogBody>
        <DialogFooter className={ACTIONS}>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button
            disabled={!next}
            onClick={() => {
              if (!next || quantity === null) return;
              onOpenChange(false);
              state.act(`Ordered ${pieces(product.id, quantity)}`, next, ["stock", product.id]);
            }}
          >
            Order {quantity ?? 0}
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
