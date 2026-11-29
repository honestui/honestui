"use client";

import { AuditLog } from "@/registry/default/product/audit-log/audit-log";

import { PageHeading } from "./ui";
import type { Workspace } from "./use-workspace";

export function Activity({ workspace }: { workspace: Workspace }) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading title="Activity" />
      <AuditLog
        className="overflow-visible rounded-none border-0 bg-transparent [--hui-color-background-base-primary:var(--page)] [--hui-color-border-base-primary:var(--rule)] [&_[data-slot=audit-log-day]>*]:px-0 [&>[data-slot=audit-log-header]]:px-0 [&>div]:border-0"
        entries={workspace.log}
        filterable
        hasMore={workspace.hasOlder}
        labels={{ title: "Events", count: (count) => String(count) }}
        onLoadMore={workspace.loadOlder}
      />
    </div>
  );
}
