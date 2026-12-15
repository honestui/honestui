"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogPopup, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverTrigger, PopoverPopup } from "@/components/ui/popover";
import type { ReactElement, ReactNode } from "react";
import {
  Connections,
  Directory,
  Help,
  Identity,
  Inbox,
  LinkRow,
} from "./panels";
import { PlanReport, MovementReport, Growth, Billing } from "./reports";
import styles from "./panels.module.css";
import { DateRangePicker } from "@/registry/default/product/date-range-picker/date-range-picker";
import { Action, Choice, Icon } from "./ui";
import { Metrics, Movements, Plans, Revenue, Transactions } from "./cards";
import { buildReport, download, start, end, rates } from "./data";
import s from "./relay.module.css";

const nav = [
  ["Overview", "LayoutGrid"],
  ["Analytics", "ChartNoAxesColumn"],
  ["Customers", "Users"],
  ["Subscriptions", "CreditCard"],
  ["Invoices", "ReceiptText"],
  ["Transactions", "ArrowLeftRight"],
];
const pins = ["Revenue by plan", "Trial conversion", "Retention cohorts"];
const sections = [
  "Key metrics",
  "Monthly recurring revenue",
  "MRR movements",
  "Recent transactions",
  "Subscriptions by plan",
];
const connections = ["Stripe", "Shopify"];

const directory = [
  ...nav.map(([label, icon]) => [label, icon, "Page"]),
  ...pins.map((label, i) => [label, "Bookmark" + (i || ""), "Pinned"]),
  ...sections.map((label, i) => [
    label,
    ["LayoutGrid", "ChartSpline", "ArrowLeftRight", "ReceiptText", "ChartPie"][
      i
    ],
    "Report",
  ]),
  ...connections.map((label) => [label, label, "Source"]),
  ["Settings", "Settings", "Workspace"],
  ["Help & support", "CircleHelp", "Workspace"],
  ["Saved reports", "Bookmark", "Workspace"],
  ["Connections", "ArrowLeftRight", "Workspace"],
];
type SavedReport = {
  label: string;
  from: number;
  to: number;
  currency: string;
  comparison: string;
  hidden: string[];
};

const slug = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
function readReports(): SavedReport[] {
  try {
    return JSON.parse(localStorage.getItem("relay:reports") ?? "[]");
  } catch {
    return [];
  }
}

