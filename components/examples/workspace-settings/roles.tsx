"use client";

import { Check, Minus } from "honestui/icons";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import {
  PermissionMatrix,
  PermissionMatrixGrid,
} from "@/registry/default/product/permission-matrix/permission-matrix";

import { RESOURCES, ROLES } from "./data";
import { PageHeading, SECONDARY } from "./ui";
import type { Workspace } from "./use-workspace";

/** Set decisions are filled, inherited ones are a bare glyph. */
const MARKS =
  "[&_[data-slot=permission-matrix-mark]]:size-[22px] [&_[data-slot=permission-matrix-mark][data-inherited]]:border-0 [&_[data-slot=permission-matrix-mark][data-value=allow]:not([data-inherited])]:bg-[var(--hui-color-foreground-base-primary)] [&_[data-slot=permission-matrix-mark][data-value=allow]:not([data-inherited])]:text-[var(--page)] [&_[data-slot=permission-matrix-mark][data-value=deny]:not([data-inherited])]:bg-[var(--seat-open)] [&_[data-slot=permission-matrix-mark][data-value=deny]:not([data-inherited])]:text-[var(--hui-color-foreground-base-primary)]";

const GRID =
  "[&_thead_th]:align-top [&_thead_th:first-child]:ps-[var(--hui-space-2)] [&_thead_th:first-child]:pt-[calc(var(--hui-space-2)+var(--hui-space-1)+2px)] [&_thead_th]:pb-3 [&_tbody_th]:ps-0 [&_[data-slot=permission-matrix-cell]]:h-12 [&_[data-slot=permission-matrix-cell]>span:first-child]:flex [&_[data-slot=permission-matrix-mark]_svg]:[stroke-width:1.75]";

function Key({ className, children, label }: { className: string; children: ReactNode; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className={cn("flex size-[18px] items-center justify-center rounded-full [&_svg]:size-3 [&_svg]:[stroke-width:1.75]", className)}
      >
        {children}
      </span>
      {label}
    </li>
  );
}

export function Roles({ workspace }: { workspace: Workspace }) {
  return (
    <div className="flex flex-col gap-8">
      <PageHeading title="Roles">
        <p>Select a cell to allow, deny, or inherit.</p>
      </PageHeading>
      <div className="flex flex-col">
        <PermissionMatrix
          className={cn(
            "-mx-[var(--hui-space-2)] w-auto rounded-none border-0 bg-transparent [--hui-color-background-base-secondary:var(--page)] [--hui-color-border-base-primary:var(--rule)]",
            MARKS,
            GRID,
          )}
          onValueChange={(grants) => workspace.update({ grants })}
          resources={RESOURCES}
          roles={ROLES}
          savedValue={workspace.saved.grants}
          value={workspace.draft.grants}
        >
          <PermissionMatrixGrid maxHeight="none" />
        </PermissionMatrix>
        <ul
          aria-label="Marks"
          className={cn("-mx-[var(--hui-space-2)] flex flex-wrap gap-x-5 gap-y-2 border-t-[0.5px] border-[var(--rule)] px-[var(--hui-space-2)] pt-5", SECONDARY)}
        >
          <Key className="bg-[var(--hui-color-foreground-base-primary)] text-[var(--page)]" label="Allowed">
            <Check />
          </Key>
          <Key className="bg-[var(--seat-open)] text-[var(--hui-color-foreground-base-primary)]" label="Denied">
            <Minus />
          </Key>
          <Key className="" label="Inherited">
            <Check />
          </Key>
        </ul>
      </div>
    </div>
  );
}
