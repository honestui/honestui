import {
  PRODUCT,
  PRODUCTS,
  type Delivery,
  type Line,
  type Movement,
  type Order,
} from "./data";

export interface Shop {
  orders: Order[];
  onShelf: Record<string, number>;
  deliveries: Delivery[];
  movements: Movement[];
}

export interface Filled extends Line {
  /** Set aside for this order from what is on the shelf. */
  got: number;
  short: number;
  /** The day the missing pieces arrive. Null when nothing planned covers them. */
  arrives: number | null;
}

export interface Fulfilment {
  order: Order;
  lines: Filled[];
  short: number;
  /** The day everything is here. Null when nothing planned covers it. */
  readyOn: number | null;
  /** Days past the ship-by date. Infinite when nothing planned covers it. */
  late: number;
}

const bySooner = (a: Order, b: Order) =>
  Number(b.first ?? false) - Number(a.first ?? false) ||
  a.shipBy - b.shipBy ||
  a.id.localeCompare(b.id, "en", { numeric: true });

export const expected = (shop: Shop) =>
  shop.deliveries.filter((delivery) => !delivery.received).sort((a, b) => a.due - b.due);

/** Hands out the stock: the order due soonest takes first, then waits for what is arriving. */
export function fulfil(shop: Shop): Map<string, Fulfilment> {
  const left = { ...shop.onShelf };
  const arriving = expected(shop).flatMap((delivery) =>
    delivery.lines.map((line) => ({ ...line, left: line.quantity, day: delivery.due })),
  );
  const result = new Map<string, Fulfilment>();

  for (const order of shop.orders.filter((item) => item.status === "open").sort(bySooner)) {
    const lines = order.lines.map((line): Filled => {
      const got = Math.min(left[line.product] ?? 0, line.quantity);
      left[line.product] = (left[line.product] ?? 0) - got;
      const short = line.quantity - got;
      let owed = short;
      let arrives: number | null = null;
      for (const crate of arriving) {
        if (owed === 0) break;
        if (crate.product !== line.product || crate.left === 0) continue;
        const taken = Math.min(crate.left, owed);
        crate.left -= taken;
        owed -= taken;
        arrives = crate.day;
      }
      return { ...line, got, short, arrives: short > 0 && owed > 0 ? null : arrives };
    });
    const waiting = lines.filter((line) => line.short > 0);
    const readyOn = waiting.some((line) => line.arrives === null)
      ? null
      : Math.max(0, ...waiting.map((line) => line.arrives ?? 0));
    result.set(order.id, {
      order,
      lines,
      short: waiting.reduce((total, line) => total + line.short, 0),
      readyOn,
      late: readyOn === null ? Infinity : Math.max(0, readyOn - order.shipBy),
    });
  }
  return result;
}

export interface Stock {
  onShelf: number;
  promised: number;
  /** On the shelf and not promised to anyone. */
  free: number;
  /** Promised, but not on the shelf. */
  short: number;
  incoming: number;
  nextArrival: number | null;
  /** The day the shelf empties at the usual rate. Null when it lasts past the outlook. */
  runsOut: number | null;
}

export const OUTLOOK = 35;

/** New orders take a few days to leave, so usual sales start after that. */
const USUAL_FROM = 3;

/**
 * What the shelf holds each day: orders leave on their ship-by date, deliveries
 * arrive on theirs, and new orders come in at the usual rate.
 */
export function outlook(shop: Shop, id: string) {
  const open = shop.orders.filter((order) => order.status === "open");
  const lines = open.flatMap((order) =>
    order.lines.filter((line) => line.product === id).map((line) => ({ day: order.shipBy, quantity: line.quantity })),
  );
  const arrivals = expected(shop).flatMap((delivery) =>
    delivery.lines.filter((line) => line.product === id).map((line) => ({ day: delivery.due, quantity: line.quantity })),
  );
  let held = shop.onShelf[id] ?? 0;
  const days: { day: number; stock: number; arrived: number }[] = [];
  for (let day = 0; day <= OUTLOOK; day += 1) {
    const arrived = arrivals.filter((arrival) => arrival.day === day).reduce((sum, { quantity }) => sum + quantity, 0);
    const leaving = lines.filter((line) => line.day === day).reduce((sum, { quantity }) => sum + quantity, 0);
    held += arrived - leaving;
    if (day >= USUAL_FROM && held > 0) held = Math.max(0, held - PRODUCT[id].perWeek / 7);
    days.push({ day, stock: Math.max(0, held), arrived });
  }
  return days;
}

export function stockOf(shop: Shop, id: string): Stock {
  const promised = shop.orders
    .filter((order) => order.status === "open")
    .flatMap((order) => order.lines)
    .filter((line) => line.product === id)
    .reduce((total, line) => total + line.quantity, 0);
  const arriving = expected(shop).filter((delivery) => delivery.lines.some((line) => line.product === id));
  const incoming = arriving
    .flatMap((delivery) => delivery.lines)
    .filter((line) => line.product === id)
    .reduce((total, line) => total + line.quantity, 0);
  const onShelf = shop.onShelf[id] ?? 0;
  const empty = outlook(shop, id).find(({ stock }) => stock < 0.5);
  return {
    onShelf,
    promised,
    free: Math.max(0, onShelf - promised),
    short: Math.max(0, promised - onShelf),
    incoming,
    nextArrival: arriving[0]?.due ?? null,
    runsOut: empty ? empty.day : null,
  };
}

export type StockState = "short" | "low" | "fine";

export const stateOf = (id: string, stock: Stock): StockState =>
  stock.short > 0 ? "short" : stock.free + stock.incoming <= PRODUCT[id].reorderAt ? "low" : "fine";

