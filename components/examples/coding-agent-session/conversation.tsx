"use client";

import {
  Check,
  CircleAlert,
  FilePen,
  LoaderCircle,
  SquareTerminal,
} from "honestui/icons";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { TextShimmer } from "@/registry/default/animated/text-shimmer";
import { ApprovalCard } from "@/registry/honest-ai/ai/approval-card";
import { ChatMessage, ChatThread } from "@/registry/honest-ai/ai/chat-thread";
import { Checkpoint } from "@/registry/honest-ai/ai/checkpoint";
import { ContextMeter } from "@/registry/honest-ai/ai/context-meter";
import { Markdown } from "@/registry/honest-ai/ai/markdown";
import { PromptBar } from "@/registry/honest-ai/ai/prompt-bar";
import { PromptSuggestions } from "@/registry/honest-ai/ai/prompt-suggestions";
import { ThinkingState, ThinkingStep } from "@/registry/honest-ai/ai/thinking-state";

import { countTests, EXPLORED, RULES, SESSION, visibleDiff, type Rule } from "./data";
import { ruleOf, ruleOptions, suggestionsFor, type Block, type SessionState, type Tab } from "./session";
import { Counts } from "./ui";

/** One thing the agent did. Choosing it shows the result in the workspace. */
function WorkRow({
  icon: Icon,
  label,
  detail,
  running,
  current,
  onOpen,
  children,
}: {
  icon: React.ElementType;
  label: string;
  detail?: string;
  running: boolean;
  current: boolean;
  onOpen: () => void;
  children?: ReactNode;
}) {
  return (
    <button
      aria-current={current || undefined}
      className={cn(
        "-mx-3 flex min-h-9 min-w-0 cursor-pointer items-center gap-2.5 rounded-[10px] px-3 text-left text-sm leading-5 outline-none motion-safe:transition-colors focus-visible:[outline:var(--hui-focus-ring)]",
        current ? "bg-[var(--wash)]" : "hover:bg-[var(--wash)]",
      )}
      onClick={onOpen}
      type="button"
    >
      <span
        aria-hidden="true"
        className="flex size-4 shrink-0 items-center justify-center text-[var(--hui-color-foreground-base-secondary)]"
      >
        {running ? (
          <LoaderCircle className="size-4 motion-safe:animate-spin" strokeWidth={1.5} />
        ) : (
          <Icon className="size-4" strokeWidth={1.5} />
        )}
      </span>
      <span className="min-w-0 truncate text-[var(--hui-color-foreground-base-primary)]">{label}</span>
      {detail && (
        <span className="min-w-0 truncate text-[13px] text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
          {detail}
        </span>
      )}
      <span className="ml-auto shrink-0 pl-2 text-[13px] tabular-nums">{children}</span>
    </button>
  );
}

function TestOutcome({ failed, passed }: { failed: number; passed: number }) {
  return failed > 0 ? (
    <span className="flex items-center gap-1.5 text-[var(--hui-color-foreground-danger-primary)]">
      <CircleAlert aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
      {failed} failed
    </span>
  ) : (
    <span className="flex items-center gap-1.5 text-[var(--hui-color-foreground-success-primary-hover)]">
      <Check aria-hidden="true" className="size-3.5" strokeWidth={2} />
      {passed} passed
    </span>
  );
}

function BlockView({
  block,
  state,
  onAnswer,
  onOpen,
  onRestore,
}: {
  block: Block;
  state: SessionState;
  onAnswer: (rule: Rule) => void;
  onOpen: (tab: Tab, target?: string, block?: string) => void;
  onRestore: () => void;
}) {
  const rule = ruleOf(state);
  const working = state.status === "working";

  switch (block.kind) {
    case "user":
      return (
        <ChatMessage author="You" className="[&>div]:bg-[var(--wash)]" role="user">
          {block.text}
        </ChatMessage>
      );
    case "explored":
      return (
        <ThinkingState defaultOpen={false} label="Read the pricing code for 18 seconds" status="done">
          {EXPLORED.map((item) => (
            <ThinkingStep detail={item.detail} detailIsCode key={item.detail}>
              {item.label}
            </ThinkingStep>
          ))}
        </ThinkingState>
      );
    case "text":
      return (
        <div className="honest-prose text-[var(--hui-color-foreground-base-primary)]">
          <Markdown isStreaming={block.streaming && working}>{block.text}</Markdown>
        </div>
      );
    case "edit": {
      const written = state.files[block.path] ?? {};
      const only = { [block.stage]: written[block.stage] };
      const lines = visibleDiff(block.path, rule, only);
      return (
        <WorkRow
          current={state.view.block === block.id}
          detail={block.path.split("/").at(-1)}
          icon={FilePen}
          label={block.running ? block.label.now : block.label.done}
          onOpen={() => onOpen("changes", block.path, block.id)}
          running={Boolean(block.running) && working}
        >
          <Counts
            added={lines.filter(({ line }) => line.kind === "added").length}
            removed={lines.filter(({ line }) => line.kind === "removed").length}
          />
        </WorkRow>
      );
    }
    case "run": {
      const run = state.runs.find(({ id }) => id === block.run);
      if (!run) return null;
      return (
        <WorkRow
          current={state.view.block === block.id}
          icon={SquareTerminal}
          label={run.finished ? "Ran the pricing tests" : "Running the pricing tests"}
          onOpen={() => onOpen("terminal", run.id, block.id)}
          running={Boolean(block.running) && working}
        >
          {run.finished && <TestOutcome {...countTests(run.stages, rule)} />}
        </WorkRow>
      );
    }
    case "question":
      return (
        <ApprovalCard
          className="rounded-[18px] border-0 shadow-[var(--lift)]"
          key={state.attempt}
          labels={{
            send: "Continue",
            sending: "Continuing…",
            incompleteSingle: "Choose one to continue.",
            submitted: state.rule ? RULES[state.rule].sent : "Answer sent.",
          }}
          onSubmit={(answers) => onAnswer(answers.rule.selected[0] as Rule)}
          questions={[
            {
              id: "rule",
              prompt: SESSION.question,
              type: "single",
              required: true,
              options: ruleOptions,
            },
          ]}
        />
      );
    case "checkpoint":
      return (
        <Checkpoint
          label="Before the fix"
          labels={{ confirm: "Undo everything after this?" }}
          onRestore={onRestore}
        />
      );
  }
}

