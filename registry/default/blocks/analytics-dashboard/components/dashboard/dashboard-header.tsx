"use client";

import { Calendar } from "honestui/icons";
import { ExportButton, type ReportName } from "./report-export";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dateRangeOptions } from "@/lib/dashboard/data";
import type { DateRangeKey } from "@/lib/dashboard/types";
import { useDateRange } from "./date-range-context";

export function DashboardHeader({
  title = "Overview",
  description = "Monitor revenue, customers, and product activity.",
  report = "revenue",
  showRange = true,
}: {
  title?: string;
  description?: string;
  report?: ReportName | null;
  showRange?: boolean;
}) {
  const { rangeKey, setRangeKey } = useDateRange();
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {showRange && <Select
          value={rangeKey}
          items={Object.fromEntries(
            dateRangeOptions.map((option) => [option.key, option.label]),
          )}
          onValueChange={(value) => {
            if (value) setRangeKey(value as DateRangeKey);
          }}
        >
          <SelectTrigger size="small" aria-label="Date range">
            <Calendar aria-hidden className="size-4 text-muted-foreground" />
            <SelectValue placeholder="Date range" />
          </SelectTrigger>
          <SelectContent align="end">
            {dateRangeOptions.map((option) => (
              <SelectItem key={option.key} value={option.key}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>}
        {report && <ExportButton report={report} />}
      </div>
    </header>
  );
}
