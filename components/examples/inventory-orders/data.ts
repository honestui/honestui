import type { Form, Glaze } from "./vessel";

/** Days are counted from today, so the example reads the same whenever it is opened. */
const TODAY = Date.UTC(2026, 10, 30);

const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });
const date = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", timeZone: "UTC" });
const at = (day: number) => new Date(TODAY + day * 86_400_000);

export const formatDate = (day: number) => date.format(at(day));
export function formatDay(day: number) {
  if (day === 0) return "today";
  if (day === 1) return "tomorrow";
  if (day === -1) return "yesterday";
  return day > 0 && day < 7 ? `${weekday.format(at(day))}, ${date.format(at(day))}` : date.format(at(day));
}

export const money = (amount: number) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;
}

export function list(names: string[]) {
  return new Intl.ListFormat("en", { type: "conjunction" }).format(names);
}

export type SupplierId = "penhale" | "weir" | "tolland";

export const SUPPLIERS: Record<SupplierId, { name: string; leadDays: number }> = {
  penhale: { name: "Penhale Pottery", leadDays: 11 },
  weir: { name: "Weir Street Studio", leadDays: 14 },
  tolland: { name: "Tolland Kilns", leadDays: 18 },
};

export interface Product {
  id: string;
  name: string;
  many: string;
  glaze: Glaze;
  glazeName: string;
  form: Form;
  sku: string;
  bin: string;
  price: number;
  supplier: SupplierId;
  /** Pieces sold in a usual week. */
  perWeek: number;
  /** Pieces in one crate from the supplier. */
  crate: number;
  /** Order more when this many are left. */
  reorderAt: number;
}

const GLAZE_NAMES: Record<Glaze, string> = {
  chalk: "Chalk",
  celadon: "Celadon",
  indigo: "Indigo",
  iron: "Iron red",
  ochre: "Ochre",
  charcoal: "Charcoal",
};

const product = (
  form: Form,
  name: string,
  glaze: Glaze,
  bin: string,
  price: number,
  supplier: SupplierId,
  perWeek: number,
  crate: number,
  reorderAt: number,
  many = `${name}s`,
): Product => ({
  id: form,
  name,
  many,
  glaze,
  glazeName: GLAZE_NAMES[glaze],
  form,
  sku: `${form.slice(0, 3)}-${glaze.slice(0, 3)}`.toUpperCase(),
  bin,
  price,
  supplier,
  perWeek,
  crate,
  reorderAt,
});

export const PRODUCTS: Product[] = [
  product("tumbler", "Tumbler", "celadon", "A1", 28, "penhale", 9, 12, 12),
  product("espresso", "Espresso cup", "iron", "A2", 22, "penhale", 5, 12, 12),
  product("mug", "Mug", "chalk", "A3", 34, "penhale", 8, 12, 16),
  product("bowl", "Breakfast bowl", "ochre", "B1", 36, "weir", 6, 6, 10),
  product("ramen", "Ramen bowl", "indigo", "B2", 48, "weir", 5, 6, 8),
  product("plate", "Dinner plate", "chalk", "B3", 42, "weir", 10, 12, 20),
  product("platter", "Platter", "charcoal", "B4", 96, "weir", 1, 2, 3),
  product("teapot", "Teapot", "celadon", "C1", 145, "tolland", 1.5, 2, 3),
  product("budvase", "Bud vase", "iron", "C2", 38, "tolland", 3, 6, 6),
  product("vase", "Tall vase", "indigo", "C3", 128, "tolland", 1, 2, 3),
  product("carafe", "Carafe", "charcoal", "C4", 88, "tolland", 2, 4, 5),
  product("jar", "Storage jar", "ochre", "D1", 74, "tolland", 1.5, 4, 4),
];

export const PRODUCT = Object.fromEntries(PRODUCTS.map((item) => [item.id, item])) as Record<string, Product>;

/** "4 tumblers", "1 teapot". */
export const pieces = (id: string, count: number) =>
  plural(count, PRODUCT[id].name.toLowerCase(), PRODUCT[id].many.toLowerCase());

export interface Line {
  product: string;
  quantity: number;
}

