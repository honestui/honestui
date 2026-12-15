import { type CSSProperties, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { metrics, movements, plans, shares, type Report } from "./data";
import { Action, Heading, Icon } from "./ui";
import s from "./relay.module.css";

export function Metrics({ report: r }: { report: Report }) {
  return (
    <section aria-label="Key metrics" className={s.metrics}>
      {metrics.map(([title, icon, bars], i) => (
        <Card className={s.metric} key={title}>
          <h2>
            <Icon name={icon} />
            {title}
          </h2>
          <strong>{r.values[i]}</strong>
          {r.compare && (
            <div>
              <Icon
                name={
                  i === 3 || r.deltas[i].startsWith("-")
                    ? "ArrowDownRight"
                    : "ArrowUpRight"
                }
              />
              {r.deltas[i]} <span>vs prior</span>
            </div>
          )}
          <aside aria-hidden="true">
            {bars.map((height, j) => (
              <i key={j} style={{ height, opacity: 0.42 + j * 0.038 }} />
            ))}
          </aside>
        </Card>
      ))}
    </section>
  );
}

export function Transactions({
  report: r,
  expanded = false,
  onExpand,
}: {
  report: Report;
  expanded?: boolean;
  onExpand?: () => void;
}) {
  return (
    <Card className={s.transactions} id={expanded ? undefined : "transactions"}>
      <Heading title="Recent transactions" icon="ReceiptText1">
        {onExpand && (
          <Action
            name="View all transactions"
            icon="ArrowRight"
            onClick={onExpand}
          >
            View all
          </Action>
        )}
      </Heading>
      <Table aria-label="Transactions">
        <TableHeader>
          <TableRow>
            {["Customer", "Plan", "Activity", "Date", "Amount"].map((h) => (
              <TableHead key={h}>{h}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {r.rows
            .slice(0, expanded ? undefined : 4)
            .map(([company, plan, activity, day, amount]) => (
              <TableRow key={company + day}>
                <TableCell>
                  <span>
                    <i data-company={company}>
                      <Icon name={company} />
                    </i>
                    {company}
                  </span>
                </TableCell>
                <TableCell>{plans[plan]}</TableCell>
                <TableCell>
                  <span>
                    <b
                      style={{
                        background: [
                          "var(--green)",
                          "var(--blue)",
                          "",
                          "var(--orange)",
                          "",
                          "var(--muted)",
                        ][activity],
                      }}
                    />
                    {movements[activity] ?? "Renewal"}
                  </span>
                </TableCell>
                <TableCell>Nov {day}, 2026</TableCell>
                <TableCell>
                  {amount < 0 ? "−" : activity === 5 ? "" : "+"}
                  {r.money(Math.abs(amount), 2)}
                </TableCell>
              </TableRow>
            ))}
          {!r.rows.length && (
            <TableRow>
              <TableCell colSpan={5}>No transactions for these dates</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}

export function Movements({
  report: r,
  open,
}: {
  report: Report;
  open: () => void;
}) {
  const signed = (v: number) => (v < 0 ? "−" : "+") + r.money(Math.abs(v));
  return (
    <Card className={s.movements} id="movements">
      <Heading title="MRR movements" icon="ArrowLeftRight2">
        <Action name="Movement details" icon="Ellipsis" onClick={open} />
      </Heading>
      {movements.map((label, i) => (
        <div key={label}>
          {label}
          <span>{signed(r.changes[i])}</span>
          <Icon name={label.replace(" b", "B") + "Trend"} />
        </div>
      ))}
      <footer>
        Net new MRR<span>{signed(r.net)}</span>
      </footer>
    </Card>
  );
}
export function Plans({
  report: r,
  open,
}: {
  report: Report;
  open: () => void;
}) {
  return (
    <Card className={s.plans} id="plans">
      <Heading title="Subscriptions by plan" icon="ChartPie">
        <Action name="Plan details" icon="Ellipsis" onClick={open} />
      </Heading>
      <p>
        <strong>{r.values[1]}</strong>active subscriptions
      </p>
      <div className={s.stack}>
        {shares.map((share, i) => (
          <i
            key={share}
            style={{ flex: share, background: "var(--plan" + i + ")" }}
          />
        ))}
      </div>
      {plans.map((label, i) => (
        <div key={label}>
          <b style={{ background: "var(--plan" + i + ")" }} />
          {label}
          <span>{r.counts[i].toLocaleString("en-US")}</span>
          <small>{shares[i]}%</small>
        </div>
      ))}
    </Card>
  );
}

export function Revenue({ report: r }: { report: Report }) {
  const [selected, setSelected] = useState(17);
  const index = Math.min(selected, r.count - 1),
    day = r.days[index];
  const ticks =
    r.count === 30
      ? [0, 4, 8, 12, 16, 20, 24, 29]
      : Array.from({ length: Math.min(7, r.count) }, (_, i) =>
          Math.round(
            (i * (r.count - 1)) / Math.min(6, Math.max(1, r.count - 1)),
          ),
        );
  const x = (index / Math.max(r.count - 1, 1)) * 100;
  const y = (amount: number) => (130000 - amount) / 300;
  const series = (prior: boolean) =>
    r.days
      .map((d, i) =>
        [
          (i / Math.max(r.count - 1, 1)) * 673,
          y(prior ? d.prior : d.value) * 2.27,
        ].join(","),
      )
      .join(" ");
  return (
    <Card className={s.revenue} id="revenue">
      <Heading title="Monthly recurring revenue" icon="ChartSpline">
        <div className={s.legend}>
          <b />
          {r.period(r.from)}
          {r.compare && (
            <>
              <b />
              {r.period(r.prior)}
            </>
          )}
        </div>
      </Heading>
      <div
        className={s.plot}
        data-chart=""
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setSelected(
            Math.max(
              0,
              Math.round(((e.clientX - box.left) / box.width) * (r.count - 1)),
            ),
          );
        }}
        onPointerLeave={() => setSelected(17)}
      >
        {Array.from({ length: 7 }, (_, i) => (
          <div
            className={s.gridline}
            key={i}
            style={{ top: (i / 6) * 100 + "%" }}
          >
            <span>
              {r.money(130 - i * 5, r.currency === "USD" ? 0 : 1) + "k"}
            </span>
          </div>
        ))}
        {ticks.map((i, j) => (
          <div
            className={s.tick}
            data-minor={
              (j % 2 === 1 && j !== ticks.length - 1) ||
              (j === ticks.length - 2 && ticks.length > 4)
            }
            key={i}
            style={{ left: (i / Math.max(1, r.count - 1)) * 100 + "%" }}
          >
            <span>{r.label(r.days[i].date)}</span>
          </div>
        ))}
        {r.count === 30 ? (
          <>
            {r.compare && <Icon name="October" />}
            <Icon name="November" />
          </>
        ) : (
          <svg
            viewBox="0 0 673 227"
            preserveAspectRatio="none"
            fill="none"
            strokeWidth="2"
          >
            {r.compare && (
              <polyline points={series(true)} stroke="var(--orange)" />
            )}
            <polyline points={series(false)} stroke="var(--blue)" />
          </svg>
        )}
        <div
          className={s.cursor}
          data-flip={x > 70}
          style={{ "--x": x + "%" } as CSSProperties}
        >
          <i style={{ top: y(day.value) + "%" }} />
          {r.compare && <i style={{ top: y(day.prior) + "%" }} />}
          <div className={s.tip}>
            <div>
              <b />
              {r.label(day.date)}
              <span>{r.money(day.value)}</span>
            </div>
            {r.compare && (
              <div>
                <b />
                {r.label(day.priorDate)}
                <span>{r.money(day.prior)}</span>
              </div>
            )}
          </div>
        </div>
        <input
          type="range"
          aria-label="Revenue date"
          aria-valuetext={r.label(day.date) + " " + r.money(day.value)}
          min={0}
          max={r.count - 1}
          value={index}
          onChange={(e) => setSelected(+e.target.value)}
        />
      </div>
    </Card>
  );
}
