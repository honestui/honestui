"use client";

import { Check, Copy, TriangleAlert } from "honestui/icons";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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

import { PRODUCT, SERVICES, formatDate, formatDay, list, money, pieces, plural, type Order, type Service } from "./data";
import {
  effectsOf,
  fulfil,
  pack,
  quantityOf,
  setFirst,
  setService,
  ship,
  split,
  subtotalOf,
  type Effect,
  type Filled,
  type Fulfilment,
} from "./model";
import { PickDialog } from "./pick";
import { ACTIONS, Detail, DetailHeading, LINK, ListGroup, ListHeading, ListRow, Pots, SECONDARY, Section, Shelf, TOKENS } from "./ui";
import type { ShopState } from "./use-shop";

export function orderGroups({ shop, fulfilment }: ShopState) {
  const entries = [...fulfilment.values()];
  return {
    ready: entries.filter((entry) => entry.short === 0).map((entry) => entry.order),
    waiting: entries.filter((entry) => entry.short > 0).map((entry) => entry.order),
    packed: shop.orders.filter((order) => order.status === "packed"),
    shipped: shop.orders
      .filter((order) => order.status === "shipped")
      .sort((a, b) => (b.shippedOn ?? 0) - (a.shippedOn ?? 0) || b.id.localeCompare(a.id)),
  };
}

/** The first order in the list, which is open when nothing else is. */
export function firstOrder(state: ShopState) {
  const { ready, waiting, packed, shipped } = orderGroups(state);
  return [...waiting, ...ready, ...packed, ...shipped][0]?.id;
}

const shortText = (lines: Filled[]) =>
  list(lines.filter((line) => line.short > 0).map((line) => pieces(line.product, line.short)));

export function OrderList({ state, current }: { state: ShopState; current?: string }) {
  const { ready, waiting, packed, shipped } = orderGroups(state);
  const [picking, setPicking] = useState(false);
  const due = [...ready, ...waiting, ...packed].filter((order) => order.shipBy <= 0).length;

  const row = (order: Order, note: string, caution = false) => (
    <ListRow current={order.id === current} href={`#orders/${order.id}`} key={order.id}>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">{order.customer}</span>
        <span className={cn("truncate tabular-nums", SECONDARY)}>
          {order.id}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          <span className={caution ? "text-[var(--caution)]" : undefined}>{note}</span>
        </span>
      </span>
      <Pots products={order.lines.map((line) => line.product)} />
    </ListRow>
  );

  return (
    <>
      <ListHeading title="Orders">
        {due > 0 ? `${plural(due, "order")} to ship today` : "Nothing else ships today"}
      </ListHeading>
      <ListGroup count={waiting.length} title="Waiting on stock">
        {waiting.map((order) => {
          const entry = state.fulfilment.get(order.id)!;
          const missing = entry.lines.filter((line) => line.short > 0);
          return row(order, `${missing.length > 1 ? plural(entry.short, "piece") : shortText(missing)} short`, true);
        })}
      </ListGroup>
      <ListGroup
        action={
          ready.length > 1 && (
            <Button onClick={() => setPicking(true)} size="sm" variant="link">
              Pick all {ready.length}
            </Button>
          )
        }
        count={ready.length}
        title="Ready to pack"
      >
        {ready.map((order) => row(order, `ships ${formatDay(order.shipBy)}`))}
      </ListGroup>
      <ListGroup count={packed.length} title="Packed">
        {packed.map((order) => row(order, `ships ${formatDay(order.shipBy)}`))}
      </ListGroup>
      <ListGroup count={shipped.length} title="Shipped">
        {shipped.map((order) => row(order, `shipped ${formatDay(order.shippedOn ?? 0)}`))}
      </ListGroup>
      <PickDialog onOpenChange={setPicking} open={picking} orders={ready} state={state} />
    </>
  );
}

/* ----------------------------------------------------------------- Detail */

