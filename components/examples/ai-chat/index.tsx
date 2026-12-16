"use client";

import * as React from "react";
import {
  ArrowUpLeft,
  ChevronDown,
  Command,
  Download,
  Images,
  Palette,
  PanelLeft,
  Pencil,
  Pin,
  PinOff,
  Search,
  SquarePen,
  Trash2,
  Type,
} from "honestui/icons";
import { Button } from "@/components/ui/button";
import { MenuItem, MenuSeparator } from "@/components/ui/menu";
import { PromptBar, type PromptBarSubmission } from "@/registry/honest-ai/ai/prompt-bar";
import { ChatThread } from "@/registry/honest-ai/ai/chat-thread";
import { cn } from "@/lib/utils";
import {
  Account,
  download,
  Modal,
  NameDialog,
  NavigationSheet,
  Options,
  quietButton,
  row,
  SearchField,
  sectionTitle,
  SidebarHeader,
  sidebarLabel,
  Tool,
  useNotice,
  Workspace,
} from "../shared/ui";
import {
  boards,
  history,
  projectFor,
  respond,
  type Conversation,
  type Exchange,
  type Project,
  type Reply,
} from "./conversations";
import { Message, MiraMark, Moodboard } from "./message";

const starters = [
  [Images, "Build a moodboard for Casa da Vila"],
  [Palette, "Choose a color palette for Lumen"],
  [Type, "Write a headline for Passage"],
] as const;

const modes = [
  { id: "studio", label: "Mira Studio", description: "Full direction" },
  { id: "brief", label: "Mira Brief", description: "Short replies" },
];

type DialogState = { kind: "search" | "library" } | { kind: "rename" | "delete"; thread: Conversation };