export function AnalyticsDashboard() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mobile, setMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [panel, setPanel] = useState("Analytics");
  const [menu, setMenu] = useState("");
  const [notice, setNotice] = useState("");
  const home = panel === "Analytics";
  const [read, setRead] = useState(false);
  const [hidden, hide] = useState<string[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [comparison, setComparison] = useState("Previous period");
  const [range, setRange] = useState({ from: start, to: end });
  const [saved, setSaved] = useState<SavedReport[]>([]);
  const report = buildReport(
    range.from,
    range.to,
    currency,
    comparison !== "No comparison",
  );
  const dark = resolvedTheme === "dark";
  useEffect(() => {
    const sync = () => {
      const id = window.location.hash.slice(1);
      const page =
        directory.find(([label]) => slug(label) === id)?.[0] ?? "Analytics";
      setPanel(page);
      setMenu("");
      setMobile(false);
      if (page === "Saved reports") setSaved(readReports());
      if (id) window.scrollTo(0, 0);
    };
    const handle = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobile(false);
        setMenu((current) => (current === "Search" ? "" : "Search"));
      }
      if (e.key === "Escape" && !e.defaultPrevented) setMobile(false);
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("keydown", handle);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("keydown", handle);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);
  function navigate(label: string) {
    setMenu("");
    setMobile(false);
    setNotice("");
    window.location.hash = slug(label);
  }
  function quick(
    name: string,
    trigger: ReactElement,
    children: ReactNode,
    side: "bottom" | "top" = "bottom",
  ) {
    return (
      <Popover
        open={menu === name}
        onOpenChange={(v) =>
          setMenu((current) => (v ? name : current === name ? "" : current))
        }
      >
        <PopoverTrigger render={trigger} />
        <PopoverPopup
          aria-label={name}
          side={side}
          align={
            ["Forma Studio", "Alex Morgan"].includes(name) ? "start" : "end"
          }
          sideOffset={7}
          className={s.dialog + " " + styles.quick}
          data-menu={name}
        >
          <div className={styles.body}>{children}</div>
        </PopoverPopup>
      </Popover>
    );
  }
  function save() {
    const label =
      report.period(range.from) + " · " + currency + " · " + comparison;
    const snapshot = {
      label,
      from: range.from.getTime(),
      to: range.to.getTime(),
      currency,
      comparison,
      hidden,
    };
    const next = [
      snapshot,
      ...readReports().filter((item) => item.label !== label),
    ];
    try {
      localStorage.setItem("relay:reports", JSON.stringify(next));
      setSaved(next);
      setNotice("Report saved on this device");
    } catch {
      setNotice("Device storage unavailable");
    }
  }
  const viewSaved = () => navigate("Saved reports");
  const themeSwitch = (
    <label className={s.theme}>
      <Icon name="Moon" />
      Dark mode
      <Switch
        checked={dark}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
      />
    </label>
  );
  const customization = sections.map((section) => (
    <label key={section} className="flex items-center justify-between py-2">
      {section}
      <Switch
        checked={!hidden.includes(section)}
        onCheckedChange={(checked) =>
          hide(
            checked
              ? hidden.filter((h) => h !== section)
              : [...hidden, section],
          )
        }
      />
    </label>
  ));
  const cards = [
    <Metrics key="metrics" report={report} />,
    <Revenue key="revenue" report={report} />,
    <Movements
      key="movements"
      report={report}
      open={() => navigate(sections[2])}
    />,
    <Transactions
      key="transactions"
      report={report}
      onExpand={() => navigate("Transactions")}
    />,
    <Plans key="plans" report={report} open={() => navigate(sections[4])} />,
  ];
  return (
    <div className={s.frame}>
      <div className={s.shell} data-collapsed={collapsed} data-open={mobile}>
        {mobile && (
          <button
            aria-label="Close sidebar"
            className={s.scrim}
            onClick={() => setMobile(false)}
          />
        )}
        <aside className={s.sidebar}>
          {quick(
            "Forma Studio",
            <Button variant="ghost" className={s.brand}>
              <i>
                <Icon name="Layers" />
              </i>
              Forma Studio
              <Icon name="ChevronsUpDown" />
            </Button>,
            <Identity workspace={true} go={navigate} saved={viewSaved} />,
          )}
          <nav aria-label="Workspace">
            {nav.map(([label, icon]) => (
              <Action
                key={label}
                name={label}
                icon={icon}
                className={label === panel ? s.active : ""}
                onClick={() => navigate(label)}
              >
                {label}
                {label === "Subscriptions" && <Icon name="ChevronRight" />}
              </Action>
            ))}
          </nav>
          <div className={s.category}>
            Pinned reports
            <Action
              name="Manage reports"
              icon="Plus"
              onClick={() => viewSaved()}
            />
          </div>
          {pins.map((label, i) => (
            <Action
              key={label}
              name={label}
              icon={"Bookmark" + (i || "")}
              className={label === panel ? s.active : ""}
              onClick={() => navigate(label)}
            >
              {label}
            </Action>
          ))}
          <div className={s.category}>
            Connections
            <Action
              name="Manage connections"
              icon="Plus"
              onClick={() => navigate("Connections")}
            />
          </div>
          {connections.map((label) => (
            <Button variant="ghost" key={label} onClick={() => navigate(label)}>
              <i>
                <Icon name={label} />
              </i>
              {label}
              <b />
            </Button>
          ))}
          <div className={s.bottom}>
            <Action
              name="Help & support"
              icon="CircleHelp"
              onClick={() => navigate("Help & support")}
            >
              Help & support
            </Action>
            <Action
              name="Settings"
              icon="Settings"
              onClick={() => navigate("Settings")}
            >
              Settings
            </Action>
            {themeSwitch}
          </div>
          {quick(
            "Alex Morgan",
            <Button variant="ghost" className={s.account}>
              <Avatar>
                <AvatarFallback>AM</AvatarFallback>
              </Avatar>
              <span>
                Alex Morgan<small>alex@forma.studio</small>
              </span>
              <Icon name="ChevronsUpDown1" />
            </Button>,
            <Identity workspace={false} go={navigate} saved={viewSaved} />,
            "top",
          )}
        </aside>
        <main>
          <header>
            <Action
              icon="PanelLeftClose"
              name="Toggle sidebar"
              onClick={() =>
                window.matchMedia("(max-width: 1179px)").matches
                  ? setMobile(!mobile)
                  : setCollapsed(!collapsed)
              }
            />
            <hr />
            <h1>{panel}</h1>
            <Dialog
              open={menu === "Search"}
              onOpenChange={(value) =>
                setMenu((current) =>
                  value ? "Search" : current === "Search" ? "" : current,
                )
              }
            >
              <DialogTrigger
                render={
                  <Button
                    aria-label="Search"
                    variant="ghost"
                    className={s.action + " " + s.search}
                  />
                }
              >
                <Icon name="Search" />
                <span>Search...</span>
                <Icon name="Command" />
                <span>K</span>
              </DialogTrigger>
              <DialogPopup
                aria-label="Search"
                showCloseButton={false}
                showNestedAnimation={false}
                className={s.dialog + " " + styles.quick}
                data-menu="Search"
              >
                <div className={styles.body}>
                  <Directory items={directory} go={navigate} />
                </div>
              </DialogPopup>
            </Dialog>
            {quick(
              "Notifications",
              <Button
                aria-label="Notifications"
                variant="ghost"
                className={s.action + " " + s.bell + " " + (read ? s.read : "")}
              >
                <Icon name="Bell" />
              </Button>,
              <Inbox
                r={report}
                read={read}
                markRead={() => setRead(true)}
                go={navigate}
              />,
            )}
            <hr />
            {home ? (
              <Button onClick={save}>Save report</Button>
            ) : (
              <Button
                variant="ghost"
                className={s.back}
                onClick={() => navigate("Analytics")}
              >
                Analytics
                <Icon name="ArrowRight" />
              </Button>
            )}
          </header>
          {home ? (
            <div className={s.content}>
              <div className={s.toolbar}>
                <div className={s.date}>
                  <DateRangePicker
                    aria-label="Date range"
                    className={s.control}
                    value={range}
                    clearable={false}
                    minDate={start}
                    maxDate={end}
                    presets={[
                      {
                        label: "November",
                        getValue: () => ({ from: start, to: end }),
                      },
                      {
                        label: "Last 7 days",
                        getValue: () => ({
                          from: new Date(2026, 10, 24),
                          to: end,
                        }),
                      },
                    ]}
                    onValueChange={(v) => {
                      if (v?.from && v.to) setRange({ from: v.from, to: v.to });
                    }}
                    formatRange={() => report.period(range.from) + ", 2026"}
                  />
                  <Icon name="CalendarDays" />
                  <Icon name="ChevronDown" />
                </div>
                <Choice
                  name="Comparison"
                  value={comparison}
                  onChange={setComparison}
                  options={["Previous period", "No comparison"]}
                />
                <Choice
                  name="Currency"
                  value={currency}
                  onChange={setCurrency}
                  options={Object.keys(rates)}
                />
                <Action
                  icon="ArrowDownToLine"
                  name="Download CSV"
                  onClick={() => download(report)}
                >
                  Export
                </Action>
                {quick(
                  "Customize",
                  <Button variant="ghost" className={s.control}>
                    <Icon name="Settings2" />
                    Customize
                  </Button>,
                  <>
                    <div className={styles.tools}>
                      Visible cards
                      <Button variant="ghost" onClick={() => hide([])}>
                        Show all
                      </Button>
                    </div>
                    {customization}
                  </>,
                )}
              </div>
              {!hidden.includes(sections[0]) && cards[0]}
              {[1, 3].map((i) => (
                <div className={s.pair} key={i}>
                  {!hidden.includes(sections[i]) && cards[i]}
                  {!hidden.includes(sections[i + 1]) && cards[i + 1]}
                </div>
              ))}
            </div>
          ) : (
            <section className={styles.page} key={panel} aria-label={panel}>
              <div className={styles.pageTitle}>
                <Icon
                  name={
                    directory.find(([name]) => name === panel)?.[1] ??
                    "LayoutGrid"
                  }
                />
                <span>Forma Studio</span>
                <Icon name="ChevronRight" />
                {panel}
              </div>
              <div className={styles.body}>
                {panel === "Help & support" && <Help />}
                {["Connections", ...connections].includes(panel) && (
                  <Connections panel={panel} go={navigate} />
                )}
                {panel === "Settings" && themeSwitch}
                {["Customize", "Settings"].includes(panel) && (
                  <>
                    <div className={styles.tools}>
                      Visible cards
                      <Button variant="ghost" onClick={() => hide([])}>
                        Show all
                      </Button>
                    </div>
                    {customization}
                  </>
                )}
                {panel === "Saved reports" && (
                  <>
                    {saved.length ? (
                      saved.map((item) => (
                        <LinkRow
                          icon="Bookmark"
                          title={item.label}
                          key={item.label}
                          go={() => {
                            setRange({
                              from: new Date(item.from),
                              to: new Date(item.to),
                            });
                            setCurrency(item.currency);
                            setComparison(item.comparison);
                            hide(item.hidden);
                            navigate("Analytics");
                          }}
                        />
                      ))
                    ) : (
                      <LinkRow
                        icon="Bookmark"
                        title="Save your first report"
                        note="Keep this date range, currency and layout on this device."
                        go={() => navigate("Analytics")}
                      />
                    )}
                  </>
                )}
                {["Overview", sections[0]].includes(panel) && (
                  <>
                    <Metrics report={report} />
                    <LinkRow
                      title="Explore revenue"
                      note={report.period(range.from)}
                      icon="ChartSpline"
                      go={() => navigate(sections[1])}
                    />
                  </>
                )}
                {panel === sections[1] && <Revenue report={report} />}
                {panel === sections[2] && <MovementReport report={report} />}
                {["Transactions", sections[3]].includes(panel) && (
                  <Transactions report={report} expanded />
                )}
                {["Customers", "Invoices"].includes(panel) && (
                  <Billing report={report} panel={panel} />
                )}
                {["Subscriptions", sections[4], "Revenue by plan"].includes(
                  panel,
                ) && <PlanReport report={report} panel={panel} />}
                {pins.slice(1).includes(panel) && (
                  <Growth trial={panel === pins[1]} />
                )}
              </div>
            </section>
          )}
          {notice && (
            <div role="status" className={styles.notice}>
              {notice}
              {notice.startsWith("Report saved") && (
                <Button variant="ghost" onClick={viewSaved}>
                  View
                </Button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
