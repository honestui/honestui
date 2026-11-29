"use client";

import { ArrowRight, Check, LoaderCircle, TriangleAlert } from "honestui/icons";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  ChangeReview,
  ChangeReviewList,
} from "@/registry/default/product/change-review/change-review";
import { UndoBar } from "@/registry/default/product/undoable-action/undoable-action";

import { plural } from "./data";
import { ACTIONS, TOKENS } from "./ui";
import type { Workspace } from "./use-workspace";

/**
 * Holds every edit until it is saved. Changes that only touch the workspace
 * save in one step. Changes that reach people are reviewed first.
 */
export function SaveBar({ workspace }: { workspace: Workspace }) {
  const { changes, effects, problems, status, undoable } = workspace;
  const [reviewing, setReviewing] = useState(false);
  const saving = status === "saving";
  const visible = changes.length > 0 || status === "saved";
  const blocked = problems.length > 0;

  const save = async () => {
    await workspace.save();
    setReviewing(false);
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-4 pb-5">
      <UndoBar
        action={undoable}
        className="pointer-events-auto max-w-[440px] data-empty:pointer-events-none [&_ol]:rounded-[14px] [&_ol]:border-0 [&_ol]:bg-[var(--raised)] [&_ol]:shadow-[var(--float)]"
      />
      <div
        aria-hidden={!visible || undefined}
        className={cn(
          "pointer-events-auto flex min-h-13 w-full max-w-[440px] items-center gap-2 rounded-[14px] bg-[var(--raised)] py-2 ps-4 pe-2 shadow-[var(--float)] motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out",
          !visible && "pointer-events-none invisible translate-y-2 opacity-0 max-h-0 min-h-0 overflow-hidden p-0",
        )}
      >
        <p className="flex min-w-0 flex-1 items-center gap-2.5 text-[13px] leading-5" role="status">
          {changes.length > 0 ? (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  blocked ? "bg-[var(--hui-color-foreground-danger-primary)]" : "bg-[var(--mark)]",
                )}
              />
              <span className="truncate tabular-nums">
                {blocked ? problems[0].text : plural(changes.length, "unsaved change")}
              </span>
            </>
          ) : status === "saved" ? (
            <>
              <Check aria-hidden="true" className="size-4 shrink-0 text-[var(--hui-color-foreground-success-primary-hover)]" />
              Saved
              <a
                className="ms-auto me-2 rounded-sm text-[var(--hui-color-foreground-base-secondary)] underline decoration-[var(--rule-strong)] underline-offset-3 outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]"
                href="#activity"
              >
                See in Activity
              </a>
            </>
          ) : null}
        </p>
        {changes.length > 0 && (
          <>
            <Button disabled={saving} onClick={workspace.discard} size="sm" variant="link">
              Discard
            </Button>
            {effects.length > 0 ? (
              <Button disabled={blocked || saving} onClick={() => setReviewing(true)} size="sm">
                Review
              </Button>
            ) : (
              <Button disabled={blocked || saving} onClick={() => void save()} size="sm">
                {saving && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
                {saving ? "Saving" : "Save"}
              </Button>
            )}
          </>
        )}
      </div>

      <Dialog
        onOpenChange={(open) => {
          if (!saving) setReviewing(open);
        }}
        open={reviewing && changes.length > 0}
      >
        <DialogPopup className={cn(TOKENS, "w-[600px]")}>
          <DialogHeader>
            <DialogTitle>Review {plural(changes.length, "change")}</DialogTitle>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-7 py-5">
            <section aria-labelledby="effects-heading" className="flex flex-col gap-3">
              <h3 className="text-[13px] leading-5 font-medium tracking-normal" data-slot="section-heading" id="effects-heading">
                When you save
              </h3>
              <ul className="flex flex-col gap-2.5">
                {effects.map((effect) => (
                  <li className="flex gap-2.5 text-sm leading-[22px] text-pretty" key={effect.id}>
                    {effect.tone === "warning" ? (
                      <TriangleAlert
                        aria-hidden="true"
                        className="mt-[3px] size-4 shrink-0 text-[var(--caution)]"
                        strokeWidth={1.75}
                      />
                    ) : (
                      <ArrowRight
                        aria-hidden="true"
                        className="mt-[3px] size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
                        strokeWidth={1.75}
                      />
                    )}
                    <span>
                      {effect.tone === "warning" && <span className="sr-only">Caution: </span>}
                      {effect.text}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="changes-heading" className="flex flex-col gap-3">
              <h3 className="text-[13px] leading-5 font-medium tracking-normal" data-slot="section-heading" id="changes-heading">
                What changes
              </h3>
              <ChangeReview
                changes={changes.map(({ record, section }) => ({
                  ...record,
                  groups: undefined,
                  label: section === "roles" ? `${record.groups?.[1]} · ${record.label}` : record.label,
                }))}
                className="rounded-[14px] bg-transparent"
                labels={{ enabled: "On", disabled: "Off" }}
              >
                <ChangeReviewList />
              </ChangeReview>
            </section>
          </DialogBody>
          <DialogFooter className={ACTIONS}>
            <DialogClose disabled={saving} render={<Button variant="ghost" />}>
              Keep editing
            </DialogClose>
            <Button aria-busy={saving || undefined} disabled={saving} onClick={() => void save()}>
              {saving && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
              {saving ? "Saving" : `Save ${plural(changes.length, "change")}`}
            </Button>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </div>
  );
}
