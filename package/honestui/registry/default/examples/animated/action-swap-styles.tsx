import { Bell, BellOff, Grid2x2, List, Moon, Sun } from "honestui/icons";

import { ActionSwapButton, type ActionSwapItem } from "@/registry/default/animated/action-swap";

const alerts: ActionSwapItem[] = [
  { id: "on", label: "Alerts on", icon: <Bell className="size-4" /> },
  { id: "off", label: "Alerts off", icon: <BellOff className="size-4" /> },
];

const view: ActionSwapItem[] = [
  { id: "list", label: "List view", ariaLabel: "Switch to grid view", icon: <List className="size-4" /> },
  { id: "grid", label: "Grid view", ariaLabel: "Switch to list view", icon: <Grid2x2 className="size-4" /> },
];

const theme: ActionSwapItem[] = [
  { id: "light", label: "Light theme", ariaLabel: "Switch to dark theme", icon: <Sun className="size-4" /> },
  { id: "dark", label: "Dark theme", ariaLabel: "Switch to light theme", icon: <Moon className="size-4" /> },
];

export default function ActionSwapStyles() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ActionSwapButton items={alerts} variant="primary" />
        <ActionSwapButton items={alerts} variant="secondary" />
        <ActionSwapButton items={alerts} variant="outline" />
        <ActionSwapButton items={alerts} variant="ghost" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ActionSwapButton items={alerts} variant="outline" size="sm" />
        <ActionSwapButton items={alerts} variant="outline" size="md" />
        <ActionSwapButton items={alerts} variant="outline" size="lg" />
        <ActionSwapButton items={view} variant="outline" size="icon" />
        <ActionSwapButton items={theme} variant="ghost" size="icon" animation="roll" />
        <ActionSwapButton items={alerts} variant="outline" disabled />
      </div>
    </div>
  );
}
