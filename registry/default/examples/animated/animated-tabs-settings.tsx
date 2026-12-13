"use client";

import { Bell, CreditCard, ShieldCheck, User } from "honestui/icons";

import {
  AnimatedTabs,
  AnimatedTabsList,
  AnimatedTabsPanel,
  AnimatedTabsTab,
} from "@/registry/default/animated/animated-tabs";

const tabs = [
  { value: "profile", label: "Profile", icon: User, body: "Your name, photo, and time zone, as teammates see them." },
  { value: "security", label: "Security", icon: ShieldCheck, body: "Two-step sign-in is on. Your last sign-in was from Columbus, Ohio." },
  { value: "alerts", label: "Alerts", icon: Bell, body: "You get an email for mentions and a weekly summary on Mondays." },
  { value: "billing", label: "Billing", icon: CreditCard, body: "Only workspace owners can see invoices.", disabled: true },
];

export default function AnimatedTabsSettings() {
  return (
    <AnimatedTabs orientation="vertical" defaultValue="profile" className="w-full max-w-md">
      <AnimatedTabsList variant="underline" aria-label="Account settings">
        {tabs.map(({ value, label, icon: Icon, disabled }) => (
          <AnimatedTabsTab key={value} value={value} disabled={disabled}>
            <Icon aria-hidden className="max-sm:hidden" />
            {label}
          </AnimatedTabsTab>
        ))}
      </AnimatedTabsList>
      {tabs.map((tab) => (
        <AnimatedTabsPanel key={tab.value} value={tab.value}>
          <p className="min-h-12 pt-1.5 text-sm leading-relaxed text-muted-foreground">{tab.body}</p>
        </AnimatedTabsPanel>
      ))}
    </AnimatedTabs>
  );
}
