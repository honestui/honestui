"use client";
import * as React from "react";
import { Bug, CircleAlert, CircleCheck, CodeXml, RotateCcw } from "honestui/icons";
import { Button } from "@/registry/default/ui/button";
import { Label } from "@/registry/default/ui/label";
import { Textarea } from "@/registry/default/ui/textarea";
import { Renderer, honestLibrary, createParser } from "@/registry/honest-ai/generative";

const validSource = `root = Stack([pass])
pass = Card([route, details])
route = CardHeader("Portland to San Francisco", "AS 117 · Friday, June 12")
details = EntityList([{ left: "Boarding", right: "8:40 AM" }, { left: "Gate", right: "C4" }, { left: "Seat", right: "12A" }])`;
const parser = createParser(honestLibrary.toJSONSchema(), honestLibrary.root);
export default function GenerativeDiagnosticsDemo() {
  const id = React.useId();
  const [source, setSource] = React.useState(validSource);
  const beforeError = React.useRef(validSource);
  const result = React.useMemo(() => parser.parse(source), [source]);
  const errors = result.meta.errors.filter((error) => error.severity !== "warning");
  const valid =
    errors.length === 0 &&
    result.meta.unresolved.length === 0 &&
    !result.meta.incomplete &&
    result.root !== null;
  return (
    <div data-hui-ai="" data-slot="generative-diagnostics-demo" className="w-full min-w-0 p-3">
      <div className="grid min-w-0 gap-4">
        <div className="grid min-w-0 gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor={id} className="flex items-center gap-2">
              <CodeXml
                aria-hidden="true"
                className="size-4 text-[var(--hui-color-foreground-base-secondary)]"
              />
              Program to validate
            </Label>
            <span className="text-[13px] text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
              {source.split("\n").length} {source.includes("\n") ? "lines" : "line"}
            </span>
          </div>
          <Textarea
            id={id}
            rows={6}
            aria-describedby={`${id}-validation`}
            value={source}
            onChange={(event) => setSource(event.target.value)}
            spellCheck={false}
            aria-invalid={!valid}
            className="rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)] p-3.5 font-mono [font-size:max(13px,var(--hui-entry-min-size,0px))] [line-height:1.6]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={!valid}
              onClick={() => {
                beforeError.current = source;
                const broken = source.replace(/^(\s*root\s*=\s*)\w+(?=\s*\()/m, "$1UnknownCard");
                setSource(broken === source ? 'root = Stack([UnknownCard("Boarding pass")])' : broken);
              }}
            >
              <Bug aria-hidden="true" />
              Break component name
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={source === validSource}
              onClick={() => setSource(valid ? validSource : beforeError.current)}
            >
              <RotateCcw aria-hidden="true" />
              Restore valid source
            </Button>
          </div>
        </div>
        <div
          id={`${id}-validation`}
          className="grid min-w-0 gap-3 border-t border-[var(--hui-color-border-base-primary)] pt-4"
        >
          {valid ? (
            <>
              <p
                role="status"
                className="m-0 flex items-center gap-2 [font-size:13px] [letter-spacing:-0.006em] [line-height:18px] text-[var(--hui-color-foreground-base-secondary)]"
              >
                <CircleCheck
                  aria-hidden="true"
                  className="size-4 shrink-0 text-[var(--hui-color-foreground-success-primary)]"
                />
                Program passed local validation.
              </p>
              <Renderer response={source} library={honestLibrary} />
            </>
          ) : (
            <div
              role="alert"
              className="grid gap-2 rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-danger-primary)] bg-[var(--hui-danger-2)] p-4 [font-size:13px] [letter-spacing:-0.006em] [line-height:18px] [overflow-wrap:anywhere]"
            >
              <p className="m-0 flex items-start gap-2 text-[var(--hui-color-foreground-danger-primary)] [font-weight:var(--hui-font-weight-medium)]">
                <CircleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
                Check the program before rendering.
              </p>
              {errors.map((error, index) => (
                <p key={index} className="m-0">
                  <code className="me-1 rounded bg-[var(--hui-danger-4)] px-1 py-0.5 font-mono text-xs">
                    {error.code}
                  </code>{" "}
                  {error.message}
                </p>
              ))}
              {result.meta.unresolved.length > 0 && (
                <p className="m-0">Define {result.meta.unresolved.join(", ")} before rendering.</p>
              )}
              {result.meta.incomplete && <p className="m-0">A statement is incomplete.</p>}
              {result.root === null && <p className="m-0">No valid root was found.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