function exportThread(thread: Conversation) {
  const content = thread.exchanges
    .map(({ question, reply }) =>
      [
        `You\n${question}`,
        `Mira\n${reply.text}`,
        reply.board && boards[reply.board].images.map((image) => image.name).join(", "),
        reply.palette && boards[reply.palette].palette.join(", "),
      ]
        .filter(Boolean)
        .join("\n\n"),
    )
    .join("\n\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  download(url, thread.name + ".txt");
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ChatSearch({
  threads,
  close,
  choose,
}: {
  threads: Conversation[];
  close: () => void;
  choose: (id: string) => void;
}) {
  const [value, setValue] = React.useState("");
  const matched = threads.filter((t) =>
    [t.name, ...t.exchanges.flatMap((e) => [e.question, e.reply.text])]
      .join(" ")
      .toLowerCase()
      .includes(value.trim().toLowerCase()),
  );
  return (
    <Modal title="Search chats" close={close} className="w-[32rem]">
      <SearchField label="Find a conversation" value={value} onChange={setValue} />
      <div className="mt-3 max-h-[45dvh] overflow-y-auto">
        {matched.map((t) => (
          <button className={row} key={t.id} onClick={() => choose(t.id)}>
            {t.pinned ? <Pin aria-hidden /> : <MiraMark />}
            <span className="truncate">{t.name}</span>
          </button>
        ))}
        {!matched.length && <p className="p-5 text-center text-sm text-(--quiet)">No matching chats</p>}
      </div>
    </Modal>
  );
}

type ChatDraft = Pick<PromptBarSubmission, "text" | "attachments">;
const emptyDraft: ChatDraft = { text: "", attachments: [] };

function interrupted(thread: Conversation): Conversation {
  if (!thread.responding) return thread;
  return {
    ...thread,
    responding: false,
    exchanges: thread.exchanges.map((item, index) =>
      index === thread.exchanges.length - 1
        ? { ...item, reply: { ...item.reply, stopped: true } }
        : item,
    ),
  };
}

export function AIChat() {
  const [threads, setThreads] = React.useState(history);
  const [selected, select] = React.useState<string | null>(history[0].id);
  const thread = threads.find((t) => t.id === selected);
  const [modal, setModal] = React.useState<DialogState | null>(null);
  const [collapsed, setCollapsed] = React.useState(false);
  const [drafts, setDrafts] = React.useState<Record<string, ChatDraft>>({});
  const draft = drafts[selected ?? "new"] ?? emptyDraft;
  const [mode, setMode] = React.useState(modes[0].id);
  const runs = React.useRef(new Map<string, AbortController>());
  const composer = React.useRef<HTMLDivElement>(null);
  const { notice, notify } = useNotice();

  React.useEffect(() => {
    const activeRuns = runs.current;
    const keys = (e: KeyboardEvent) => {
      if (e.defaultPrevented || document.querySelector('[role="dialog"]')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setModal({ kind: "search" });
      }
    };
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("keydown", keys);
      activeRuns.forEach((controller) => controller.abort());
      activeRuns.clear();
    };
  }, []);

  const close = () => setModal(null);
  const focusInput = () =>
    window.requestAnimationFrame(() => composer.current?.querySelector("textarea")?.focus());
  function patchDraft(change: Partial<ChatDraft>, id = selected ?? "new") {
    setDrafts((prev) => ({ ...prev, [id]: { ...(prev[id] ?? emptyDraft), ...change } }));
  }
  function choose(id: string | null) {
    select(id);
    close();
    if (!id) focusInput();
  }
  function update(id: string, change: (t: Conversation) => Conversation) {
    setThreads((prev) => prev.map((t) => (t.id === id ? change(t) : t)));
  }
  function setReply(id: string, reply: Reply, responding = false) {
    if (!responding) runs.current.delete(id);
    update(id, (t) => ({
      ...t,
      responding,
      exchanges: t.exchanges.map((e, i) => (i === t.exchanges.length - 1 ? { ...e, reply } : e)),
    }));
  }

  function stop(id: string) {
    runs.current.get(id)?.abort();
    runs.current.delete(id);
    update(id, interrupted);
  }

  // A reply belongs to its conversation. Visiting another thread must not
  // cancel the reply or move an unsent attachment into the next prompt.
  async function send({ text, attachments }: PromptBarSubmission, retry = false) {
    const id = thread?.id ?? crypto.randomUUID();
    if (runs.current.has(id)) return;
    const project = projectFor(text, thread?.project ?? "casa");
    const item: Exchange = { question: text, files: attachments, reply: { text: "" } };
    if (thread)
      update(id, (t) => ({
        ...t,
        project,
        earlier: false,
        responding: true,
        exchanges: [...(retry ? t.exchanges.slice(0, -1) : t.exchanges), item],
      }));
    else {
      setThreads((prev) => [
        {
          id,
          project,
          pinned: false,
          earlier: false,
          responding: true,
          name: text.slice(0, 60) || attachments[0].name,
          exchanges: [item],
        },
        ...prev,
      ]);
      select(id);
    }
    const controller = new AbortController();
    runs.current.set(id, controller);
    try {
      const result = await respond(text, attachments, project, mode === "brief", retry);
      const words = result.text.split(/(\s+)/);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let count = 0;
      const reveal = () => {
        if (controller.signal.aborted) return;
        count += reduced ? words.length : Math.max(4, Math.ceil(words.length / 30));
        if (count < words.length) {
          setReply(id, { text: words.slice(0, count).join("") }, true);
          window.setTimeout(reveal, 38);
        } else {
          setReply(id, result);
        }
      };
      window.setTimeout(reveal, 400);
    } catch {
      if (!controller.signal.aborted) {
        setReply(id, { text: "I couldn’t read that file. Try attaching a plain text document." });
      }
    }
  }

  function actions(t: Conversation) {
    return (
      <>
        <MenuItem onClick={() => update(t.id, (c) => ({ ...c, pinned: !c.pinned }))}>
          {t.pinned ? <PinOff /> : <Pin />}
          {t.pinned ? "Unpin" : "Pin chat"}
        </MenuItem>
        <MenuItem onClick={() => setModal({ kind: "rename", thread: t })}>
          <Pencil />
          Rename
        </MenuItem>
        <MenuItem onClick={() => exportThread(t)}>
          <Download />
          Export as text
        </MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive" onClick={() => setModal({ kind: "delete", thread: t })}>
          <Trash2 />
          Delete chat
        </MenuItem>
      </>
    );
  }

  function sidebar(dismiss?: () => void) {
    const open = (next: DialogState) => {
      dismiss?.();
      setModal(next);
    };
    return (
      <div className="flex h-full min-h-0 flex-col pb-3">
        <SidebarHeader name="Mira" collapse={dismiss ? undefined : () => setCollapsed(true)}>
          <MiraMark className="size-6" />
        </SidebarHeader>
        <div className="flex flex-col gap-0.5 px-3 pt-2">
          <Button
            className="mb-1.5 w-full justify-start rounded-[9px] px-2.5 shadow-[0_1px_2px_#00000008]"
            variant="outline"
            onClick={() => {
              dismiss?.();
              choose(null);
            }}
          >
            <SquarePen />
            New chat
          </Button>
          <button
            className={row}
            onClick={() => open({ kind: "search" })}
            aria-keyshortcuts="Meta+K Control+K"
          >
            <Search aria-hidden />
            Search chats
            <kbd
              aria-hidden
              className="ms-auto inline-flex items-center gap-0.5 font-sans text-xs font-medium tracking-normal text-(--quiet)"
            >
              <Command aria-hidden className="size-3.5" strokeWidth={1.7} /> K
            </kbd>
          </button>
          <button className={row} onClick={() => open({ kind: "library" })}>
            <Images aria-hidden />
            Library
          </button>
        </div>
        <nav
          aria-label="Chat history"
          className="mt-1.5 min-h-0 flex-1 overflow-y-auto px-3 pb-5 [scrollbar-width:thin]"
        >
          {["Pinned", "Today", "Previous 7 days"].map((group, index) => {
            const chats = threads.filter((t) => (t.pinned ? 0 : t.earlier ? 2 : 1) === index);
            if (!chats.length) return null;
            return (
              <div key={group}>
                <h2
                  data-slot="section-title"
                  className={cn(sidebarLabel, "flex items-center gap-1.5 px-2.5 pt-5 pb-2")}
                >
                  {index === 0 && <Pin aria-hidden className="size-3.5" />}
                  {group}
                </h2>
                {chats.map((t) => (
                  <div
                    key={t.id}
                    className={cn(
                      "group flex items-center rounded-[8px] hover:bg-(--hover) has-data-popup-open:bg-(--hover)",
                      t.id === selected && "bg-(--selected)",
                    )}
                  >
                    <button
                      aria-current={t.id === selected || undefined}
                      className={cn(
                        quietButton,
                        "grow py-1.5 text-start hover:bg-transparent",
                        t.id === selected && "font-[550]",
                      )}
                      onClick={() => {
                        dismiss?.();
                        choose(t.id);
                      }}
                    >
                      <span className="truncate">{t.name}</span>
                      {t.responding && (
                        <span
                          aria-label="Responding"
                          className="size-1.5 shrink-0 rounded-full bg-(--blue)"
                        />
                      )}
                    </button>
                    <Options
                      label={`Options for ${t.name}`}
                      className="me-0.5 pointer-fine:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
                    >
                      {actions(t)}
                    </Options>
                  </div>
                ))}
              </div>
            );
          })}
        </nav>
        <div className="mx-3 border-t border-(--line) pt-3">
          <Account />
        </div>
      </div>
    );
  }
  const active = !!thread?.responding;
  const promptBar = (
    <div ref={composer}>
      <PromptBar
        value={draft.text}
        onValueChange={(text) => patchDraft({ text })}
        models={modes}
        model={mode}
        onModelChange={setMode}
        placeholder="Ask Mira anything…"
        allowAttachments
        accept=".txt,.md,.csv,text/plain,text/markdown,text/csv"
        attachments={draft.attachments}
        onAttachmentsChange={(attachments) => patchDraft({ attachments })}
        onSubmit={send}
        onStop={active ? () => stop(thread.id) : undefined}
        className={cn(
          "[&_[data-slot=prompt-bar-field]]:rounded-[20px] [&_[data-slot=prompt-bar-field]]:p-2.5",
          "[&_[data-slot=prompt-bar-field]]:shadow-[0_2px_4px_#00000005,0_5px_18px_#00000006]",
          "[&_[data-slot=prompt-bar-field]:focus-within]:border-(--blue) [&_[data-slot=prompt-bar-field]:focus-within]:ring-2 [&_[data-slot=prompt-bar-field]:focus-within]:ring-(--blue)/10",
          "[&_textarea]:min-h-11 [&_textarea]:text-base [&_textarea]:tracking-[-.012em]",
          "[&_[data-slot=prompt-bar-controls]]:gap-1.5 [&_[data-slot=prompt-bar-controls]>button]:border-(--line)",
          "[&_[data-slot=prompt-bar-controls]>button]:bg-(--paper) [&_[data-slot=prompt-bar-controls]>button]:text-(--ink)",
          "[&_[data-slot=prompt-bar-controls]>button:hover]:bg-(--hover) [&_[data-slot=prompt-bar-controls]>button]:text-[.8125rem]",
          "[@media(max-height:46rem)]:[&_textarea]:min-h-8 [@media(max-height:46rem)]:[&_[data-slot=prompt-bar-field]]:gap-1",
          "[@media(max-height:46rem)]:[&_[data-slot=prompt-bar-field]]:p-2",
        )}
      />
    </div>
  );
  const disclaimer = (
    <p className="mt-2.5 text-center text-xs text-(--quiet)">Sample replies. Files stay in this tab.</p>
  );
  return (
    <Workspace className="bg-(--wash)">
      {!collapsed && <aside className="hidden w-62 shrink-0 lg:block">{sidebar()}</aside>}
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col bg-(--paper)",
          !collapsed &&
            "lg:my-2 lg:me-2 lg:rounded-[14px] lg:border lg:border-(--line) lg:shadow-[0_1px_2px_#00000005]",
        )}
      >
        <header className="flex h-[clamp(3rem,9dvh,3.75rem)] shrink-0 items-center gap-1.5 px-3 sm:px-5 lg:h-12">
          <NavigationSheet label="Open chat history">{sidebar}</NavigationSheet>
          {collapsed && (
            <Tool className="max-lg:hidden" label="Show sidebar" onClick={() => setCollapsed(false)}>
              <PanelLeft />
            </Tool>
          )}
          <h1 data-slot="chat-title" className={cn(sectionTitle, "min-w-0 px-1")}>
            <span className="block truncate" title={thread?.name}>
              {thread?.name ?? "New chat"}
            </span>
          </h1>
          {thread && (
            <Options
              label="Chat options"
              trigger={<ChevronDown className="size-4" aria-hidden />}
              className="-ms-2 size-8 p-0 text-(--quiet)"
            >
              {actions(thread)}
            </Options>
          )}
          <div className="ms-auto flex items-center gap-2">
            {thread && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportThread(thread)}
                className="h-8 rounded-[8px] shadow-none max-sm:hidden"
              >
                <Download />
                Export
              </Button>
            )}
            <Tool className="lg:hidden" label="New chat" onClick={() => choose(null)}>
              <SquarePen />
            </Tool>
          </div>
        </header>
        {!thread ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-7">
            <div className="m-auto w-full max-w-[42.5rem]">
              <div className="mb-6 flex items-center justify-center gap-3 max-[22rem]:gap-2">
                <MiraMark className="size-8 sm:size-9" />
                <h2
                  data-slot="section-title"
                  className="text-[clamp(1.375rem,6.4vw,2.125rem)] leading-[1.2] font-[550] tracking-[-.035em]"
                >
                  What are we making?
                </h2>
              </div>
              {promptBar}
              <div className="mx-auto mt-6 max-w-[34rem] divide-y divide-(--line)">
                {starters.map(([Icon, prompt]) => (
                  <button
                    key={prompt}
                    className={cn(
                      quietButton,
                      "group flex w-full gap-3 rounded-none px-1 py-3.5 text-start text-sm text-pretty max-[22rem]:gap-2 max-[22rem]:px-0 hover:bg-transparent hover:text-(--blue) sm:text-[15px]",
                    )}
                    onClick={() => {
                      patchDraft({ text: prompt });
                      focusInput();
                    }}
                  >
                    <Icon className="size-[17px] shrink-0 text-(--quiet)" aria-hidden />
                    {prompt}
                    <ArrowUpLeft
                      className="ms-auto size-4 shrink-0 text-(--quiet) group-hover:text-(--blue)"
                      aria-hidden
                    />
                  </button>
                ))}
              </div>
            </div>
            {disclaimer}
          </div>
        ) : (
          <ChatThread
            key={thread.id}
            label="Messages"
            className="flex-1 rounded-none border-0 bg-transparent shadow-none [&>[role=log]]:px-4 sm:[&>[role=log]]:px-7 [@media(max-height:46rem)]:[&>[role=log]]:py-2 [&>[data-slot=chat-thread-footer]]:p-0"
            footer={
              <div className="mx-auto w-full max-w-[46rem] px-4 pt-2 pb-3 sm:px-7 sm:pb-4 [@media(max-height:46rem)]:pb-1.5">
                {promptBar}
                {disclaimer}
              </div>
            }
          >
            {thread.exchanges.map((item, i) => {
              const last = i === thread.exchanges.length - 1;
              return (
                <Message
                  key={i}
                  item={item}
                  streaming={active && last}
                  retry={
                    last
                      ? () =>
                          send(
                            { text: item.question, attachments: item.files ?? [], model: mode },
                            true,
                          )
                      : undefined
                  }
                  rate={(feedback) =>
                    update(thread.id, (t) => ({
                      ...t,
                      exchanges: t.exchanges.map((e, j) => (i === j ? { ...e, feedback } : e)),
                    }))
                  }
                />
              );
            })}
          </ChatThread>
        )}
      </div>
      {modal?.kind === "search" && <ChatSearch threads={threads} close={close} choose={choose} />}
      {modal?.kind === "library" && (
        <Modal title="Project library" close={close} className="w-[44rem]">
          <div className="grid gap-6 sm:grid-cols-2">
            {(Object.keys(boards) as Project[]).map((project) => (
              <section key={project}>
                <h2 data-slot="section-title" className={sectionTitle}>
                  {boards[project].title}
                </h2>
                <Moodboard project={project} compact />
                <Button
                  size="sm"
                  className="mt-3"
                  variant="outline"
                  onClick={() => {
                    choose(null);
                    patchDraft(
                      { text: `Show me the ${boards[project].title} moodboard`, attachments: [] },
                      "new",
                    );
                  }}
                >
                  Use in new chat
                </Button>
              </section>
            ))}
          </div>
        </Modal>
      )}
      {modal?.kind === "rename" && (
        <NameDialog
          title="Rename chat"
          close={close}
          initial={modal.thread.name}
          save={(name) => update(modal.thread.id, (t) => ({ ...t, name }))}
        />
      )}
      {modal?.kind === "delete" && (
        <Modal title="Delete this chat?" close={close} description={modal.thread.name}>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const previous = interrupted(
                  threads.find((t) => t.id === modal.thread.id) ?? modal.thread,
                );
                stop(previous.id);
                const unsent = drafts[previous.id];
                patchDraft(emptyDraft, previous.id);
                setThreads((prev) => prev.filter((t) => t.id !== previous.id));
                if (selected === previous.id) choose(null);
                close();
                notify("Chat deleted", () => {
                  setThreads((prev) => [previous, ...prev]);
                  if (unsent) patchDraft(unsent, previous.id);
                  choose(previous.id);
                });
              }}
            >
              Delete
            </Button>
          </div>
        </Modal>
      )}
      {notice}
    </Workspace>
  );
}
