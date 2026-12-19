"use client";

import * as React from "react";
import { playgroundImages, playgroundImageOptions } from "@/lib/ai/playground-images";
import {
  Check as CheckIcon,
  Copy as CopyIcon,
  ChevronDown,
  History as HistoryIcon,
  Plus as PlusIcon,
  RotateCcw as RotateCcwIcon,
} from "honestui/icons";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/default/ui/alert";
import { Button } from "@/registry/default/ui/button";
import {
  Menu,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/registry/default/ui/menu";
import type { HostedPlaygroundModel, PlaygroundProvider } from "@/lib/ai/playground-provider";
import { cn } from "@/lib/utils";
import { ChatMessage } from "@/registry/honest-ai/ai/chat-thread";
import { ContextMeter } from "@/registry/honest-ai/ai/context-meter";
import { MessageScroller } from "@/registry/honest-ai/ai/message-scroller";
import { PromptBar } from "@/registry/honest-ai/ai/prompt-bar";
import { LoadingState } from "@/registry/honest-ai/ai/loading-state";
import { IntelligentImageContext, MapServicesContext, honestChatLibrary, generateIntelligentPrompt } from "@/registry/honest-ai/generative";
import {
  AssistantResponse,
  UserMessageContent,
  ChatProvider,
  replyText,
  replyBlocks,
  ArtifactPortalTarget,
  PendingArtifactEdits,
  useArtifactEditCleanup,
  useThread,
  useThreadList,
} from "@/registry/honest-ai/generative/chat";
import { useChatStore } from "@/registry/honest-ai/generative/runtime/headless/store/ChatContext";
import { DetailedViewContext } from "@/registry/honest-ai/generative/runtime/headless/store/DetailedViewContext";
import { peekArtifactEdits, replyBegan, settleArtifactEdits } from "@/registry/honest-ai/generative/renderers/artifact";
import { beforePayload, readEdits, withoutEdits } from "@/registry/honest-ai/generative/user-message";
import { noteStopped, takeStopped } from "@/registry/honest-ai/generative/renderers/shared";

import { createHostedLLM } from "./hosted";
import { playgroundMapServices } from "./maps";
import { ModelIcon } from "./model-icon";
import { PlaygroundHome } from "./playground-home";
import { ReplySource } from "./reply-source";
import { PlaygroundStarters } from "./starters";
import {
  CONTEXT_TOKENS,
  OLLAMA_URL,
  createOllamaLLM,
  listOllamaModels,
  type OllamaModel,
} from "./ollama";

const OLLAMA_HOST = new URL(OLLAMA_URL).host;
const MODEL_STORAGE_KEY = "honest-ai:playground-model";
const ORIGINS_HELP_URL =
  "https://docs.ollama.com/faq#how-can-i-allow-additional-web-origins-to-access-ollama";

/** Messages and the composer share one reading column. */
const column = "mx-auto w-full max-w-3xl";

// Keep the control and its result together when they fit in the reading
// area. Never move a track under a pointing finger or scroll the whole page.
function revealFocusedAnswer(event: React.SyntheticEvent<HTMLElement>) {
  if (!(event.target instanceof Element)) return;
  const target = event.type === "click" ? event.target.closest("button") : event.target;
  if (!target || (event.type !== "click" && !target.matches(":focus-visible"))) return;
  const answer = target.closest<HTMLElement>('[data-slot="intelligent-ui"]');
  if (!answer) return;
  const viewport = event.currentTarget;
  const bounds = viewport.getBoundingClientRect();
  const rect = answer.getBoundingClientRect();
  const focus = rect.height <= bounds.height - 32 ? rect : target.getBoundingClientRect();
  const delta = Math.min(0, focus.top - bounds.top - 16) || Math.max(0, focus.bottom - bounds.bottom + 16);
  if (delta) viewport.scrollBy({ top: delta, behavior: "instant" });
}

type Connection =
  | { status: "checking" }
  | { status: "unreachable" }
  | { status: "ready"; models: OllamaModel[] };

function useOllamaModels() {
  const [connection, setConnection] = React.useState<Connection>({
    status: "checking",
  });
  const [attempt, setAttempt] = React.useState(0);

  React.useEffect(() => {
    const controller = new AbortController();
    listOllamaModels(controller.signal)
      .then((models) => setConnection({ status: "ready", models }))
      .catch(() => {
        if (!controller.signal.aborted)
          setConnection({ status: "unreachable" });
      });
    return () => controller.abort();
  }, [attempt]);

  /** Checks again in the background, keeping the current models on screen. */
  const refresh = React.useCallback(
    () => setAttempt((current) => current + 1),
    [],
  );
  const recheck = React.useCallback(() => {
    setConnection({ status: "checking" });
    refresh();
  }, [refresh]);

  return { connection, recheck, refresh };
}

function readStoredModel() {
  try {
    return window.localStorage.getItem(MODEL_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeModel(model: string) {
  try {
    window.localStorage.setItem(MODEL_STORAGE_KEY, model);
  } catch {
    // Storage can be blocked. The choice then lasts until the page reloads.
  }
}

/** Ollama accepts these origins without `OLLAMA_ORIGINS`. */
function isLocalOrigin() {
  return ["localhost", "127.0.0.1", "0.0.0.0"].includes(
    window.location.hostname,
  );
}

const code =
  "rounded-sm bg-muted px-1 py-0.5 font-mono text-xs text-foreground";

function ConnectionNotice({
  connection,
  onRecheck,
}: {
  connection: Connection;
  onRecheck: () => void;
}) {
  if (connection.status === "checking") return null;

  const noModel = connection.status === "ready";
  return (
    <div
      role="alert"
      className="@container/connection flex min-w-0 flex-wrap items-start justify-between gap-x-2 gap-y-1 px-1 text-start text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
    >
      <details className="group/setup min-w-0 flex-1 basis-[13rem]">
        <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-sm outline-none hover:text-foreground focus-visible:[outline:var(--hui-focus-ring)] [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[var(--hui-attention-9)]" />
          <span className="[overflow-wrap:anywhere]">
            {noModel ? "Ollama has no chat model installed" : `Can’t reach Ollama at ${OLLAMA_HOST}`}
          </span>
          <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 group-open/setup:rotate-180" />
        </summary>
        <div className="grid min-w-0 gap-2 pt-1 ps-3.5 [&_p]:m-0 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">
          {noModel ? (
            <p>
              Run <code className={code}>ollama pull</code> with a model from the{" "}
              <a href="https://ollama.com/library">Ollama library</a>, then check again.
            </p>
          ) : isLocalOrigin() ? (
            <p>
              Start the Ollama app or run <code className={code}>ollama serve</code> in a terminal, then check again.
            </p>
          ) : (
            <>
              <p>
                This page talks to Ollama on your computer. To let it accept requests from this site, quit Ollama and restart it with this command.
              </p>
              <pre className="m-0 rounded-md bg-muted p-2 font-mono text-xs whitespace-pre-wrap text-foreground [overflow-wrap:anywhere]">
                OLLAMA_ORIGINS={window.location.origin} ollama serve
              </pre>
              <p>
                Your browser may ask for permission to connect to apps on your device.{" "}
                <a href={ORIGINS_HELP_URL}>Setting origins for the Ollama app</a>
              </p>
            </>
          )}
        </div>
      </details>
      <Button
        variant="ghost"
        size="sm"
        aria-label="Check again"
        title="Check again"
        className="-me-1 h-8 shrink-0 gap-1.5 px-2 text-[13px]"
        onClick={onRecheck}
      >
        <RotateCcwIcon aria-hidden="true" className="size-3.5" />
        <span className="@max-[24rem]/connection:sr-only">Check again</span>
        <span aria-hidden="true" className="@max-[21rem]/connection:hidden @min-[24rem]/connection:hidden">Retry</span>
      </Button>
    </div>
  );
}

const COPIED_MILLISECONDS = 2000;

/** Keep copying prose and inspecting generated code independent. */
function ReplyActions({
  content,
  onRegenerate,
}: {
  content: string;
  /** Omitted when the reply cannot be regenerated. */
  onRegenerate?: () => void;
}) {
  const text = React.useMemo(() => replyText(content), [content]);
  const programs = React.useMemo(() => replyBlocks(content), [content]);
  const [copyState, setCopyState] = React.useState<
    "idle" | "copied" | "failed"
  >("idle");
  const resetTimer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(
      () => setCopyState("idle"),
      COPIED_MILLISECONDS,
    );
  };

  return (
    <div
      data-slot="reply-actions"
      className="flex min-w-0 flex-wrap items-center gap-0.5 text-[var(--hui-color-foreground-base-secondary)] [&>button]:text-inherit [&>button]:hover:text-foreground [&_svg]:size-4"
    >
      {text && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Copy text"
          title="Copy text"
          onClick={() => void copy()}
        >
          {copyState === "copied" ? (
            <CheckIcon aria-hidden="true" />
          ) : (
            <CopyIcon aria-hidden="true" />
          )}
        </Button>
      )}
      {onRegenerate && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Regenerate reply"
          title="Regenerate reply"
          onClick={onRegenerate}
        >
          <RotateCcwIcon aria-hidden="true" />
        </Button>
      )}
      {programs.length > 0 && <ReplySource programs={programs} />}
      <span role="status" className="ms-1 text-xs">
        {copyState === "copied"
          ? "Copied"
          : copyState === "failed"
            ? "Copy failed. Select the text to copy it."
            : ""}
      </span>
    </div>
  );
}

function Conversation({
  connection,
  onRecheck,
  onReplyFailed,
  model,
  onModelChange,
  context,
  onThreadChange,
  footnote,
}: {
  connection: Connection;
  onRecheck: () => void;
  onReplyFailed?: () => void;
  model: string | undefined;
  onModelChange?: (model: string) => void;
  /** Token counts the model reported for this conversation. Omitted until it reports them. */
  context?: { used: number; limit: number; countedBy: string };
  /** Called when the person leaves the conversation for another one. */
  onThreadChange?: () => void;
  /** A line under the composer, such as where messages are sent. */
  footnote?: React.ReactNode;
}) {
  const thread = useThread();
  const threads = useThreadList();
  const store = useChatStore();
  const detailedViews = React.useContext(DetailedViewContext);
  useArtifactEditCleanup();
  // An empty answer's notice holds the thread length then, and hides once
  // the conversation moves on (another send, or a follow-up that got a reply).
  const [noReplyAt, setNoReplyAt] = React.useState<number | null>(null);
  const noReply = noReplyAt !== null && noReplyAt === thread.messages.length;
  const [prompt, setPrompt] = React.useState("");

  const models = connection.status === "ready" ? connection.models : [];
  const canChat = model !== undefined;
  const needsNotice =
    connection.status === "unreachable" ||
    (connection.status === "ready" && models.length === 0);

  const visibleMessages = thread.messages.filter(
    (message) => message.role === "user" || message.role === "assistant",
  );
  const lastMessage = visibleMessages.at(-1);
  const isWaitingForFirstToken =
    thread.isRunning && lastMessage?.role === "user";

  /**
   * Sends `text` with any artifact edits the reader saved. With `regenerate`,
   * re-sends a stored message as it was, and `restore` is the thread to bring
   * back (the earlier reply included) if no new reply begins.
   */
  const send = (
    text: string,
    regenerate?: { stored: string; restore: typeof thread.messages },
  ) => {
    const before = regenerate?.restore ?? store.getState().messages;
    // Edits go with this message and stay pending (with their chip) until a
    // reply begins. A re-sent message keeps its own edits, less any to an
    // artifact edited again since, which go fresh, so none is sent twice.
    const edits = peekArtifactEdits(detailedViews, store.getState().selectedThreadId);
    const pendingTitles = new Set(
      readEdits(edits.text.trimStart()).edits.map((edit) => edit.title),
    );
    // Edits go before a stored follow-up's form payload, which stays last.
    const content = regenerate
      ? beforePayload(withoutEdits(regenerate.stored, pendingTitles), edits.text)
      : text + edits.text;
    const sentAt = store.getState().messages.length;
    const threadAtSend = store.getState().selectedThreadId;
    void thread.processMessage({ role: "user", content }).then(() => {
      const state = store.getState();
      const failed = state.threadError !== null;
      // Text, a tool call or a tool's result: the model got the message.
      const reached = replyBegan(state.messages.slice(sentAt));
      // If another conversation is showing now, this one's state is not undone into it.
      if (threadAtSend !== null && state.selectedThreadId !== threadAtSend) return;
      if (reached) settleArtifactEdits(detailedViews, edits);
      // A turn with no reply (failed, stopped, or an empty answer) leaves the
      // thread, so retrying never sends it twice. A partial reply stays,
      // since the reader has read it.
      if (!reached) thread.setMessages(before);
      // An empty answer has no error to show, so say what happened.
      // Stop is the reader's choice, recorded per chat, so it isn't reported.
      const wasStopped = takeStopped(store);
      setNoReplyAt(!reached && !failed && !wasStopped ? store.getState().messages.length : null);
      // A new message goes back in the composer for another try; a
      // regenerated one is still in the thread, where Regenerate retries it.
      setPrompt(!reached && !regenerate ? text : "");
      if (failed) onReplyFailed?.();
    });
  };

  /** Drops the newest reply and asks again; the old reply returns if the new one never starts. */
  const regenerate = () => {
    const asked = thread.messages.findLastIndex(
      (message) => message.role === "user",
    );
    const question = thread.messages[asked];
    if (typeof question?.content !== "string") return;
    const restore = thread.messages;
    thread.setMessages(thread.messages.slice(0, asked));
    send(readEdits(question.content).text, { stored: question.content, restore });
  };

  const isEmpty = visibleMessages.length === 0 && !thread.isLoadingMessages;

  const usePrompt = (suggestion: string) => {
    setPrompt((draft) => draft.trim() ? `${draft.trimEnd()}\n${suggestion}` : suggestion);
  };

  const composer = (
    <div className="grid min-w-0 gap-2">
      {thread.threadError && connection.status !== "unreachable" && (
        <Alert role="alert" variant="error" className="text-left">
          <AlertTitle>The reply didn’t finish</AlertTitle>
          <AlertDescription>
            <p>{thread.threadError.message}</p>
            {/* Only true when the composer was refilled. */}
            {prompt.trim() && <p>Your message is preserved in the box below.</p>}
          </AlertDescription>
        </Alert>
      )}
      {noReply && (
        <Alert role="alert" className="text-left">
          <AlertTitle>No reply came back</AlertTitle>
          <AlertDescription>
            <p>Your message is in the box below. Try sending it again.</p>
          </AlertDescription>
        </Alert>
      )}
      <PendingArtifactEdits />
      <PromptBar
        // Quieter than the bar's default edge, and a step above the generated
        // cards' so the input still reads as a field. The accent border on
        // focus is the bar's own and still applies.
        // Send is a circle here, beside the meter's ring. It is the last control.
        className="[&_[data-slot=prompt-bar-actions]>button:last-child]:rounded-full [&>[data-slot=prompt-bar-field]:not(:focus-within)]:border-foreground/14"
        value={prompt}
        onValueChange={setPrompt}
        placeholder={canChat
          ? (isEmpty ? "Ask for a chart, form or calculator…" : "Ask a follow-up…")
          : connection.status === "checking" ? "Checking for models…" : "Connect a model to chat"}
        disabled={!canChat || thread.isRunning || thread.isLoadingMessages}
        models={models.map((item) => ({
          id: item.name,
          label: item.name,
          icon: <ModelIcon model={item.name} />,
          description: item.parameterSize,
        }))}
        model={model}
        onModelChange={onModelChange}
        onStop={
          thread.isRunning
            ? () => {
                noteStopped(store);
                thread.cancelMessage();
              }
            : undefined
        }
        onSubmit={({ text }) => send(text)}
        actions={
          isEmpty && canChat ? (
            <PlaygroundStarters onPick={usePrompt} />
          ) : context && (
            <ContextMeter
              used={context.used}
              limit={context.limit}
              // The number keeps the ring from reading as a spinner.
              showPercent
              note={`Counted by ${context.countedBy} after the last reply. It includes the playground’s instructions to the model.`}
            />
          )
        }
      />
      {needsNotice && <ConnectionNotice connection={connection} onRecheck={onRecheck} />}
    </div>
  );

  return (
    <div
      data-slot="playground"
      data-hui-ai=""
      // Fills what the docs header leaves of the window.
      className="@container relative flex h-[calc(100dvh-var(--docs-header))] min-h-0 flex-col"
    >
      <h1 className="sr-only">Playground</h1>
      {/*
        Thread controls. Where the panel is wide enough they float in the
        gutter beside the message column, so messages scroll to the top edge
        and never pass under them. Narrower, they take a row of their own.
      */}
      {/* With an artifact open, the panel takes the gutter the controls float
          in, so they take a row of their own above the conversation and panel. */}
      <div
        data-slot="thread-controls"
        className="flex min-h-8 items-center justify-end gap-2 px-4 pt-3 empty:hidden sm:px-6 @5xl:absolute @5xl:top-5 @5xl:right-6 @5xl:z-10 @5xl:p-0 @5xl:[[data-slot=playground]:has([data-slot=artifact-target]>:not([hidden]))_&]:static @5xl:[[data-slot=playground]:has([data-slot=artifact-target]>:not([hidden]))_&]:px-6 @5xl:[[data-slot=playground]:has([data-slot=artifact-target]>:not([hidden]))_&]:pt-3"
      >
        {threads.threads.length > 0 && (
          <Menu>
            <MenuTrigger
              disabled={thread.isRunning}
              render={
                <Button
                  variant="secondary"
                  size="icon"
                  className="size-8 shrink-0"
                  aria-label="Conversation history"
                  title="Conversation history"
                />
              }
            >
              <HistoryIcon aria-hidden="true" />
            </MenuTrigger>
            <MenuPopup align="end" className="max-w-72 min-w-48">
              <MenuRadioGroup
                value={threads.selectedThreadId ?? ""}
                onValueChange={(value) => {
                  onThreadChange?.();
                  threads.selectThread(String(value));
                }}
              >
                {threads.threads.map((item) => (
                  <MenuRadioItem key={item.id} value={item.id} closeOnClick>
                    <span className="block min-w-0 truncate">{item.title}</span>
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuPopup>
          </Menu>
        )}
        {visibleMessages.length > 0 && (
          <Button
            variant="secondary"
            size="icon"
            className="size-8 shrink-0"
            aria-label="New chat"
            title="New chat"
            disabled={thread.isRunning}
            onClick={() => {
              onThreadChange?.();
              threads.switchToNewThread();
            }}
          >
            <PlusIcon aria-hidden="true" />
          </Button>
        )}
      </div>

      {isEmpty ? (
        <PlaygroundHome
          composer={composer}
          canChat={canChat}
          onUsePrompt={usePrompt}
          footnote={footnote}
        />
      ) : (
        <div className="flex min-h-0 flex-1">
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <MessageScroller
            key={threads.selectedThreadId ?? "new"}
            label="Playground conversation"
            navigation="rail"
            busy={thread.isRunning || thread.isLoadingMessages}
            className="flex-1"
            viewportClassName="no-scrollbar relative scroll-py-4"
            viewportProps={{
              onFocusCapture: revealFocusedAnswer,
              onKeyDownCapture: revealFocusedAnswer,
              onClick: revealFocusedAnswer,
            }}
            // With floating controls, the first message starts below the docs header.
            contentClassName="flex min-h-full flex-col gap-[var(--hui-space-5)] p-[var(--hui-space-5)] @5xl:pt-14 @5xl:[[data-slot=playground]:has([data-slot=artifact-target]>:not([hidden]))_&]:pt-[var(--hui-space-5)]"
          >
            {[
              ...visibleMessages.map((message) => (
                <ChatMessage
                  key={message.id}
                  data-slot="message"
                  data-from={message.role}
                  className={column}
                  role={message.role === "user" ? "user" : "assistant"}
                  author={message.role === "user" ? "You" : "Assistant"}
                  hideAuthor
                >
                  {message.role === "assistant" ? (
                    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
                      <div data-slot="message-content">
                        <AssistantResponse
                          message={message}
                          messages={thread.messages}
                          streaming={
                            thread.isRunning && message === lastMessage
                          }
                        />
                      </div>
                      {typeof message.content === "string" &&
                        !(thread.isRunning && message === lastMessage) && (
                          <ReplyActions
                            content={message.content}
                            onRegenerate={
                              message === lastMessage &&
                              canChat &&
                              !thread.isRunning
                                ? regenerate
                                : undefined
                            }
                          />
                        )}
                    </div>
                  ) : (
                    <div data-slot="message-content">
                      <UserMessageContent content={typeof message.content === "string" ? message.content : ""} />
                    </div>
                  )}
                </ChatMessage>
              )),
              ...(isWaitingForFirstToken
                ? [
                    <div key="waiting" className={column}>
                      <LoadingState
                        label={`Waiting for ${model}`}
                      />
                    </div>,
                  ]
                : []),
            ]}
          </MessageScroller>
          <div className="relative z-10 shrink-0 px-[var(--hui-space-3)] pb-[calc(var(--docs-notch)+var(--hui-space-3))] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-4 before:bg-gradient-to-t before:from-background before:to-transparent">
            <div className={cn(column, "grid gap-2")}>
              {composer}
              {footnote}
            </div>
          </div>
        </div>
        {/*
          An open Artifact's panel. Wide, it sits beside the conversation and
          the message column narrows; narrow, it covers the conversation until
          closed.
        */}
        <ArtifactPortalTarget className="fixed inset-0 z-[var(--hui-z-index-portal)] flex bg-[var(--hui-color-background-base-primary)] p-2 sm:p-3 @5xl:static @5xl:z-auto @5xl:w-[min(44rem,46%)] @5xl:shrink-0 @5xl:bg-transparent @5xl:ps-0 @5xl:pt-2 @5xl:pb-[calc(var(--docs-notch)+var(--hui-space-3))]" />
        </div>
      )}
    </div>
  );
}

/** Replies come from the visitor's own Ollama, straight from the browser. */
function OllamaPlayground() {
  const { connection, recheck, refresh } = useOllamaModels();
  const [chosenModel, setChosenModel] = React.useState<string | null>(null);
  // Unknown until a reply ends, and again after anything that changes the count.
  const [contextUsed, setContextUsed] = React.useState<number | null>(null);

  const models = connection.status === "ready" ? connection.models : [];
  const preferred =
    chosenModel ?? (models.length > 0 ? readStoredModel() : null);
  const model = (models.find((item) => item.name === preferred) ?? models.at(0))
    ?.name;

  const llm = React.useMemo(
    () =>
      createOllamaLLM({
        // Sending is disabled until a model is known.
        model: model ?? "",
        systemPrompt: generateIntelligentPrompt(honestChatLibrary.toSpec(), playgroundImageOptions),
        onContextUsed: setContextUsed,
      }),
    [model],
  );

  return (
    <ChatProvider llm={llm}>
      <Conversation
        connection={connection}
        onRecheck={recheck}
        // The failure may mean Ollama stopped, so the connection is checked again.
        onReplyFailed={refresh}
        model={model}
        onModelChange={(next) => {
          setChosenModel(next);
          storeModel(next);
          // Each model counts tokens its own way.
          setContextUsed(null);
        }}
        context={
          contextUsed === null
            ? undefined
            : {
                used: contextUsed,
                limit: CONTEXT_TOKENS,
                countedBy: "Ollama",
              }
        }
        onThreadChange={() => setContextUsed(null)}
      />
    </ChatProvider>
  );
}

/** Replies come from this site's server, which holds the model credentials. */
function HostedPlayground({
  model: initialModel,
  contextTokens,
  models,
}: {
  model: string;
  /** The model's context window. Without it there is no meter. */
  contextTokens?: number;
  models?: HostedPlaygroundModel[];
}) {
  const [model, setModel] = React.useState(initialModel);
  const selected = models?.find((item) => item.model === model);
  const contextLimit = selected?.contextTokens ?? (model === initialModel ? contextTokens : undefined);
  const [contextUsed, setContextUsed] = React.useState<number | null>(null);
  const llm = React.useMemo(
    () => createHostedLLM({ model, onContextUsed: setContextUsed }),
    [model],
  );
  const connection = React.useMemo<Connection>(
    () => ({ status: "ready", models: models?.map((item) => ({ name: item.model })) ?? [{ name: initialModel }] }),
    [models, initialModel],
  );
  return (
    <ChatProvider llm={llm}>
      <Conversation
        connection={connection}
        // The server is always the same one, so there is nothing to check again.
        onRecheck={() => {}}
        model={model}
        onModelChange={(nextModel) => {
          setModel(nextModel);
          setContextUsed(null);
        }}
        context={
          contextUsed === null || contextLimit === undefined
            ? undefined
            : { used: contextUsed, limit: contextLimit, countedBy: selected?.provider === "openai" ? "OpenAI" : "Google" }
        }
        onThreadChange={() => setContextUsed(null)}
      />
    </ChatProvider>
  );
}

/** A chat whose replies are Markdown with generated UI inside. */
export function Playground({ provider }: { provider: PlaygroundProvider }) {
  return (
    <IntelligentImageContext.Provider value={playgroundImages}>
      <MapServicesContext.Provider value={playgroundMapServices}>
        {provider.kind === "hosted" ? (
          <HostedPlayground
            model={provider.model}
            contextTokens={provider.contextTokens}
            models={provider.models}
          />
        ) : (
          <OllamaPlayground />
        )}
      </MapServicesContext.Provider>
    </IntelligentImageContext.Provider>
  );
}
