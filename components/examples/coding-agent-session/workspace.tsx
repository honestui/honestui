"use client";

import { Check, ChevronDown, GitPullRequest, LoaderCircle, LocateFixed } from "honestui/icons";
import { useEffect, useMemo, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { CodeView } from "@/registry/honest-ai/ai/code-view";
import { TerminalOutput } from "@/registry/honest-ai/ai/terminal-output";
import { TestResults } from "@/registry/honest-ai/ai/test-results";
import { SyntaxLine, useSyntax } from "@/registry/honest-ai/lib/prose-syntax-react";

import {
  countChanges,
  countTests,
  fullDiff,
  RUN_DURATION,
  SOURCE_FILE,
  TEST_COMMAND,
  TEST_FILE,
  terminalLines,
  testSuites,
  visibleDiff,
  type Rule,
  type Written,
} from "./data";
import { ruleOf, type SessionState, type Tab } from "./session";
import { Counts } from "./ui";
import { totalChanges } from "./use-session";

function FileDiff({ path, rule, written }: { path: string; rule: Rule; written: Written }) {
  // The whole diff is highlighted once, so colors hold still while lines are written.
  const source = useMemo(
    () =>
      fullDiff(path, rule)
        .map((line) => line.text)
        .join("\n"),
    [path, rule],
  );
  const syntax = useSyntax(source, "ts");
  const visible = visibleDiff(path, rule, written);
  const { added, removed } = countChanges(path, rule, written);
  const slash = path.lastIndexOf("/") + 1;

  return (
    <Collapsible className="scroll-mt-1" data-target={path} defaultOpen>
      <h3 className="m-0" data-slot="section-heading">
        <CollapsibleTrigger className="group/file flex min-h-10 w-full min-w-0 items-center gap-2 rounded-[10px] bg-[var(--tint)] px-3.5 text-left text-[13px] leading-5 font-normal hover:bg-[var(--tint-hover)] motion-safe:transition-colors">
          <span className="min-w-0 truncate text-[var(--hui-color-foreground-base-secondary)]">
            {path.slice(0, slash)}
            <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
              {path.slice(slash)}
            </span>
          </span>
          <Counts added={added} className="ml-auto shrink-0" removed={removed} />
          <ChevronDown
            aria-hidden="true"
            className="size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)] motion-safe:transition-transform motion-safe:duration-200 group-data-panel-open/file:rotate-180"
          />
        </CollapsibleTrigger>
      </h3>
      <CollapsiblePanel>
        <CodeView
          className="honest-syntax pt-1 pb-3 [--prose-syntax-background:transparent] [--prose-syntax-leading:20px] [&_[data-kind]>span:first-child]:text-[var(--gutter)]"
          diff={visible.map(({ line }) => line)}
          embedded
          filename={path}
          renderLine={(text, index) => {
            const tokens = syntax?.lines[visible[index]?.index];
            return tokens ? <SyntaxLine tokens={tokens} /> : text;
          }}
        />
      </CollapsiblePanel>
    </Collapsible>
  );
}

function PublishButton({ state, onPublish }: { state: SessionState; onPublish: () => void }) {
  const { added, removed } = totalChanges(state);
  const { status, changes } = state.pullRequest;
  const upToDate = status === "open" && changes === added + removed;
  const busy = status === "opening" || status === "pushing";

  if (upToDate) {
    return (
      <p
        className="flex h-9 items-center gap-2 text-sm text-[var(--hui-color-foreground-base-primary)]"
        role="status"
      >
        <Check
          aria-hidden="true"
          className="size-4 text-[var(--hui-color-foreground-success-primary-hover)]"
          strokeWidth={2}
        />
        Pull request #318 is open
      </p>
    );
  }

  return (
    <Button aria-disabled={busy || undefined} disabled={state.status !== "done"} onClick={busy ? undefined : onPublish}>
      {busy ? (
        <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
      ) : (
        <GitPullRequest aria-hidden="true" />
      )}
      {status === "opening"
        ? "Opening…"
        : status === "pushing"
          ? "Pushing…"
          : status === "open"
            ? "Push to #318"
            : "Create pull request"}
    </Button>
  );
}

export function Workspace({
  state,
  onOpen,
  onFollow,
  onPublish,
}: {
  state: SessionState;
  onOpen: (tab: Tab, target?: string) => void;
  onFollow: () => void;
  onPublish: () => void;
}) {
  const rule = ruleOf(state);
  const { tab, target, request } = state.view;
  const bodyRef = useRef<HTMLDivElement>(null);
  const changes = totalChanges(state);
  const paths = [SOURCE_FILE, TEST_FILE].filter((path) => state.files[path]);
  const lastRun = state.runs.findLast((run) => run.finished) ?? state.runs[0];
  const failed = countTests(lastRun.stages, rule).failed;

  // Bring what was asked for into view, by moving this panel and nothing else.
  useEffect(() => {
    if (request === 0) return;
    const body = bodyRef.current?.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
    const item = target && body?.querySelector<HTMLElement>(`[data-target="${CSS.escape(target)}"]`);
    if (!body || !item) return;
    const top = item.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    body.scrollTo({ top: top - 4, behavior: reduce || state.status === "working" ? "auto" : "smooth" });
    // Only a new request moves the panel, not every change to the session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, target, request]);

  // While a line is being written, keep that line in view.
  const editing = state.blocks.findLast((block) => block.kind === "edit" && block.running);
  const writing =
    editing?.kind === "edit" && state.following && tab === "changes"
      ? { path: editing.path, stage: editing.stage, count: state.files[editing.path][editing.stage] ?? 0 }
      : null;
  const writingPath = writing?.path;
  const writingLine =
    writing && writing.count > 0
      ? visibleDiff(writing.path, rule, state.files[writing.path]).findLastIndex(
          ({ index, line }) =>
            line.kind !== undefined && fullDiff(writing.path, rule)[index].stage === writing.stage,
        )
      : -1;
  useEffect(() => {
    if (!writingPath || writingLine < 0) return;
    const body = bodyRef.current?.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
    const file = body?.querySelector(`[data-target="${CSS.escape(writingPath)}"]`);
    const row = file?.querySelectorAll("[data-kind]")[writingLine];
    if (!body || !row) return;
    const below = row.getBoundingClientRect().bottom + 72 - body.getBoundingClientRect().bottom;
    if (below > 0) body.scrollTop += below;
  }, [writingPath, writingLine]);

  const panel =
    "min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-none px-3 pt-1 pb-6 [mask-image:linear-gradient(transparent,black_6px,black_calc(100%-24px),transparent)] focus-visible:outline-offset-[-2px]";

  return (
    <section
      aria-label="Workspace"
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-[20px] bg-[var(--surface)] shadow-[var(--card)]"
      ref={bodyRef}
    >
      <Tabs
        className="min-h-0 flex-1 gap-0"
        onValueChange={(next) => onOpen(next as Tab)}
        size="medium"
        value={tab}
      >
        <div className="flex h-[52px] shrink-0 items-center justify-between gap-3 px-3 pt-1">
          <TabsList
            className="w-auto gap-0.5 bg-transparent [&>button]:flex-none p-0 shadow-none [--tabs-trigger-height:32px] [--tabs-trigger-padding-inline:12px]"
            indicatorClassName="rounded-[10px] bg-[var(--tint)] shadow-none"
          >
            <TabsTab className="text-[13px]" value="changes">
              Changes
            </TabsTab>
            <TabsTab className="text-[13px]" value="terminal">
              Terminal
            </TabsTab>
            <TabsTab className="text-[13px]" value="tests">
              Tests
              {failed > 0 && (
                <span className="size-1.5 rounded-full bg-[var(--hui-color-foreground-danger-primary)]">
                  <span className="sr-only">{failed} failed</span>
                </span>
              )}
            </TabsTab>
          </TabsList>
          {state.status === "working" && !state.following && (
            <Button onClick={onFollow} size="sm" variant="ghost">
              <LocateFixed aria-hidden="true" />
              Follow agent
            </Button>
          )}
        </div>

        <TabsPanel className={panel} value="changes">
          <div className="flex flex-col gap-1.5">
            {paths.map((path) => (
              <FileDiff key={path} path={path} rule={rule} written={state.files[path]} />
            ))}
          </div>
        </TabsPanel>

        <TabsPanel className={panel} value="terminal">
          <div className="flex flex-col gap-3">
            {state.runs.map((run) => (
              <TerminalOutput
                className="rounded-[14px] border-0 bg-[var(--tint)] shadow-none [&>figcaption]:border-b-0 [&_pre]:pt-0"
                command={TEST_COMMAND}
                data-target={run.id}
                duration={run.finished ? RUN_DURATION : undefined}
                exitCode={
                  run.finished ? (countTests(run.stages, rule).failed > 0 ? 1 : 0) : undefined
                }
                key={run.id}
                lines={terminalLines(run.stages, rule).slice(0, run.shown)}
              />
            ))}
          </div>
        </TabsPanel>

        <TabsPanel className={panel} value="tests">
          <TestResults
            className="rounded-none border-0 bg-transparent shadow-none [&>header]:px-2 [&>header]:pt-1 [&>ul_button]:px-2"
            duration={RUN_DURATION}
            key={lastRun.id}
            suites={testSuites(lastRun.stages, rule)}
            title={TEST_COMMAND}
          />
        </TabsPanel>
      </Tabs>

      <footer className="flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3">
        <p className="text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
          {changes.files} {changes.files === 1 ? "file" : "files"} changed
          <Counts added={changes.added} className="ml-2.5" removed={changes.removed} />
        </p>
        <PublishButton onPublish={onPublish} state={state} />
      </footer>
    </section>
  );
}
