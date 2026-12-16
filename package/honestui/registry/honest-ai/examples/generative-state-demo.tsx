"use client";
import * as React from "react";
import { ArrowRight, History, PackageOpen, Save } from "honestui/icons";
import { Button } from "@/registry/default/ui/button";
import { Renderer, honestLibrary } from "@/registry/honest-ai/generative";

export const stateProgram = `$quantity = 1
root = Stack([TextContent("Example packing count: " + $quantity), buttons])
buttons = Buttons([Button("Add one", @Set($quantity, $quantity + 1), "primary"), Button("Reset count", @Reset($quantity), "secondary")])`;

export default function GenerativeStateDemo() {
  // The renderer emits changes only. Mirror the program's starting value here.
  const [state, setState] = React.useState<Record<string, unknown>>({ $quantity: 1 });
  const [saved, setSaved] = React.useState<Record<string, unknown> | null>(null);
  const [initialState, setInitialState] = React.useState<Record<string, unknown>>({});
  const [version, setVersion] = React.useState(0);
  const [status, setStatus] = React.useState("Save a count to compare it later.");
  const changed = saved !== null && JSON.stringify(saved) !== JSON.stringify(state);
  return (
    <div data-hui-ai="" data-slot="generative-state-demo" className="w-full max-w-[31rem] min-w-0 p-3">
      <div className="overflow-hidden rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]">
        <div className="flex min-w-0 items-center gap-3 px-5 pt-5 pb-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-[var(--hui-radius-3)] bg-[var(--hui-attention-3)] text-[var(--hui-attention-11)]">
            <PackageOpen aria-hidden="true" className="size-[21px]" />
          </span>
          <div className="min-w-0">
            <p className="m-0 [font-size:16px] [letter-spacing:-0.02em] [font-weight:var(--hui-font-weight-semibold)] [line-height:1.375] text-[var(--hui-color-foreground-base-primary)]">
              Packing list
            </p>
            <p
              role="status"
              className="m-0 mt-0.5 text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"
            >
              {changed ? "Changed since last snapshot" : status}
            </p>
          </div>
        </div>
        <div className="mx-5 min-w-0 border-t border-[var(--hui-color-border-base-primary)] py-4">
          <Renderer
            key={version}
            response={stateProgram}
            library={honestLibrary}
            initialState={initialState}
            onStateUpdate={setState}
          />
        </div>
        <div className="@container/snapshot mx-4 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)]">
          <div className="grid min-w-0 gap-2 p-3.5 @min-[20rem]/snapshot:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] @min-[20rem]/snapshot:items-center @min-[20rem]/snapshot:gap-4">
            <div className="grid min-w-0 gap-1">
              <span className="text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)]">
                Saved snapshot
              </span>
              {saved === null ? (
                <span className="text-sm leading-5 font-medium">Nothing saved yet</span>
              ) : (
                <pre
                  aria-label="Saved renderer state"
                  className="m-0 font-mono text-[13px] leading-5 whitespace-pre-wrap [overflow-wrap:anywhere]"
                >
                  {JSON.stringify(saved)}
                </pre>
              )}
            </div>
            <ArrowRight
              aria-hidden="true"
              className="hidden size-4 text-muted-foreground @min-[20rem]/snapshot:block"
            />
            <div className="grid min-w-0 gap-1">
              <span className="text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)]">
                Current state
              </span>
              <pre
                aria-label="Current renderer state"
                className="m-0 font-mono text-[13px] leading-5 whitespace-pre-wrap text-[var(--hui-accent-11)] [overflow-wrap:anywhere]"
              >
                {JSON.stringify(state)}
              </pre>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 p-4">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSaved(structuredClone(state));
              setStatus("Snapshot saved");
            }}
          >
            <Save aria-hidden="true" />
            Save snapshot
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={saved === null}
            onClick={() => {
              if (saved === null) return;
              setInitialState(structuredClone(saved));
              setState(saved);
              setVersion((value) => value + 1);
              setStatus("Snapshot restored");
            }}
          >
            <History aria-hidden="true" />
            Restore snapshot
          </Button>
        </div>
      </div>
    </div>
  );
}
