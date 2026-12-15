import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Icon } from "./ui";
import { movements, plans, type Report } from "./data";
import s from "./panels.module.css";

type Props = { report: Report; panel: string };
const number = (n: number) => n.toLocaleString("en-US");

export function PlanReport({ report: r, panel }: Props) {
  const [showRevenue, setRevenue] = useState(panel === "Revenue by plan");
  const revenue = r.days[r.days.length - 1].value;
  const total = r.counts.reduce((a, b) => a + b);
  // Allocate the account-level discounts to Enterprise so the breakdown reconciles to MRR.
  const amounts = r.counts.map((n, i) => n * [29, 69, 15, 375][i]);
  amounts[3] = revenue - amounts[0] - amounts[1] - amounts[2];
  const values = showRevenue ? amounts : r.counts;
  const share = (i: number) =>
    (100 * values[i]) / (showRevenue ? revenue : total);
  const color = (i: number) => "var(--plan" + i + ")";
  const format = (v: number) => (showRevenue ? r.money(v) : number(v));
  const lead = values.indexOf(Math.max(...values));
  return (
    <>
      <div className={s.tools}>
        <span>As of {r.label(r.to)}, 2026</span>
        <div className={s.segment}>
          {["Subscriptions", "Revenue"].map((label, i) => (
            <Button
              key={label}
              variant="ghost"
              aria-pressed={showRevenue === !!i}
              onClick={() => setRevenue(!!i)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <div className={s.hero}>
        <div className={s.ring}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {plans.map((plan, i) => (
              <circle
                key={plan}
                cx="50"
                cy="50"
                r="44"
                pathLength="100"
                fill="none"
                stroke={color(i)}
                strokeWidth="11"
                strokeDasharray={String(share(i) - 0.55) + " 100"}
                strokeDashoffset={
                  -values.slice(0, i).reduce((sum, _, j) => sum + share(j), 0)
                }
              />
            ))}
          </svg>
          <strong>
            {plans.length}
            <small>plans</small>
          </strong>
        </div>
        <div>
          <small>
            {showRevenue ? "Monthly recurring revenue" : "Active subscriptions"}
          </small>
          <strong>{format(showRevenue ? revenue : total)}</strong>
          <p>
            {plans[lead]} leads with {share(lead).toFixed(1)}% of{" "}
            {showRevenue ? "MRR" : "subscriptions"}.
          </p>
        </div>
      </div>
      <Table aria-label="Plan breakdown" className={s.table}>
        <TableHeader>
          <TableRow>
            {[
              "Plan",
              showRevenue ? "MRR" : "Active",
              "Share",
              "Per account",
            ].map((label) => (
              <TableHead key={label}>{label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {plans.map((plan, i) => (
            <TableRow key={plan}>
              <TableCell>
                <i style={{ background: color(i) }} />
                {plan}
              </TableCell>
              <TableCell>{format(values[i])}</TableCell>
              <TableCell>{share(i).toFixed(1)}%</TableCell>
              <TableCell>{r.money(amounts[i] / r.counts[i], 2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}

export function MovementReport({ report: r }: { report: Report }) {
  const end = r.days[r.days.length - 1].value;
  const max = Math.max(...r.changes.map(Math.abs));
  return (
    <>
      <div className={s.stats}>
        {[
          ["Opening MRR", end - r.net],
          ["Net change", r.net],
          ["Closing MRR", end],
        ].map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{r.money(Number(value))}</strong>
          </div>
        ))}
      </div>
      <div className={s.tools}>
        <span>{r.period(r.from)}, 2026</span>Contribution to MRR
      </div>
      {movements.map((label, i) => (
        <div className={s.water} key={label}>
          {label}
          <div>
            <i
              style={{
                width: (Math.abs(r.changes[i]) / max) * 50 + "%",
                ...(r.changes[i] < 0
                  ? { right: "50%", background: "#ed806c" }
                  : { left: "50%" }),
              }}
            />
          </div>
          <span>
            {r.changes[i] > 0 ? "+" : ""}
            {r.money(r.changes[i])}
          </span>
        </div>
      ))}
    </>
  );
}

export function Billing({ report: r, panel }: Props) {
  const invoices = panel === "Invoices";
  const customers = [...new Set(r.rows.map((row) => row[0]))];
  const rows = invoices
    ? r.rows
    : customers.map((name) => r.rows.find((row) => row[0] === name)!);
  return (
    <>
      <div className={s.tools}>
        {r.period(r.from)}, 2026
        <span>
          {rows.length} {invoices ? "records" : "customers with activity"}
        </span>
      </div>
      <Table className={s.table} aria-label={panel}>
        <TableHeader>
          <TableRow>
            {[
              "Customer",
              invoices ? "Invoice" : "Plan",
              invoices ? "Status" : "Last activity",
              invoices ? "Amount" : "Net activity",
            ].map((label) => (
              <TableHead key={label}>{label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([name, plan, , day, amount]) => (
            <TableRow key={name + day}>
              <TableCell>
                <div className={s.company}>
                  <Icon name={name} />
                  {name}
                </div>
              </TableCell>
              <TableCell>
                {invoices ? "INV-11" + day + "-" + name[0] : plans[plan]}
              </TableCell>
              <TableCell>
                {invoices ? (
                  <span className={s.pill}>
                    {amount < 0 ? "Credited" : "Paid"}
                  </span>
                ) : (
                  "Nov " + day
                )}
              </TableCell>
              <TableCell>
                {r.money(
                  invoices
                    ? amount
                    : r.rows
                        .filter((row) => row[0] === name)
                        .reduce((sum, row) => sum + row[4], 0),
                  2,
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!rows.length && (
        <p>
          No activity in this range. Select November 25–30 to see sample
          records.
        </p>
      )}
    </>
  );
}

export function Growth({ trial }: { trial: boolean }) {
  return (
    <>
      <div className={s.tools}>
        November 2026<span>{trial ? "Trial funnel" : "Monthly retention"}</span>
      </div>
      {trial ? (
        <>
          <div className={s.stats}>
            {[
              ["Trials started", "640"],
              ["Converted", "192"],
              ["Conversion rate", "30%"],
            ].map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          {[
            "Started trial",
            "Connected a source",
            "Created a report",
            "Upgraded",
          ].map((label, i) => (
            <div key={label} className={s.funnel}>
              <span>{label}</span>
              <div>
                <i
                  style={{
                    width: [100, 82, 57, 30][i] + "%",
                    background: "var(--plan" + i + ")",
                  }}
                />
              </div>
              {[640, 525, 365, 192][i]}
            </div>
          ))}
        </>
      ) : (
        <>
          <div className={s.hero}>
            <div>
              <small>Accounts retained this month</small>
              <strong>98.16%</strong>
              <p>Share of each signup cohort still active after each month.</p>
            </div>
          </div>
          <div className={s.heat}>
            {["Joined", "Start", "1 mo", "2 mo", "3 mo", "4 mo"].map(
              (label) => (
                <small key={label}>{label}</small>
              ),
            )}
            {["Jul", "Aug", "Sep", "Oct", "Nov"].map((month, i) => (
              <div key={month}>
                <span>{month}</span>
                {[100, 98 - i, 95 - i, 93 - i, 91 - i].map((n, j) => (
                  <span
                    key={j}
                    style={{
                      background:
                        j + i <= 4
                          ? "color-mix(in srgb,var(--blue) " +
                            (12 + (n - 87) * 2) +
                            "%,transparent)"
                          : undefined,
                    }}
                  >
                    {j + i <= 4 ? n + "%" : "—"}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
