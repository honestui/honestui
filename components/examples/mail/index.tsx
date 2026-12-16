"use client";

import * as React from "react";
import {
  Archive,
  Check,
  ChevronDown,
  FilePen,
  Inbox,
  ListFilter,
  Mail,
  Paperclip,
  Send,
  SquarePen,
  Star,
  Trash2,
} from "honestui/icons";
import { Button } from "@/components/ui/button";
import { MenuItem } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import {
  Account,
  Face,
  focusRing,
  Options,
  owner,
  SearchField,
  sectionTitle,
  workspaceTitle,
  Tool,
  useNotice,
  Workspace,
} from "../shared/ui";
import { useLocalFiles } from "../shared/uploads";
import { Composer } from "./compose";
import { Reader, type Operation } from "./reader";
import { blank, latest, mail, visibleIn, type Draft, type Folder, type Thread } from "./messages";

const folders = [
  ["Inbox", Inbox],
  ["Starred", Star],
  ["Drafts", FilePen],
  ["Sent", Send],
  ["Archive", Archive],
  ["Trash", Trash2],
] as const;
const filters = ["All messages", "Unread", "With attachments"] as const;

function Envelope() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" fill="currentColor" aria-hidden>
      <path d="M2 7.3a3.8 3.8 0 0 1 3.5-2.2h21A3.8 3.8 0 0 1 30 7.3L17.7 16a3 3 0 0 1-3.4 0Z" />
      <path d="M1.6 9.7v13.2a4 4 0 0 0 4 4h20.8a4 4 0 0 0 4-4V9.7L19 17.9a5.3 5.3 0 0 1-6 0Z" />
    </svg>
  );
}

