"use client";

import { Check, Copy } from "honestui/icons";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SecretList, SecretRow } from "@/registry/default/product/secret-row/secret-row";

import { KEY_EXPIRY, KEY_SCOPES } from "./data";
import { ACTIONS, Choice, PageHeading, TOKENS } from "./ui";
import type { Workspace } from "./use-workspace";

export function Keys({ workspace }: { workspace: Workspace }) {
  return (
    <div className="flex flex-col gap-8">
      <PageHeading action={<NewKeyDialog workspace={workspace} />} title="API keys">
        <p>Keys act as the workspace. Each is shown in full once.</p>
      </PageHeading>
      <SecretList
        aria-label="API keys"
        className="overflow-visible rounded-none border-0 border-t-[0.5px] border-[var(--rule)] bg-transparent shadow-none [--hui-color-border-base-primary:var(--rule)] [&>li>div:first-child]:px-0 [&>li>div:first-child]:py-5 [&>li>[data-slot=secret-row-panel]]:mx-0 [&>li>[data-slot=secret-row-panel]]:mb-5 [&>li>[data-slot=secret-row-panel]]:rounded-[14px] [&>li>[data-slot=secret-row-panel]]:border-0"
      >
        {workspace.keys.map((secret) => (
          <SecretRow
            key={secret.id}
            onRevoke={workspace.revokeKey}
            onRotate={workspace.rotateKey}
            secret={secret}
          />
        ))}
      </SecretList>
    </div>
  );
}

function NewKeyDialog({ workspace }: { workspace: Workspace }) {
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState<string[]>([KEY_SCOPES[0]]);
  const [expiry, setExpiry] = useState("90");
  const [tried, setTried] = useState(false);
  const [value, setValue] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const id = useId();

  const nameProblem =
    name.trim() === ""
      ? "Name the key after where it is used."
      : workspace.keys.some((key) => key.name === name.trim() && key.status !== "revoked")
        ? "Another key has this name."
        : null;

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) return;
        setName("");
        setScopes([KEY_SCOPES[0]]);
        setExpiry("90");
        setTried(false);
        setValue(null);
        setCopied(false);
      }}
    >
      <DialogTrigger render={<Button />}>New key</DialogTrigger>
      <DialogPopup className={cn(TOKENS, "w-[460px]")}>
        {value === null ? (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              setTried(true);
              if (nameProblem || scopes.length === 0) return;
              setValue(
                workspace.createKey(name.trim(), scopes, expiry === "never" ? null : Number(expiry)),
              );
            }}
          >
            <DialogHeader>
              <DialogTitle>New API key</DialogTitle>
            </DialogHeader>
            <DialogBody className="flex flex-col gap-5">
              <Field invalid={tried && nameProblem !== null}>
                <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
                <Input
                  autoFocus
                  id={`${id}-name`}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Build server"
                  value={name}
                />
                {tried && nameProblem && <FieldError match>{nameProblem}</FieldError>}
              </Field>
              <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
                <legend className="mb-2 p-0 text-[13px] leading-5 font-medium">Scopes</legend>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {KEY_SCOPES.map((scope) => (
                    <label className="flex cursor-pointer items-center gap-2.5 font-mono text-[13px] leading-5" key={scope}>
                      <Checkbox
                        checked={scopes.includes(scope)}
                        onCheckedChange={(checked) =>
                          setScopes((current) =>
                            checked
                              ? KEY_SCOPES.filter((item) => item === scope || current.includes(item))
                              : current.filter((item) => item !== scope),
                          )
                        }
                      />
                      {scope}
                    </label>
                  ))}
                </div>
                {tried && scopes.length === 0 && (
                  <p className="text-xs leading-4 text-[var(--hui-color-foreground-danger-primary)]" role="alert">
                    Choose at least one scope.
                  </p>
                )}
              </fieldset>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[13px] font-medium">Expires</span>
                <Choice className="w-36" label="Expires" onChange={setExpiry} options={KEY_EXPIRY} value={expiry} />
              </div>
            </DialogBody>
            <DialogFooter className={ACTIONS}>
              <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
              <Button type="submit">Create key</Button>
            </DialogFooter>
          </form>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Copy your new key</DialogTitle>
              <DialogDescription>This is the only time it is shown in full.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <code className="block rounded-[10px] bg-[var(--wash)] px-4 py-3 font-mono text-[13px] leading-5 break-all select-all">
                {value}
              </code>
            </DialogBody>
            <DialogFooter className={ACTIONS}>
              <DialogClose render={<Button variant="ghost" />}>Done</DialogClose>
              <Button
                autoFocus
                onClick={() => {
                  void navigator.clipboard?.writeText(value).then(() => setCopied(true));
                }}
              >
                {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                {copied ? "Copied" : "Copy key"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogPopup>
    </Dialog>
  );
}