export type Service = "ground" | "express" | "collect";

export const SERVICES: Record<Service, { name: string; detail: string }> = {
  ground: { name: "Ground", detail: "3 to 5 days" },
  express: { name: "Express", detail: "Next day" },
  collect: { name: "Collected", detail: "From the shop" },
};

export interface Order {
  id: string;
  customer: string;
  address: string[];
  placed: number;
  shipBy: number;
  lines: Line[];
  service: Service;
  shipping: number;
  note?: string;
  status: "open" | "packed" | "shipped";
  /** Takes stock before orders that are due sooner. */
  first?: boolean;
  /** The order this one was split from. */
  from?: string;
  shippedOn?: number;
  tracking?: string;
}

const order = (
  id: string,
  customer: string,
  address: string[],
  placed: number,
  shipBy: number,
  lines: [string, number][],
  extra: Partial<Order> = {},
): Order => ({
  id,
  customer,
  address,
  placed,
  shipBy,
  lines: lines.map(([item, quantity]) => ({ product: item, quantity })),
  service: "ground",
  shipping: 12,
  status: "open",
  ...extra,
});

export const ORDERS: Order[] = [
  order("2037", "Ines Moreau", ["18 Alder Row", "Portland, ME 04101"], -3, 0, [["plate", 4], ["mug", 4]], {
    service: "express",
    shipping: 24,
  }),
  order("2038", "Quay Street Larder", ["2 Quay Street", "Astoria, OR 97103"], -3, 0, [["espresso", 12]], {
    note: "Leave with the bakery next door if we’re closed.",
  }),
  order("2039", "Theo Abara", ["401 Mercer Lane", "Columbus, OH 43215"], -2, 1, [["tumbler", 4], ["jar", 1]]),
  order("2040", "Wren Castellan", ["77 Orchard Hill", "Ithaca, NY 14850"], -2, 1, [["ramen", 4], ["plate", 4]]),
  order("2041", "Hana Sorli", ["9 Harbor View", "Duluth, MN 55802"], -2, 1, [["tumbler", 8], ["teapot", 1]], {
    note: "A wedding gift. Please leave the price out of the box.",
  }),
  order("2042", "Priya Nair", ["1220 Fern Street", "Asheville, NC 28801"], -1, 2, [["budvase", 2], ["bowl", 2]]),
  order("2043", "Osei Kitchen", ["64 Market Square", "Providence, RI 02903"], -1, 3, [["ramen", 6], ["bowl", 4]]),
  order("2044", "Colm Reilly", ["35 Cedar Court", "Boise, ID 83702"], -1, 3, [["vase", 1], ["carafe", 1]]),
  order("2045", "Halvorsen Studio", ["510 Mill Road", "Madison, WI 53703"], -1, 4, [["tumbler", 8], ["carafe", 2]]),
  order("2046", "Mae Lindgren", ["8 Juniper Way", "Bend, OR 97701"], -1, 4, [["teapot", 2]]),
  order("2047", "Jonah Pike", ["212 Lark Avenue", "Savannah, GA 31401"], 0, 5, [["mug", 6]]),
  order("2048", "Bluebell Café", ["14 Union Street", "Burlington, VT 05401"], 0, 7, [["mug", 12], ["plate", 12]], {
    shipping: 38,
  }),
  order("2049", "Ada Winter", ["93 Sorrel Street", "Santa Fe, NM 87501"], 0, 8, [["platter", 1], ["jar", 2], ["budvase", 1]]),
  order("2050", "Luca Ferri", ["6 Chapel Walk", "Newport, RI 02840"], 0, 9, [["espresso", 4], ["carafe", 1]]),
  order("2035", "Nora Quist", ["27 Larch Lane", "Missoula, MT 59801"], -4, 0, [["bowl", 2], ["espresso", 2]], {
    status: "packed",
  }),
  order("2036", "Elm House", ["150 Elm Street", "Hudson, NY 12534"], -4, 0, [["platter", 2], ["plate", 6]], {
    status: "packed",
    shipping: 32,
  }),
  order("2034", "Sam Okoro", ["48 Pine Terrace", "Tacoma, WA 98402"], -5, -1, [["carafe", 1], ["tumbler", 2]], {
    status: "shipped",
    shippedOn: -1,
    tracking: "SM 4410 2034",
  }),
  order("2033", "Greta Vance", ["5 Mill Pond", "Concord, MA 01742"], -5, -1, [["vase", 1]], {
    status: "shipped",
    shippedOn: -1,
    tracking: "SM 4410 2033",
  }),
  order("2032", "North Pier Coffee", ["1 North Pier", "Duluth, MN 55802"], -6, -2, [["mug", 12], ["espresso", 8]], {
    status: "shipped",
    shippedOn: -2,
    tracking: "SM 4410 2032",
  }),
];