const isWork = (block: Block | undefined) => block?.kind === "edit" || block?.kind === "run";

export function Conversation({
  state,
  onAnswer,
  onOpen,
  onRestore,
  onSend,
  onStop,
}: {
  state: SessionState;
  onAnswer: (rule: Rule) => void;
  onOpen: (tab: Tab, target?: string, block?: string) => void;
  onRestore: () => void;
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const working = state.status === "working";
  const suggestions = suggestionsFor(state);

  // Work rows that follow each other sit together.
  const groups: Block[][] = [];
  for (const block of state.blocks) {
    const last = groups.at(-1);
    if (last && isWork(block) && isWork(last[0])) last.push(block);
    else groups.push([block]);
  }

  return (
    <ChatThread
      className="rounded-none border-0 bg-transparent shadow-none [&>[data-slot=chat-thread-footer]]:p-0 [&>[role=log]]:rounded-none [&>[role=log]]:px-5 [&>[role=log]]:[mask-image:linear-gradient(transparent,black_20px,black_calc(100%-28px),transparent)] [&>[role=log]]:pt-5 [&>[role=log]]:pb-8 sm:[&>[role=log]]:px-8"
      footer={
        <div className="mx-auto flex w-full max-w-[640px] flex-col gap-3 px-5 pb-4 sm:max-w-[664px] sm:px-8">
          {suggestions.length > 0 && (
            <PromptSuggestions
              className="[&_button]:border-0 [&_button]:bg-[var(--surface)] [&_button]:text-[13px] [&_button]:shadow-[var(--lift)]"
              onSelect={(suggestion) => onSend(suggestion.prompt)}
              suggestions={suggestions}
            />
          )}
          <PromptBar
            actions={
              <ContextMeter
                limit={200_000}
                parts={[
                  { label: "Instructions", tokens: 6_200 },
                  { label: "Files", tokens: 9_800 },
                  { label: "Conversation", tokens: state.tokens - 16_000 },
                ]}
                used={state.tokens}
              />
            }
            className="[&>[data-slot=prompt-bar-field]]:border-0 [&>[data-slot=prompt-bar-field]]:bg-[var(--surface)] [&>[data-slot=prompt-bar-field]:not(:focus-within)]:shadow-[var(--lift)]"
            onStop={working ? onStop : undefined}
            onSubmit={({ text }) => onSend(text)}
            placeholder="Ask for a change"
          />
        </div>
      }
      label="Session"
    >
      <div className="mx-auto mt-auto flex w-full max-w-[600px] flex-col gap-5 lg:mt-0">
        {groups.map((group) => (
          <div
            className="flex min-w-0 flex-col gap-0.5 motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:starting:translate-y-1 motion-safe:starting:opacity-0"
            key={group[0].id}
          >
            {group.map((block) => (
              <BlockView
                block={block}
                key={block.id}
                onAnswer={onAnswer}
                onOpen={onOpen}
                onRestore={onRestore}
                state={state}
              />
            ))}
          </div>
        ))}
        {working && state.activity && (
          <p className="text-sm leading-5">
            <TextShimmer duration={1.6}>{state.activity}</TextShimmer>
          </p>
        )}
        {state.status === "stopped" && (
          <p className="text-sm leading-5 text-[var(--hui-color-foreground-base-secondary)]">
            Stopped. The changes so far are kept.
          </p>
        )}
      </div>
    </ChatThread>
  );
}