function MessageRow({
  thread,
  selected,
  choose,
  star,
  folder,
}: {
  thread: Thread;
  selected: boolean;
  choose: () => void;
  star: () => void;
  folder: Folder;
}) {
  const last = latest(thread);
  const sent = folder === "Sent";
  return (
    <li
      className={cn(
        "group relative rounded-[10px] hover:bg-(--hover)",
        selected && "md:bg-(--hover) md:hover:bg-(--selected) dark:md:bg-(--selected)",
      )}
    >
      <button
        onClick={choose}
        aria-current={selected || undefined}
        className={cn(
          focusRing,
          "flex w-full cursor-pointer gap-3 rounded-[inherit] px-2 py-3.5 text-start md:px-3",
        )}
      >
        <span className="relative mt-0.5 shrink-0">
          <Face name={thread.name} className="size-8 xl:size-9" />
          {thread.unread && (
            <span className="absolute -end-0.5 top-0 size-[9px] rounded-full bg-[#246bfd] ring-2 ring-(--paper)">
              <span className="sr-only">Unread</span>
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-1.5">
            <span className={cn(sectionTitle, "truncate", thread.unread ? "font-[630]" : "font-[540]")}>
              {sent ? "To " + thread.name : thread.name}
            </span>
            {thread.messages.length > 1 && (
              <span className="text-xs text-(--quiet)">{thread.messages.length}</span>
            )}
            <span className="ms-auto shrink-0 text-xs font-normal tracking-normal text-(--quiet)">
              {last.stamp}
            </span>
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 pe-6">
            <span className={cn("truncate", thread.unread ? "font-[560]" : "font-[460]")}>
              {thread.subject}
            </span>
            {last.attachments.length > 0 && (
              <Paperclip className="size-3.5 shrink-0 text-(--quiet)" aria-label="Attachments" />
            )}
          </span>
          <span className="mt-0.5 truncate text-[13px] leading-[19px] font-normal text-(--quiet)">
            {last.from === owner ? "Me: " : ""}
            {last.body.replace(/^Hi Lena,\s*/, "")}
          </span>
        </span>
      </button>
      <Tool
        label={`${thread.starred ? "Unstar" : "Star"} ${thread.subject}`}
        aria-pressed={thread.starred}
        className={cn(
          "absolute end-0 top-[30px] size-8 md:end-1",
          thread.starred
            ? "text-[#d59113] hover:text-[#bb7600] dark:text-[#ffc862]"
            : "pointer-fine:opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
        )}
        onClick={star}
      >
        <Star fill={thread.starred ? "currentColor" : "none"} />
      </Tool>
    </li>
  );
}

export function MailApp() {
  const [threads, setThreads] = React.useState(mail);
  const [folder, setFolder] = React.useState<Folder>("Inbox");
  const [selected, select] = React.useState<string | null>("cover");
  const [reading, setReading] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<(typeof filters)[number]>("All messages");
  const [drafts, setDrafts] = React.useState<Draft[]>([]);
  const [draft, compose] = React.useState<Draft | null>(null);
  const { notice, notify } = useNotice();
  const importFile = useLocalFiles();
  const query = search.trim().toLowerCase();
  const hits = (text: string) => text.toLowerCase().includes(query);
  const filtered = threads.filter((t) => {
    if (!visibleIn(t, folder)) return false;
    if (filter === "Unread" && !t.unread && t.id !== selected) return false;
    if (filter === "With attachments" && !t.messages.some((m) => m.attachments.length)) return false;
    return hits([t.name, t.address, t.subject, ...t.messages.map((m) => m.body)].join(" "));
  });
  const filteredDrafts = drafts.filter((d) => hits([d.to, d.subject, d.body].join(" ")));
  const index = filtered.findIndex((t) => t.id === selected);
  const thread = filtered[index];
  const isDraft = folder === "Drafts";
  const unread = threads.filter((t) => t.folder === "Inbox" && t.unread).length;

  function update(id: string, values: Partial<Thread>) {
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, ...values } : t)));
  }
  function choose(t: Thread) {
    select(t.id);
    setReading(true);
    update(t.id, { unread: false });
  }
  function visit(key: Folder) {
    setFolder(key);
    setSearch("");
    setFilter("All messages");
    select(null);
    setReading(false);
  }
  function star(t: Thread) {
    update(t.id, { starred: !t.starred });
    if (folder === "Starred" && t.starred) {
      select(null);
      setReading(false);
    }
  }
  function act(operation: Operation) {
    if (!thread) return;
    if (operation === "reply") {
      compose(drafts.find((d) => d.replyTo === thread.id) ?? blank(thread));
      return;
    }
    if (operation === "forward") {
      const message = latest(thread);
      compose({
        ...blank(),
        subject: "Fwd: " + thread.subject,
        attachments: message.attachments,
        body: `\n\nForwarded message from ${message.from}\n\n${message.body}`,
      });
      return;
    }
    if (operation === "star") {
      star(thread);
      return;
    }
    if (operation === "read") {
      update(thread.id, { unread: !thread.unread });
      return;
    }
    const destination =
      operation === "archive" ? "Archive" : operation === "restore" ? "Inbox" : "Trash";
    update(thread.id, { folder: destination });
    select(null);
    setReading(false);
    notify(`Moved to ${destination}`, () => {
      update(thread.id, { folder: thread.folder });
      visit(folder);
      select(thread.id);
      setReading(true);
    });
  }

  function save(next: Draft) {
    setDrafts((prev) => [next, ...prev.filter((d) => d.id !== next.id)]);
    compose(null);
    notify("Draft saved");
  }
  function discard() {
    if (draft) setDrafts((prev) => prev.filter((d) => d.id !== draft.id));
    compose(null);
  }
  function send(value: Draft) {
    const letter = { from: owner, stamp: "Now", body: value.body, attachments: value.attachments };
    const original = threads.find((t) => t.id === value.replyTo);
    const recipient = threads.find((t) => t.address === value.to);
    const sent: Thread = original
      ? { ...original, messages: [...original.messages, letter] }
      : {
          id: crypto.randomUUID(),
          name: recipient?.name ?? value.to,
          address: value.to,
          subject: value.subject,
          unread: false,
          starred: false,
          folder: "Sent",
          messages: [letter],
        };
    setThreads((prev) => [sent, ...prev.filter((t) => t.id !== sent.id)]);
    discard();
    visit(original && folder !== "Drafts" ? folder : "Sent");
    select(sent.id);
    setReading(true);
    notify("Added to Sent", () => {
      setThreads((prev) =>
        original
          ? prev.map((t) => (t.id === sent.id ? { ...t, messages: original.messages } : t))
          : prev.filter((t) => t.id !== sent.id),
      );
      compose(value);
    });
  }
  const visible = !!thread && reading;
  return (
    <Workspace>
      <nav
        aria-label="Mailboxes"
        className="hidden w-16 shrink-0 flex-col items-center gap-2 overflow-y-auto border-e border-(--line) bg-(--wash) pt-[18px] pb-3 md:flex"
      >
        <Envelope />
        <Button
          aria-label="Compose"
          size="icon"
          variant="accent"
          className="mt-2.5 mb-2 size-9 shrink-0 rounded-[10px] [&_svg]:size-[18px]"
          onClick={() => compose(blank())}
        >
          <SquarePen aria-hidden strokeWidth={1.55} />
        </Button>
        {folders.map(([key, Icon]) => (
          <Tool
            key={key}
            label={key}
            aria-current={key === folder || undefined}
            onClick={() => visit(key)}
            className="relative size-9 shrink-0 rounded-[9px] aria-current:bg-(--selected) aria-current:text-(--ink)"
          >
            <Icon className="size-[18px]" aria-hidden />
            {key === "Drafts" && drafts.length > 0 && (
              <span className="absolute end-1 top-1 size-2 rounded-full bg-(--blue)" />
            )}
          </Tool>
        ))}
        <div className="mt-auto pt-4">
          <Account compact />
        </div>
      </nav>
      <section
        aria-label="Messages"
        className={cn(
          "flex min-w-0 flex-1 flex-col md:w-[clamp(19rem,28vw,25rem)] md:flex-none md:border-e md:border-(--line)",
          visible && "max-md:hidden",
        )}
      >
        <div className="flex min-h-15 items-center gap-2 px-4 md:min-h-16 md:px-5">
          <h1 data-slot="folder-title" className={cn(workspaceTitle, "flex items-center gap-2")}>
            <span className="max-md:hidden">{folder}</span>
            <Options
              className="p-0 md:hidden"
              label="Mailboxes"
              trigger={
                <>
                  {folder}
                  <ChevronDown aria-hidden className="size-4" />
                </>
              }
            >
              {folders.map(([key, Icon]) => (
                <MenuItem key={key} onClick={() => visit(key)}>
                  <Icon aria-hidden />
                  {key}
                </MenuItem>
              ))}
            </Options>
            {folder === "Inbox" && unread > 0 && (
              <span className="flex min-w-5 items-center justify-center rounded-[6px] bg-[#ebf2ff] px-1.5 text-xs leading-5 font-[580] tracking-normal text-[#174aca] dark:bg-[#1a3559] dark:text-[#acd0ff]">
                {unread}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </h1>
          <div className="ms-auto -me-1 flex items-center gap-1">
            {!isDraft && (
              <Options
                label="Filter messages"
                trigger={<ListFilter aria-hidden className="size-4.5" />}
                className={cn("p-2", filter !== "All messages" && "bg-(--selected)")}
              >
                {filters.map((item) => (
                  <MenuItem
                    key={item}
                    onClick={() => {
                      setFilter(item);
                      select(null);
                      setReading(false);
                    }}
                  >
                    {item}
                    {filter === item && <Check className="ms-auto" aria-hidden />}
                  </MenuItem>
                ))}
              </Options>
            )}
            <div className="flex items-center gap-1 md:hidden">
              <Account compact />
              <Button
                size="icon"
                className="me-1 size-[34px] rounded-[9px]"
                variant="accent"
                aria-label="Compose"
                onClick={() => compose(blank())}
              >
                <SquarePen />
              </Button>
            </div>
          </div>
        </div>
        <SearchField
          value={search}
          onChange={setSearch}
          label={`Search ${folder.toLowerCase()}`}
          className="mx-4 mb-3 shrink-0 md:mx-5"
        />
        {filter !== "All messages" && (
          <button
            className="mb-2 cursor-pointer text-xs text-(--blue)"
            onClick={() => setFilter("All messages")}
          >
            {filter} · Clear filter
          </button>
        )}
        <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-4 [scrollbar-width:thin]">
          {isDraft
            ? filteredDrafts.map((d) => (
                <li key={d.id}>
                  <button
                    className={cn(
                      focusRing,
                      "flex w-full cursor-pointer flex-col gap-1 rounded-[10px] p-3 text-start hover:bg-(--hover)",
                    )}
                    onClick={() => compose(d)}
                  >
                    <span className="w-full truncate font-medium">{d.subject || "No subject"}</span>
                    <span className="w-full truncate text-[13px] text-(--quiet)">
                      {d.to || "No recipient"}
                    </span>
                    <span className="w-full truncate">{d.body}</span>
                  </button>
                </li>
              ))
            : filtered.map((t) => (
                <MessageRow
                  key={t.id}
                  thread={t}
                  selected={t.id === selected}
                  folder={folder}
                  choose={() => choose(t)}
                  star={() => star(t)}
                />
              ))}
          {!(isDraft ? filteredDrafts : filtered).length && (
            <li className="py-8 text-center text-sm text-(--quiet)">
              {query ? "No results found" : `No ${isDraft ? "drafts" : "messages"} here`}
            </li>
          )}
        </ul>
      </section>
      <section
        aria-label="Reading pane"
        className={cn("flex min-w-0 flex-1 flex-col", !visible && "max-md:hidden")}
      >
        {thread ? (
          <Reader
            key={thread.id}
            thread={thread}
            action={act}
            index={index}
            count={filtered.length}
            go={(delta) => choose(filtered[index + delta])}
            back={() => setReading(false)}
          />
        ) : (
          <div className="m-auto flex flex-col items-center gap-3 p-6 text-sm text-(--quiet)">
            <Mail className="size-9" aria-hidden />
            {isDraft ? "Choose a draft to continue writing" : "Choose a conversation to read"}
          </div>
        )}
      </section>
      {draft && (
        <Composer draft={draft} importFile={importFile} save={save} discard={discard} send={send} />
      )}
      {notice}
    </Workspace>
  );
}