/** Pieces on the shelf now. Packed orders have already left it. */
export const ON_SHELF: Record<string, number> = {
  tumbler: 10,
  espresso: 26,
  mug: 31,
  bowl: 5,
  ramen: 4,
  plate: 44,
  platter: 7,
  teapot: 2,
  budvase: 17,
  vase: 3,
  carafe: 9,
  jar: 12,
};

export interface Delivery {
  id: string;
  supplier: SupplierId;
  ordered: number;
  due: number;
  lines: Line[];
  /** What was counted on arrival, by product. */
  received?: Record<string, number>;
  receivedOn?: number;
}

export const DELIVERIES: Delivery[] = [
  {
    id: "316",
    supplier: "weir",
    ordered: -14,
    due: 0,
    lines: [
      { product: "ramen", quantity: 18 },
      { product: "bowl", quantity: 12 },
    ],
  },
  {
    id: "318",
    supplier: "penhale",
    ordered: -7,
    due: 4,
    lines: [
      { product: "tumbler", quantity: 36 },
      { product: "espresso", quantity: 12 },
    ],
  },
  {
    id: "321",
    supplier: "tolland",
    ordered: -9,
    due: 9,
    lines: [
      { product: "teapot", quantity: 6 },
      { product: "vase", quantity: 4 },
      { product: "carafe", quantity: 8 },
    ],
  },
  {
    id: "312",
    supplier: "penhale",
    ordered: -18,
    due: -6,
    receivedOn: -6,
    received: { mug: 24, tumbler: 11 },
    lines: [
      { product: "mug", quantity: 24 },
      { product: "tumbler", quantity: 12 },
    ],
  },
];

export interface Movement {
  id: string;
  product: string;
  day: number;
  text: string;
  change: number;
}

export const MOVEMENTS: Movement[] = [
  { id: "m1", product: "espresso", day: -1, text: "Packed for Nora Quist", change: -2 },
  { id: "m2", product: "bowl", day: -1, text: "Packed for Nora Quist", change: -2 },
  { id: "m3", product: "platter", day: -1, text: "Packed for Elm House", change: -2 },
  { id: "m4", product: "plate", day: -1, text: "Packed for Elm House", change: -6 },
  { id: "m5", product: "tumbler", day: -2, text: "Packed for Sam Okoro", change: -2 },
  { id: "m6", product: "carafe", day: -2, text: "Packed for Sam Okoro", change: -1 },
  { id: "m7", product: "vase", day: -2, text: "Packed for Greta Vance", change: -1 },
  { id: "m8", product: "mug", day: -3, text: "Packed for North Pier Coffee", change: -12 },
  { id: "m9", product: "espresso", day: -3, text: "Packed for North Pier Coffee", change: -8 },
  { id: "m10", product: "ramen", day: -4, text: "Chipped, taken off the shelf", change: -1 },
  { id: "m11", product: "tumbler", day: -6, text: "Arrived from Penhale Pottery", change: 11 },
  { id: "m12", product: "mug", day: -6, text: "Arrived from Penhale Pottery", change: 24 },
  { id: "m13", product: "teapot", day: -8, text: "Counted", change: -1 },
  { id: "m14", product: "jar", day: -9, text: "Arrived from Tolland Kilns", change: 8 },
  { id: "m15", product: "budvase", day: -9, text: "Arrived from Tolland Kilns", change: 12 },
];