export function OrderDetail({ state, order }: { state: ShopState; order: Order }) {
  const entry = state.fulfilment.get(order.id);
  const [boxed, setBoxed] = useState<string[]>([]);

  const lines: Filled[] =
    entry?.lines ?? order.lines.map((line) => ({ ...line, got: line.quantity, short: 0, arrives: null }));
  const ready = order.status === "open" && entry?.short === 0;
  const subtotal = subtotalOf(order.lines);
  const remaining = lines.filter((line) => !boxed.includes(line.product));

  const over = (
    <>
      Order {order.id}
      {order.from && (
        <>
          , follows{" "}
          <a className={LINK} href={`#orders/${order.from}`}>
            {order.from}
          </a>
        </>
      )}
    </>
  );

  const footer =
    order.status === "open" && ready ? (
      <>
        <p className={SECONDARY}>
          {remaining.length === 0 ? "Everything is in the box." : "Tick each line as it goes in the box."}
        </p>
        <Button
          disabled={remaining.length > 0}
          onClick={() => state.act(`Packed ${order.customer}’s order`, pack(state.shop, [order.id]), ["orders", order.id])}
        >
          Mark packed
        </Button>
      </>
    ) : order.status === "packed" ? (
      <>
        <ServiceChoice order={order} state={state} />
        <Button onClick={() => state.act(`Shipped ${order.customer}’s order`, ship(state.shop, order.id), ["orders", order.id])}>
          {order.service === "collect" ? "Mark collected" : "Ship order"}
        </Button>
      </>
    ) : undefined;

  return (
    <Detail back="#orders" backLabel="Orders" footer={footer}>
      <DetailHeading over={over} title={order.customer}>
        {plural(quantityOf(order.lines), "piece")}, {money(subtotal + order.shipping)}
      </DetailHeading>

      <Shelf lines={lines} packed={ready ? boxed : undefined} />

      <Track entry={entry} order={order} />

      {entry && entry.short > 0 && <Shortage entry={entry} state={state} />}
      {order.first && (
        <p className={cn("pt-4", SECONDARY)}>
          This order takes stock before the others.{" "}
          <button
            className={cn("min-h-6 cursor-pointer", LINK)}
            onClick={() => state.act(`${order.customer}’s order waits its turn`, setFirst(state.shop, order.id, false), ["orders", order.id])}
            type="button"
          >
            Put it back in turn
          </button>
        </p>
      )}

      <Section title="Pieces">
        <ul className="border-t-[0.5px] border-[var(--rule)]">
          {lines.map((line) => {
            const product = PRODUCT[line.product];
            const content = (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-5 font-medium tracking-[-0.006em]">{product.name}</span>
                  <span className={cn("block", SECONDARY)}>
                    {product.glazeName}
                    {order.status === "open" && `, shelf ${product.bin}`}
                  </span>
                </span>
                {line.short > 0 && (
                  <span className="text-[13px] leading-5 text-[var(--caution)] tabular-nums">
                    {line.got === 0 ? "None" : line.got} of {line.quantity} here
                  </span>
                )}
                <span className="w-18 text-end text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] tabular-nums max-sm:w-auto">
                  {line.quantity} × {money(product.price)}
                </span>
                <span className="w-16 text-end text-sm leading-5 tabular-nums">
                  {money(line.quantity * product.price)}
                </span>
              </>
            );
            return (
              <li className="border-b-[0.5px] border-[var(--rule)]" key={line.product}>
                {ready ? (
                  <label className="flex min-h-15 cursor-pointer items-center gap-4 py-2.5">
                    <Checkbox
                      checked={boxed.includes(line.product)}
                      onCheckedChange={(checked) =>
                        setBoxed((current) =>
                          checked
                            ? [...current, line.product]
                            : current.filter((candidate) => candidate !== line.product),
                        )
                      }
                    />
                    {content}
                  </label>
                ) : (
                  <a
                    className="flex min-h-15 items-center gap-4 rounded-[6px] py-2.5 outline-none focus-visible:[outline:var(--hui-focus-ring)]"
                    href={`#stock/${line.product}`}
                  >
                    {content}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <dl className="ms-auto flex w-56 flex-col gap-1.5 pt-4 text-sm leading-5 tabular-nums">
          <Sum label="Pieces" value={money(subtotal)} />
          <Sum label="Shipping" value={order.shipping === 0 ? "Free" : money(order.shipping)} />
          <Sum label="Total" strong value={money(subtotal + order.shipping)} />
        </dl>
      </Section>

      <Section title="Delivery">
        <div className="grid gap-x-8 gap-y-5 border-t-[0.5px] border-[var(--rule)] pt-4 text-sm leading-[22px] sm:grid-cols-2">
          <address className="not-italic">
            {order.customer}
            {order.address.map((part) => (
              <span className="block" key={part}>
                {part}
              </span>
            ))}
          </address>
          <div className="flex flex-col gap-3">
            <p>
              {SERVICES[order.service].name}
              <span className="block text-[var(--hui-color-foreground-base-secondary)]">
                {SERVICES[order.service].detail}
              </span>
            </p>
            {order.tracking && <Tracking value={order.tracking} />}
            {order.note && <p className="text-pretty">“{order.note}”</p>}
          </div>
        </div>
      </Section>
    </Detail>
  );
}

function Sum({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-4", strong && "pt-1 font-medium")}>
      <dt className={strong ? undefined : "text-[var(--hui-color-foreground-base-secondary)]"}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Tracking({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <p className="flex items-center gap-1.5 tabular-nums">
      {value}
      <Button
        aria-label={copied ? "Copied" : "Copy tracking number"}
        className="text-[var(--hui-color-foreground-base-secondary)]"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
        size="icon-sm"
        variant="link"
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </Button>
    </p>
  );
}

function ServiceChoice({ state, order }: { state: ShopState; order: Order }) {
  const items = (Object.keys(SERVICES) as Service[]).map((service) => ({
    value: service,
    label: SERVICES[service].name,
  }));
  return (
    <Select
      items={items}
      onValueChange={(next) => {
        if (next) state.set(setService(state.shop, order.id, next as Service));
      }}
      value={order.service}
    >
      <SelectTrigger aria-label="Shipping service" className="w-40">
        <SelectValue>{SERVICES[order.service].name}</SelectValue>
      </SelectTrigger>
      <SelectPopup>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            <span className="flex flex-col py-0.5">
              <span>{item.label}</span>
              <span className="text-xs leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                {SERVICES[item.value].detail}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

/** Where the order has got to, and the day it has to leave. */
function Track({ order, entry }: { order: Order; entry?: Fulfilment }) {
  const reached = order.status === "shipped" ? 3 : order.status === "packed" ? 2 : 1;
  const late = entry && entry.late > 0;
  const stops = [
    { name: "Placed", note: formatDate(order.placed) },
    {
      name: reached >= 2 ? "Packed" : entry && entry.short > 0 ? "Waiting" : "To pack",
      note:
        reached >= 2
          ? ""
          : entry && entry.short > 0
            ? entry.readyOn === null
              ? "nothing planned"
              : `until ${formatDay(entry.readyOn)}`
            : "all here",
    },
    {
      name: reached >= 3 ? "Shipped" : "Ships by",
      note: formatDay(reached >= 3 ? (order.shippedOn ?? 0) : order.shipBy),
    },
  ];

  return (
    <ol className="grid grid-cols-3 gap-2 pt-5">
      {stops.map((stop, index) => {
        const done = index < reached;
        return (
          <li className="flex flex-col gap-2.5" key={index}>
            <span
              aria-hidden="true"
              className={cn(
                "h-[3px] rounded-full motion-safe:transition-colors motion-safe:duration-300",
                done
                  ? "bg-[var(--ink)]"
                  : index === reached && entry && entry.short > 0
                    ? "bg-[var(--warn)]"
                    : "bg-[var(--faint)]",
              )}
            />
            <span className="text-[13px] leading-5">
              <span className={cn("font-medium", !done && index !== reached && "font-normal")}>{stop.name}</span>{" "}
              <span
                className={cn(
                  "max-sm:block",
                  index === 2 && late ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]",
                )}
              >
                {stop.note}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const days = (count: number) => plural(count, "day");

/** What is missing, and what can be done about it. */
function Shortage({ state, entry }: { state: ShopState; entry: Fulfilment }) {
  const { order } = entry;
  const [asking, setAsking] = useState(false);
  const here = entry.lines.some((line) => line.got > 0);

  const moved = setFirst(state.shop, order.id, true);
  const ahead = order.first ? undefined : fulfil(moved).get(order.id);
  const helps = ahead && ahead.short < entry.short;
  const effects = helps ? effectsOf(state.shop, moved, order.id) : [];

  return (
    <div className="mt-6 rounded-[14px] bg-[var(--wash)] px-4 py-4 sm:px-5">
      <p className="text-sm leading-[22px] text-pretty">
        <span className="font-medium">{shortText(entry.lines)} short.</span>{" "}
        {entry.readyOn === null
          ? "No delivery is planned for this."
          : `The rest arrives ${formatDay(entry.readyOn)}, ${
              entry.late > 0
                ? `${days(entry.late)} after this should ship.`
                : entry.readyOn === order.shipBy
                  ? "the day this ships."
                  : `${days(order.shipBy - entry.readyOn)} before this ships.`
            }`}
      </p>
      {(here || helps || entry.readyOn === null) && (
        <div className="flex flex-wrap gap-2 pt-3">
          {here && (
            <Button
              onClick={() => state.act(`Split ${order.customer}’s order in two`, split(state.shop, order.id), ["orders", order.id])}
              size="sm"
              variant="outline"
            >
              Send what’s here
            </Button>
          )}
          {helps && (
            <Button onClick={() => setAsking(true)} size="sm" variant="outline">
              Fill this first
            </Button>
          )}
          {entry.readyOn === null && (
            <Button
              render={<a href={`#stock/${entry.lines.find((line) => line.arrives === null && line.short > 0)?.product}`} />}
              size="sm"
              variant="outline"
            >
              See stock
            </Button>
          )}
        </div>
      )}

      <Dialog onOpenChange={setAsking} open={asking}>
        <DialogPopup className={cn(TOKENS, "w-[460px]")}>
          <DialogHeader>
            <DialogTitle>Fill {order.customer}’s order first?</DialogTitle>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4 py-5 text-sm leading-[22px]">
            <p>
              {ahead?.short === 0
                ? `${order.customer}’s order would be ready to pack now.`
                : `${order.customer}’s order would be ${ahead && plural(ahead.short, "piece")} short instead of ${entry.short}.`}
            </p>
            <ul className="flex flex-col gap-2.5">
              {effects.map((effect) => (
                <li className="flex gap-2.5 text-pretty" key={effect.id}>
                  <TriangleAlert
                    aria-hidden="true"
                    className="mt-[3px] size-4 shrink-0 text-[var(--caution)]"
                    strokeWidth={1.75}
                  />
                  <span>{effectText(effect)}</span>
                </li>
              ))}
            </ul>
          </DialogBody>
          <DialogFooter className={ACTIONS}>
            <DialogClose render={<Button variant="ghost" />}>Leave as it is</DialogClose>
            <Button
              onClick={() => {
                setAsking(false);
                state.act(`${order.customer}’s order fills first`, moved, ["orders", order.id]);
              }}
            >
              Fill first
            </Button>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </div>
  );
}

/** "Theo Abara waits until Fri, Dec 4, 3 days late." */
export function effectText({ customer, before, after }: Effect) {
  if (after.short === 0) return `${customer}’s order is ready to pack.`;
  const when = after.readyOn === null ? "with no delivery planned" : `until ${formatDay(after.readyOn)}`;
  const late =
    after.late === Infinity
      ? ""
      : after.late > 0
        ? `, ${days(after.late)} late`
        : ", still in time";
  if (before.short === 0 || after.readyOn !== before.readyOn) return `${customer}’s order waits ${when}${late}.`;
  return `${customer}’s order is ${plural(after.short, "piece")} short instead of ${before.short}.`;
}
