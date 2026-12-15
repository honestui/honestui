import { addDays, differenceInCalendarDays, format } from "date-fns";

export const start = new Date(2026, 10, 1);
export const end = new Date(2026, 10, 30);
export const rates = { USD: 1, EUR: 0.94, GBP: 0.79 };
export const plans = ["Pro", "Team", "Starter", "Enterprise"];
export const shares = [52, 32, 12, 4];
export const movements = [
  "New business",
  "Expansion",
  "Reactivation",
  "Contraction",
  "Churn",
];
export const transactions = [
  ["Vercel", 3, 1, 30, 960],
  ["Figma", 1, 0, 30, 248],
  ["Dropbox", 0, 5, 29, 120],
  ["Notion", 1, 3, 29, -64],
  ["Figma", 1, 5, 28, 248],
  ["Dropbox", 0, 0, 27, 120],
  ["Vercel", 3, 1, 26, 480],
  ["Notion", 1, 5, 25, 184],
] as const;
export const metrics = [
  [
    "Monthly recurring revenue",
    "CircleDollarSign",
    [12, 18, 14, 20, 24, 22, 25, 20, 28, 26, 30, 34, 31, 37, 35, 40],
  ],
  [
    "Active subscriptions",
    "Users1",
    [14, 17, 15, 14, 19, 23, 26, 22, 26, 32, 28, 26, 35, 31, 34, 39],
  ],
  [
    "Revenue per account",
    "Wallet",
    [22, 17, 21, 26, 24, 23, 30, 26, 21, 19, 22, 28, 31, 27, 34, 36],
  ],
  [
    "Customer churn",
    "UserRoundMinus",
    [35, 30, 36, 32, 28, 34, 25, 26, 24, 19, 22, 18, 21, 17, 14, 12],
  ],
] as const;

// Daily samples for the two Figma series, in USD.
const current = [
  114240, 115760, 116980, 116440, 117030, 117710, 117690, 119340, 118920,
  120180, 118520, 119640, 119380, 120880, 122120, 121250, 122670, 124800,
  124120, 124280, 125340, 124550, 125780, 126820, 125130, 125920, 126820,
  127130, 128160, 128420,
];
const previous = [
  102420, 103870, 102600, 103480, 104220, 103970, 104120, 105540, 107020,
  106940, 108010, 106420, 105720, 108330, 109110, 108620, 108440, 109900,
  108620, 109720, 111520, 113610, 111240, 110340, 112980, 112470, 111580,
  113010, 115120, 114240,
];

export function buildReport(
  from: Date,
  to: Date,
  currency: string,
  compare: boolean,
) {
  const first = from.getDate() - 1,
    last = to.getDate() - 1;
  const count = differenceInCalendarDays(to, from) + 1;
  const money = (usd: number, digits = 0) =>
    (usd * rates[currency as keyof typeof rates]).toLocaleString("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  const history = [...previous, ...current];
  const days = current.slice(first, last + 1).map((value, index) => ({
    date: addDays(from, index),
    value,
    prior: history[previous.length + first + index - count],
    priorDate: addDays(from, index - count),
  }));
  const revenue = current[last],
    net = revenue - (current[first - 1] ?? previous[29]);
  // Allocate the net change without turning losses into positive churn on short ranges.
  const changes = [11400, 5960, 1240, -1540, -2880].map((v) =>
    Math.round((v * count) / 30),
  );
  const adjustment = net - changes.reduce((sum, n) => sum + n, 0);
  changes[adjustment < 0 ? 4 : 0] += adjustment;
  const subscriptions = Math.round((2400 * revenue) / 128420);
  const counts = shares.map((n) => Math.round((n * subscriptions) / 100));
  counts[0] += subscriptions - counts.reduce((sum, n) => sum + n, 0);
  const values = [
    money(revenue),
    subscriptions.toLocaleString("en-US"),
    money(revenue / subscriptions, 2),
    ((1.84 * count) / 30).toFixed(2) + "%",
  ];
  const deltas = [
    ((net / (revenue - net)) * 100).toFixed(1) + "%",
    ((8.1 * count) / 30).toFixed(1) + "%",
    ((4 * count) / 30).toFixed(1) + "%",
    ((0.32 * count) / 30).toFixed(2) + " pp",
  ];
  const rows = transactions.filter(
    (row) => row[3] >= first + 1 && row[3] <= last + 1,
  );
  const label = (date: Date) => format(date, "MMM d");
  const period = (date: Date) => {
    const until = addDays(date, count - 1);
    return (
      label(date) +
      (count > 1
        ? " – " +
          format(until, until.getMonth() === date.getMonth() ? "d" : "MMM d")
        : "")
    );
  };
  return {
    from,
    to,
    days,
    money,
    rows,
    changes,
    net,
    counts,
    values,
    deltas,
    compare,
    count,
    label,
    period,
    prior: addDays(from, -count),
    currency,
  };
}
export type Report = ReturnType<typeof buildReport>;

export function download(report: Report) {
  const { days, from, to, currency, compare } = report;
  const iso = (date: Date) => format(date, "yyyy-MM-dd");
  const rows = [
    ["Date", "MRR (" + currency + ")", "Previous period"],
    ...days.map((day) => [
      iso(day.date),
      day.value * rates[currency as keyof typeof rates],
      day.prior * rates[currency as keyof typeof rates],
    ]),
  ];
  const csv = rows
    .map((row) =>
      row
        .slice(0, compare ? 3 : 2)
        .map((cell) => (typeof cell === "number" ? cell.toFixed(2) : cell))
        .join(","),
    )
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "relay-" + iso(from) + "-to-" + iso(to) + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
