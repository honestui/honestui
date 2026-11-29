"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PRODUCT, SUPPLIERS, formatDate, formatDay, pieces, plural, type Delivery } from "./data";
import { effectsOf, expected, quantityOf, receive } from "./model";
import { effectText } from "./orders";
import { Count, Detail, DetailHeading, LINK, ListGroup, ListHeading, ListRow, Pots, SECONDARY, Section, Shelf } from "./ui";
import type { ShopState } from "./use-shop";

const arrived = (state: ShopState) =>
  state.shop.deliveries
    .filter((delivery) => delivery.received)
    .sort((a, b) => (b.receivedOn ?? 0) - (a.receivedOn ?? 0));

export const firstDelivery = (state: ShopState) => [...expected(state.shop), ...arrived(state)][0]?.id;

export function IncomingList({ state, current }: { state: ShopState; current?: string }) {
  const coming = expected(state.shop);
  const here = arrived(state);
  const total = coming.reduce((sum, delivery) => sum + quantityOf(delivery.lines), 0);

  const row = (delivery: Delivery) => (
    <ListRow current={delivery.id === current} href={`#incoming/${delivery.id}`} key={delivery.id}>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">
          {SUPPLIERS[delivery.supplier].name}
        </span>
        <span className={cn("truncate tabular-nums", SECONDARY)}>
          {delivery.id}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          {plural(quantityOf(delivery.lines), "piece")},{" "}
          {delivery.received ? `arrived ${formatDay(delivery.receivedOn ?? 0)}` : `due ${formatDay(delivery.due)}`}
        </span>
      </span>
      <Pots products={delivery.lines.map((line) => line.product)} />
    </ListRow>
  );

  return (
    <>
      <ListHeading title="Incoming">
        {coming.length > 0 ? `${plural(total, "piece")} on the way` : "Nothing on the way"}
      </ListHeading>
      <ListGroup count={coming.length} title="Expected">
        {coming.map(row)}
      </ListGroup>
      <ListGroup count={here.length} title="Arrived">
        {here.map(row)}
      </ListGroup>
    </>
  );
}

export function IncomingDetail({ state, delivery }: { state: ShopState; delivery: Delivery }) {
  const [counts, setCounts] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(delivery.lines.map((line) => [line.product, line.quantity])),
  );
  const { received } = delivery;
  const supplier = SUPPLIERS[delivery.supplier];
  const empty = Object.values(counts).some((count) => count === null);
  const total = Object.values(counts).reduce<number>((sum, count) => sum + (count ?? 0), 0);
  const whole = Object.fromEntries(Object.entries(counts).map(([id, count]) => [id, count ?? 0]));
  const next = received ? null : receive(state.shop, delivery.id, whole);
  // Only what the new pieces finish, so the line says what checking in is for.
  const effects = next ? effectsOf(state.shop, next) : [];

  const footer = received ? undefined : (
    <>
      <p className={SECONDARY}>
        {empty ? "Enter a count for every line." : "Count what came out of the crates."}
      </p>
      <Button
        disabled={empty || total === 0}
        onClick={() => next && state.act(`Checked in ${plural(total, "piece")}`, next, ["incoming", delivery.id])}
      >
        Check in {plural(total, "piece")}
      </Button>
    </>
  );

  return (
    <Detail back="#incoming" backLabel="Incoming" footer={footer}>
      <DetailHeading over={`Delivery ${delivery.id}`} title={supplier.name}>
        {received
          ? `Arrived ${formatDay(delivery.receivedOn ?? 0)}, ordered ${formatDate(delivery.ordered)}`
          : `Due ${formatDay(delivery.due)}, ordered ${formatDay(delivery.ordered)}`}
      </DetailHeading>

      <Shelf
        lines={delivery.lines.map((line) => ({ product: line.product, quantity: 1, got: 1, short: 0, arrives: null }))}
      />

      <Section title={received ? "What arrived" : "What should be in it"}>
        <ul className="border-t-[0.5px] border-[var(--rule)]">
          {delivery.lines.map((line) => {
            const product = PRODUCT[line.product];
            const count = received ? received[line.product] : counts[line.product];
            const gap = count === null ? 0 : count - line.quantity;
            return (
              <li
                className="flex min-h-17 items-center gap-4 border-b-[0.5px] border-[var(--rule)] py-2.5"
                key={line.product}
              >
                <span className="min-w-0 flex-1">
                  <a className={cn("text-sm leading-5 font-medium tracking-[-0.006em] no-underline", LINK, "no-underline hover:underline")} href={`#stock/${line.product}`}>
                    {product.name}
                  </a>
                  <span className={cn("block", SECONDARY)}>
                    {product.glazeName}, shelf {product.bin}
                  </span>
                </span>
                {gap !== 0 && (
                  <span className="text-[13px] leading-5 text-[var(--caution)] tabular-nums">
                    {gap < 0 ? `${-gap} missing` : `${gap} extra`}
                  </span>
                )}
                {received ? (
                  <span className="text-sm leading-5 tabular-nums">
                    {count} of {line.quantity}
                  </span>
                ) : (
                  <Count
                    label={`${product.many} that arrived`}
                    max={line.quantity * 2}
                    onChange={(value) => setCounts((current) => ({ ...current, [line.product]: value }))}
                    value={counts[line.product]}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </Section>

      {!received && (
        <Section title="What it does">
          <ul aria-live="polite" className="flex flex-col border-t-[0.5px] border-[var(--rule)]">
            {effects.length === 0 && (
              <li className={cn("border-b-[0.5px] border-[var(--rule)] py-3", SECONDARY)}>
                No order is waiting on this. It all goes on the shelf.
              </li>
            )}
            {effects.map((effect) => (
              <li className="border-b-[0.5px] border-[var(--rule)]" key={effect.id}>
                <a
                  className="flex min-h-11 items-center rounded-[6px] py-2 text-sm leading-5 outline-none hover:underline hover:decoration-[var(--rule-strong)] hover:underline-offset-3 focus-visible:[outline:var(--hui-focus-ring)]"
                  href={`#orders/${effect.id}`}
                >
                  {effectText(effect)}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {received && delivery.lines.some((line) => received[line.product] < line.quantity) && (
        <p className={cn("pt-4", SECONDARY)}>
          {delivery.lines
            .filter((line) => received[line.product] < line.quantity)
            .map((line) => pieces(line.product, line.quantity - received[line.product]))
            .join(" and ")}{" "}
          did not arrive.
        </p>
      )}
    </Detail>
  );
}
