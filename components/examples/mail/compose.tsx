import * as React from "react";
import { Paperclip, SendHorizontal, Trash2, X } from "honestui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Modal, Tool, quietButton } from "../shared/ui";
import type { LocalFile } from "../shared/uploads";
import { sizeText } from "../shared/media";
import { type Draft } from "./messages";

export function Composer({
  draft,
  save,
  send,
  discard,
  importFile,
}: {
  draft: Draft;
  importFile: (file: File) => Promise<LocalFile>;
  save: (value: Draft) => void;
  send: (value: Draft) => void;
  discard: () => void;
}) {
  const [value, set] = React.useState(draft);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const pick = React.useRef<HTMLInputElement>(null);
  const change = (fields: Partial<Draft>) => set((prev) => ({ ...prev, ...fields }));
  const close = () => {
    if (busy) return;
    if (!value.to && !value.subject && !value.body && !value.attachments.length) discard();
    else save(value);
  };
  return (
    <Modal title={value.replyTo ? "Reply" : "New message"} close={close} className="w-[40rem]">
      <form
        className="flex flex-col gap-3"
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            event.currentTarget.requestSubmit();
          }
        }}
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy && value.to.trim() && value.subject.trim() && value.body.trim()) {
            send({
              ...value,
              to: value.to.trim(),
              subject: value.subject.trim(),
              body: value.body.trim(),
            });
          }
        }}
      >
        {value.replyTo ? (
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 border-b border-(--line) pb-3 text-sm [&_dd]:[overflow-wrap:anywhere] [&_dt]:text-(--quiet)">
            <dt>To</dt>
            <dd>{value.to}</dd>
            <dt>Subject</dt>
            <dd>{value.subject}</dd>
          </dl>
        ) : (
          <>
            <label className="flex items-center border-b border-(--line) pb-2">
              <span className="w-17 shrink-0 text-sm text-(--quiet)">To</span>
              <Input
                variant="borderless"
                required
                type="email"
                placeholder="name@example.com"
                value={value.to}
                onChange={(e) => change({ to: e.target.value })}
              />
            </label>
            <label className="flex items-center border-b border-(--line) pb-2">
              <span className="w-17 shrink-0 text-sm text-(--quiet)">Subject</span>
              <Input
                variant="borderless"
                required
                maxLength={150}
                value={value.subject}
                placeholder="Subject"
                onChange={(e) => change({ subject: e.target.value })}
              />
            </label>
          </>
        )}
        <Textarea
          className="-mx-2 min-h-32 w-[calc(100%+1rem)] resize-none px-2 text-base leading-[1.55] tracking-[-.008em]"
          variant="borderless"
          rows={6}
          required
          aria-label="Message"
          placeholder="Write a message…"
          value={value.body}
          onChange={(e) => change({ body: e.target.value })}
        />
        {value.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {value.attachments.map((file, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Remove ${file.name}`}
                className={quietButton + " max-w-full bg-(--hover) text-[13px]"}
                onClick={() => change({ attachments: value.attachments.filter((_, j) => i !== j) })}
              >
                <span className="truncate">{file.name}</span>
                <span className="shrink-0 text-xs text-(--quiet)">{sizeText(file.bytes)}</span>
                <X className="size-4 shrink-0" aria-hidden />
              </button>
            ))}
          </div>
        )}
        <input
          type="file"
          ref={pick}
          multiple
          hidden
          onChange={async (event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            setError("");
            if (
              value.attachments.reduce((sum, file) => sum + file.bytes, 0) +
                files.reduce((sum, file) => sum + file.size, 0) >
              25 * 1024 * 1024
            ) {
              setError("Attachments can total up to 25 MB.");
              return;
            }
            setBusy(true);
            try {
              const added = await Promise.all(files.map(importFile));
              set((prev) => ({ ...prev, attachments: [...prev.attachments, ...added] }));
            } finally {
              setBusy(false);
            }
          }}
        />
        {error && (
          <p role="alert" className="text-sm text-(--hui-color-foreground-danger-primary)">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-(--line) pt-3 [&>button]:h-8">
          <Tool
            label="Attach files"
            type="button"
            disabled={busy}
            onClick={() => pick.current?.click()}
          >
            <Paperclip />
          </Tool>
          <Tool label="Discard draft" type="button" onClick={discard}>
            <Trash2 />
          </Tool>
          <Button className="ms-auto" size="sm" variant="outline" onClick={close} disabled={busy}>
            Save draft
          </Button>
          <Button
            size="sm"
            variant="accent"
            type="submit"
            disabled={busy || !value.subject.trim() || !value.body.trim() || !value.to.trim()}
          >
            <SendHorizontal aria-hidden />
            Send
          </Button>
        </div>
        <p className="text-xs text-(--quiet)">Demo mailbox. Messages stay in this tab.</p>
      </form>
    </Modal>
  );
}