/** Enough crates to cover what is owed and eight usual weeks. */
export function suggestedOrder(shop: Shop, id: string) {
  const { onShelf, promised, incoming } = stockOf(shop, id);
  const { perWeek, crate } = PRODUCT[id];
  const need = perWeek * 8 + promised - onShelf - incoming;
  return Math.max(1, Math.ceil(need / crate)) * crate;
}

export const quantityOf = (lines: Line[]) => lines.reduce((total, line) => total + line.quantity, 0);
export const subtotalOf = (lines: Line[]) =>
  lines.reduce((total, line) => total + line.quantity * PRODUCT[line.product].price, 0);

export interface Effect {
  id: string;
  customer: string;
  before: Fulfilment;
  after: Fulfilment;
}

/** Other orders that would be ready on a different day. */
export function effectsOf(before: Shop, after: Shop, except?: string): Effect[] {
  const was = fulfil(before);
  const will = fulfil(after);
  return [...was.values()].flatMap((entry) => {
    const next = will.get(entry.order.id);
    if (!next || entry.order.id === except) return [];
    if (next.short === entry.short && next.readyOn === entry.readyOn) return [];
    return [{ id: entry.order.id, customer: entry.order.customer, before: entry, after: next }];
  });
}

/* ---------------------------------------------------------------- Changes */

let nextMovement = 0;

const moved = (product: string, text: string, change: number): Movement => ({
  id: `new-${nextMovement++}`,
  product,
  day: 0,
  text,
  change,
});

const withOrder = (shop: Shop, id: string, change: (order: Order) => Order): Shop => ({
  ...shop,
  orders: shop.orders.map((order) => (order.id === id ? change(order) : order)),
});

export function pack(shop: Shop, ids: string[]): Shop {
  const onShelf = { ...shop.onShelf };
  const movements: Movement[] = [];
  for (const order of shop.orders) {
    if (!ids.includes(order.id)) continue;
    for (const line of order.lines) {
      onShelf[line.product] -= line.quantity;
      movements.push(moved(line.product, `Packed for ${order.customer}`, -line.quantity));
    }
  }
  return {
    ...shop,
    onShelf,
    movements: [...movements, ...shop.movements],
    orders: shop.orders.map((order) =>
      ids.includes(order.id) ? { ...order, status: "packed", first: undefined } : order,
    ),
  };
}

export const ship = (shop: Shop, id: string): Shop =>
  withOrder(shop, id, (order) => ({
    ...order,
    status: "shipped",
    shippedOn: 0,
    tracking: order.service === "collect" ? undefined : `SM 4410 ${id.replace(/\D/g, "").padEnd(4, "0")}`,
  }));

/** Keeps what is here in the order and moves the rest to one that follows. */
export function split(shop: Shop, id: string): Shop {
  const entry = fulfil(shop).get(id);
  if (!entry) return shop;
  const here = entry.lines.filter((line) => line.got > 0);
  const later = entry.lines.filter((line) => line.short > 0);
  const follow: Order = {
    ...entry.order,
    id: `${id}-B`,
    from: id,
    first: undefined,
    shipping: 0,
    shipBy: Math.max(entry.order.shipBy, entry.readyOn ?? entry.order.shipBy),
    lines: later.map((line) => ({ product: line.product, quantity: line.short })),
  };
  const changed = withOrder(shop, id, (order) => ({
    ...order,
    lines: here.map((line) => ({ product: line.product, quantity: line.got })),
  }));
  return { ...changed, orders: [...changed.orders, follow] };
}

export const setFirst = (shop: Shop, id: string, first: boolean): Shop =>
  withOrder(shop, id, (order) => ({ ...order, first: first || undefined }));

export const setService = (shop: Shop, id: string, service: Order["service"]): Shop =>
  withOrder(shop, id, (order) => ({ ...order, service }));

export function receive(shop: Shop, id: string, counts: Record<string, number>): Shop {
  const delivery = shop.deliveries.find((item) => item.id === id);
  if (!delivery) return shop;
  const onShelf = { ...shop.onShelf };
  for (const line of delivery.lines) onShelf[line.product] += counts[line.product] ?? 0;
  return {
    ...shop,
    onShelf,
    deliveries: shop.deliveries.map((item) =>
      item.id === id ? { ...item, received: counts, receivedOn: 0 } : item,
    ),
    movements: [
      ...delivery.lines
        .filter((line) => counts[line.product] > 0)
        .map((line) => moved(line.product, "Arrived today", counts[line.product])),
      ...shop.movements,
    ],
  };
}

export const REASONS = ["Counted", "Damaged", "Returned"] as const;
export type Reason = (typeof REASONS)[number];

export const adjust = (shop: Shop, product: string, count: number, reason: Reason): Shop => ({
  ...shop,
  onShelf: { ...shop.onShelf, [product]: count },
  movements: [moved(product, reason, count - shop.onShelf[product]), ...shop.movements],
});

export function reorder(shop: Shop, product: string, quantity: number, due: number): Shop {
  const { supplier } = PRODUCT[product];
  const id = String(Math.max(...shop.deliveries.map((delivery) => Number(delivery.id))) + 1);
  return {
    ...shop,
    deliveries: [...shop.deliveries, { id, supplier, ordered: 0, due, lines: [{ product, quantity }] }],
  };
}

/** The pieces for several orders, in the order the shelves are walked. */
export function pickList(shop: Shop, ids: string[]) {
  const orders = shop.orders.filter((order) => ids.includes(order.id));
  return PRODUCTS.map((product) => ({
    product,
    quantity: quantityOf(orders.flatMap((order) => order.lines).filter((line) => line.product === product.id)),
    orders: orders.filter((order) => order.lines.some((line) => line.product === product.id)),
  }))
    .filter((item) => item.quantity > 0)
    .sort((a, b) => a.product.bin.localeCompare(b.product.bin));
}
