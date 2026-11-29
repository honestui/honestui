"use client";

import { GitBranch, Moon, Sun } from "honestui/icons";
import { useTheme } from "next-themes";
import { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Toggle, ToggleGroup } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import { Conversation } from "./conversation";
import { SESSION } from "./data";
import type { SessionState, Tab } from "./session";
import { useSession } from "./use-session";
import { Workspace } from "./workspace";

const STATUS: Record<SessionState["status"], { label: string; dot: string }> = {
  waiting: { label: "Needs your answer", dot: "bg-[#3e63dd] dark:bg-[#7590f2]" },
  working: {
    label: "Working",
    dot: "bg-[var(--hui-color-foreground-base-primary)] motion-safe:animate-pulse",
  },
  stopped: { label: "Stopped", dot: "bg-[var(--hui-color-foreground-base-tertiary)]" },
  done: { label: "Ready to review", dot: "bg-[#2b9a66] dark:bg-[#3dd68c]" },
};

function Mark() {
  return (
    <svg aria-hidden="true" className="size-5 shrink-0" fill="none" viewBox="0 0 20 20">
      <path
        d="M10 1.5a8.5 8.5 0 1 1-8.5 8.5h3.6A4.9 4.9 0 1 0 10 5.1V1.5Z"
        fill="currentColor"
      />
      <circle cx="10" cy="10" fill="currentColor" r="1.9" />
    </svg>
  );
}

export function CodingAgentSession() {
  const { setTheme } = useTheme();
  const { state, answer, stop, send, restore, open, followAgent, publish } = useSession();
  // Narrow screens show one side at a time.
  const [pane, setPane] = useState<"session" | "workspace">("session");
  const status = STATUS[state.status];

  const openFromSession = (tab: Tab, target?: string, block?: string) => {
    open(tab, target, block);
    setPane("workspace");
  };

  return (
    <div
      className="flex h-dvh flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased [--canvas:#f6f6f7] [--gutter:#707070] [--surface:#ffffff] [--tint-hover:#f0f0f1] [--tint:#f6f6f7] [--wash:#ebebed] [font-family:var(--hui-font-body)] [--card:0_0_0_0.5px_rgb(0_0_0/0.05),0_1px_2px_rgb(0_0_0/0.03),0_16px_32px_-24px_rgb(0_0_0/0.12)] [--lift:0_0_0_0.5px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-16px_rgb(0_0_0/0.14)] [--hui-color-background-base-primary:var(--surface)] [--hui-color-background-field:var(--surface)] dark:[--canvas:#0d0d0e] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.07)] dark:[--gutter:#8a8a8a] dark:[--lift:inset_0_0_0_0.5px_rgb(255_255_255/0.1)] dark:[--surface:#161617] dark:[--tint-hover:#252527] dark:[--tint:#1e1e20] dark:[--wash:#202022]"
      data-example="coding-agent-session"
    >
      <header className="flex h-16 shrink-0 items-center gap-3 px-4 sm:px-5">
        <Mark />
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-sm leading-5 font-medium tracking-[-0.008em]" data-slot="page-heading">
            {SESSION.title}
          </h1>
          <p className="hidden min-w-0 items-center gap-1.5 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] xl:flex">
            <GitBranch aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={1.75} />
            <span className="truncate">
              {SESSION.repository} <span aria-hidden="true">·</span> {SESSION.branch}
            </span>
          </p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <p
            className="mr-2 flex items-center gap-2 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
            role="status"
          >
            <span aria-hidden="true" className={cn("size-2 rounded-full", status.dot)} />
            <span className="max-sm:sr-only">{status.label}</span>
          </p>
          <Button
            aria-label="Toggle color theme"
            onClick={() =>
              setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")
            }
            size="icon"
            variant="ghost"
          >
            <Sun aria-hidden="true" className="dark:hidden" />
            <Moon aria-hidden="true" className="hidden dark:block" />
          </Button>
          <Avatar className="ml-1" color="indigo" shape="full" size="3" variant="soft">
            <AvatarFallback>CL</AvatarFallback>
          </Avatar>
        </div>
      </header>

      <div className="px-4 pb-2 lg:hidden">
        <ToggleGroup
          aria-label="View"
          className="w-full border-0 bg-[var(--wash)] shadow-none [&>*]:flex-1"
          onValueChange={(next: string[]) => {
            if (next[0]) setPane(next[0] as typeof pane);
          }}
          value={[pane]}
        >
          <Toggle value="session">Session</Toggle>
          <Toggle value="workspace">Workspace</Toggle>
        </ToggleGroup>
      </div>

      <main className="grid min-h-0 flex-1 lg:grid-cols-[minmax(400px,0.86fr)_minmax(0,1fr)]">
        <div className={cn("min-h-0 min-w-0", pane !== "session" && "max-lg:hidden")}>
          <Conversation
            onAnswer={answer}
            onOpen={openFromSession}
            onRestore={restore}
            onSend={send}
            onStop={stop}
            state={state}
          />
        </div>
        <div
          className={cn(
            "min-h-0 min-w-0 px-3 pb-3 lg:pl-0",
            pane !== "workspace" && "max-lg:hidden",
          )}
        >
          <Workspace onFollow={followAgent} onOpen={open} onPublish={publish} state={state} />
        </div>
      </main>
    </div>
  );
}
