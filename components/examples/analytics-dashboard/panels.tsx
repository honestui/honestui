import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Icon } from "./ui";
import { type Report } from "./data";
import s from "./panels.module.css";

type Navigate = (name: string) => void;

export function LinkRow({
  icon,
  title,
  note,
  go,
  meta,
}: {
  icon: string;
  title: string;
  note?: string;
  go: () => void;
  meta?: string;
}) {
  return (
    <Button variant="ghost" className={s.link} onClick={go}>
      <span className={s.symbol}>
        <Icon name={icon} />
      </span>
      <span>
        {title}
        {note && <small>{note}</small>}
      </span>
      {meta && <small>{meta}</small>}
      <Icon name="ChevronRight" />
    </Button>
  );
}

export function Directory({ items, go }: { items: string[][]; go: Navigate }) {
  const [index, select] = useState(0);
  const [query, setQuery] = useState("");
  const results = items.filter(([label, , group]) =>
    (label + " " + group).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <Input
        autoFocus
        aria-label="Search reports"
        placeholder="Find a page, report or connection…"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          select(0);
        }}
        onKeyDown={(e) => {
          if (!results.length) return;
          if (e.key === "Enter") go(results[index][0]);
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const next =
              (index + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
              results.length;
            select(next);
            document
              .getElementById("relay-result-" + next)
              ?.scrollIntoView({ block: "nearest" });
          }
        }}
      />
      {results.length ? (
        <div className={s.results}>
          {results.map(([label, icon, group], i) => (
            <div
              key={label}
              id={"relay-result-" + i}
              data-active={i === index}
              onMouseMove={() => select(i)}
            >
              <LinkRow
                icon={icon}
                title={label}
                meta={group}
                go={() => go(label)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className={s.empty}>
          No matches for “{query}”
          <Button variant="ghost" onClick={() => setQuery("")}>
            Clear search
          </Button>
        </div>
      )}
    </>
  );
}

export function Identity({
  workspace,
  go,
  saved,
}: {
  workspace: boolean;
  go: Navigate;
  saved: () => void;
}) {
  return (
    <>
      <div className={s.identity}>
        {workspace ? (
          <span className={s.symbol}>
            <Icon name="Layers" />
          </span>
        ) : (
          <Avatar>
            <AvatarFallback>AM</AvatarFallback>
          </Avatar>
        )}
        <div>
          <strong>{workspace ? "Forma Studio" : "Alex Morgan"}</strong>
          <small>{workspace ? "forma.studio" : "alex@forma.studio"}</small>
        </div>
        <span className={s.pill}>{workspace ? "Active" : "Owner"}</span>
      </div>
      {workspace ? (
        <LinkRow
          icon="ArrowLeftRight"
          title="Data connections"
          go={() => go("Connections")}
        />
      ) : (
        <LinkRow icon="Bookmark" title="Saved reports" go={saved} />
      )}
      <LinkRow
        icon="CircleHelp"
        title="Help & support"
        go={() => go("Help & support")}
      />
      <LinkRow icon="Settings" title="Settings" go={() => go("Settings")} />
    </>
  );
}

export function Inbox({
  go,
  read,
  markRead,
  r,
}: {
  go: Navigate;
  read: boolean;
  markRead: () => void;
  r: Report;
}) {
  return (
    <>
      <div className={s.tools}>
        {read ? "All caught up" : "3 unread"}
        <Button variant="ghost" disabled={read} onClick={markRead}>
          Mark all as read
        </Button>
      </div>
      <LinkRow
        title="Subscription report ready"
        icon="ChartPie"
        note={r.values[1] + " active subscriptions across four plans"}
        go={() => go("Subscriptions by plan")}
      />
      <LinkRow
        title="Revenue summary"
        icon="ChartSpline"
        note={r.money(r.net) + " net MRR · " + r.period(r.from)}
        go={() => go("MRR movements")}
      />
      <LinkRow
        title="Stripe sync complete"
        icon="Stripe"
        note="Payments and invoices are up to date"
        go={() => go("Stripe")}
      />
    </>
  );
}

export function Connections({ panel, go }: { panel: string; go: Navigate }) {
  const stripe = panel === "Stripe";
  if (panel === "Connections")
    return (
      <>
        <LinkRow
          title="Stripe"
          icon="Stripe"
          note="Payments and invoices"
          meta="Connected"
          go={() => go("Stripe")}
        />
        <LinkRow
          title="Shopify"
          icon="Shopify"
          note="Customer and order data"
          meta="Connected"
          go={() => go("Shopify")}
        />
      </>
    );
  return (
    <>
      <div className={s.identity}>
        <span className={s.symbol}>
          <Icon name={panel} />
        </span>
        <div>
          <strong>{panel}</strong>
          <small>Forma Studio · Sample data</small>
        </div>
        <span className={s.pill}>Connected</span>
      </div>
      <div className={s.tools}>
        Last import<span>Nov 30, 2026</span>
      </div>
      <LinkRow
        icon={stripe ? "ReceiptText" : "Users"}
        title={stripe ? "Invoices" : "Customers"}
        note={
          stripe
            ? "Review payments and credits"
            : "Review accounts with recent activity"
        }
        go={() => go(stripe ? "Invoices" : "Customers")}
      />
      <LinkRow
        icon="ArrowLeftRight"
        title="Transactions"
        note="Explore imported activity"
        go={() => go("Transactions")}
      />
    </>
  );
}

export function Help() {
  return (
    <>
      {[
        [
          "How do I compare dates?",
          "Choose a range in November 2026. Previous period compares it with the same number of days immediately before it.",
        ],
        [
          "How do I inspect daily revenue?",
          "Move across the line chart, or focus it and use the left and right arrow keys.",
        ],
        [
          "Can I keep my filters?",
          "Save report stores the current dates, currency and visible cards on this device. Open Saved reports from your account menu to restore them.",
        ],
        [
          "How do I export data?",
          "Export downloads the selected daily revenue and any comparison values as a CSV file.",
        ],
      ].map(([title, answer]) => (
        <article key={title} className={s.guide}>
          <strong>{title}</strong>
          <p>{answer}</p>
        </article>
      ))}
    </>
  );
}
