"use client";

import * as React from "react";

import { Button } from "@/registry/default/ui/button";
import { ChatMessage } from "@/registry/honest-ai/ai/chat-thread";
import { MessageScroller } from "@/registry/honest-ai/ai/message-scroller";

// Sample conversation. A timer adds the reply a few words at a time. No model is called.
const question = "How does a browser find the address of a website?";
const replyWords =
  "The browser checks its own cache first. If the address is not there, it asks the operating system, which keeps a cache of its own. When neither has an answer, the question goes to a resolver, usually run by your internet provider. The resolver asks a root server, which points to the servers for the top-level domain. Those point to the domain's own servers, which hold the address. The resolver keeps the answer until its time to live runs out, so the next visit skips most of these steps. Scroll up while this reply grows, and the view stays where you put it. Return to the end to follow it again.".split(
    " ",
  );
const WORDS_PER_TICK = 2;
const OPENING_WORDS = 24;

export default function MessageScrollerStreaming() {
  const [count, setCount] = React.useState(OPENING_WORDS);
  const [isRunning, setIsRunning] = React.useState(false);
  const [isFollowing, setIsFollowing] = React.useState(true);
  const viewportRef = React.useRef<HTMLElement>(null);
  const isComplete = count >= replyWords.length;
  const isStreaming = isRunning && !isComplete;

  React.useEffect(() => {
    if (!isStreaming) return;
    const timer = window.setTimeout(() => setCount((current) => current + WORDS_PER_TICK), 120);
    return () => window.clearTimeout(timer);
  }, [count, isStreaming]);

  function jumpToLatest() {
    const viewport = viewportRef.current;
    viewport?.scrollTo({ top: viewport.scrollHeight });
    viewport?.focus();
  }

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col gap-[var(--hui-space-4)]">
      <MessageScroller
        label="Conversation about addresses"
        busy={isStreaming}
        onFollowChange={setIsFollowing}
        viewportRef={viewportRef}
        className="h-56 rounded-[var(--hui-radius-4)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)]"
        contentClassName="flex flex-col gap-[var(--hui-space-5)] p-[var(--hui-space-5)]"
      >
        <ChatMessage role="user" author="You">
          {question}
        </ChatMessage>
        <ChatMessage role="assistant" author="Assistant" hideAuthor>
          {replyWords.slice(0, count).join(" ")}
        </ChatMessage>
      </MessageScroller>
      <div className="flex flex-wrap items-center gap-[var(--hui-space-2)]">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setCount(OPENING_WORDS);
            setIsRunning(true);
          }}
        >
          {isRunning ? "Start again" : "Continue the reply"}
        </Button>
        <Button variant="ghost" size="sm" disabled={isFollowing} onClick={jumpToLatest}>
          Jump to latest
        </Button>
      </div>
    </div>
  );
}
