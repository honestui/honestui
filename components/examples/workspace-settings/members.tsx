"use client";

import { Copy, Ellipsis, Mail, Search, Trash2, X } from "honestui/icons";
import { useDeferredValue, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Menu, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import {
  ASSIGNABLE_ROLES,
  ROLE_NAMES,
  SEATS,
  VIEWER_ID,
  domainOf,
  list,
  plural,
  type Invite,
  type Member,
  type RoleId,
} from "./data";
import { ACTIONS, Choice, Dot, PageHeading, Person, SECONDARY, TOKENS } from "./ui";
import type { Workspace } from "./use-workspace";

const ROLE_OPTIONS = ASSIGNABLE_ROLES.map((role) => ({ value: role, label: ROLE_NAMES[role] }));
const ROLE_SUMMARY = {
  admin: "Everything except billing",
  editor: "Creates projects, invites people",
  viewer: "Opens and comments",
};

const CELL = "border-[var(--rule)] bg-transparent py-0 text-[13px] leading-5";

function SeatTicks({ members, invites }: { members: number; invites: number }) {
  return (
    <span aria-hidden="true" className="flex items-center gap-[3px]">
      {Array.from({ length: SEATS }, (_, seat) => (
        <span
          className={cn(
            "h-3 w-[3px] rounded-full motion-safe:transition-colors motion-safe:duration-300",
            seat < members
              ? "bg-[var(--hui-color-foreground-base-primary)]"
              : seat < members + invites
                ? "bg-[var(--seat-held)]"
                : "bg-[var(--seat-open)]",
          )}
          key={seat}
        />
      ))}
    </span>
  );
}

export function Members({ workspace }: { workspace: Workspace }) {
  const { members, invites, saved, draft } = workspace;
  const [query, setQuery] = useState("");
  const search = useDeferredValue(query).trim().toLowerCase();

  const matches = (...values: string[]) =>
    search === "" || values.some((value) => value.toLowerCase().includes(search));
  const shownMembers = members.filter((member) =>
    matches(member.name, member.email, ROLE_NAMES[draft.memberRoles[member.id]]),
  );
  const shownInvites = invites.filter((invite) => matches(invite.email, ROLE_NAMES[invite.role]));
  const used = members.length + invites.length;

  return (
    <div className="flex flex-col gap-8">
      <PageHeading action={<InviteDialog workspace={workspace} />} title="Members">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
          {used} of {SEATS} seats
          <SeatTicks invites={invites.length} members={members.length} />
        </p>
      </PageHeading>

      <div className="flex flex-col gap-2 [&_[data-slot=table-container]]:overflow-visible">
        <InputGroup className="max-w-72">
          <InputGroupAddon>
            <Search aria-hidden="true" className="size-4" />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Search members"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, email, or role"
            type="search"
            value={query}
          />
        </InputGroup>

        <Table aria-label="Members" className="table-fixed">
          <TableHeader className="static bg-transparent">
            <TableRow className="bg-transparent">
              <TableHead className={cn(CELL, "h-10 ps-0")}>Person</TableHead>
              <TableHead className={cn(CELL, "w-36 max-md:hidden")}>Last active</TableHead>
              <TableHead className={cn(CELL, "w-32 max-lg:hidden")}>Sign-in</TableHead>
              <TableHead className={cn(CELL, "w-28 px-0")}>
                Role
              </TableHead>
              <TableHead className={cn(CELL, "w-9 px-0")}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shownMembers.map((member) => (
              <MemberRow
                changed={saved.memberRoles[member.id] !== draft.memberRoles[member.id]}
                key={member.id}
                member={member}
                workspace={workspace}
              />
            ))}
          </TableBody>
        </Table>

        {shownInvites.length > 0 && (
          <section
            aria-labelledby="invitations-heading"
            className="relative mt-8 before:pointer-events-none before:absolute before:-inset-x-4 before:-inset-y-3 before:rounded-[14px] before:bg-[var(--wash)] before:opacity-0 before:transition-opacity before:duration-700 data-found:before:opacity-100"
            data-setting="invitations"
          >
            <h2
              className="relative pb-3 text-[15px] leading-6 font-medium tracking-[-0.01em]"
              data-slot="section-heading"
              id="invitations-heading"
            >
              Invitations
            </h2>
            <ul className="relative border-t-[0.5px] border-[var(--rule)] [&>*+*]:border-t-[0.5px] [&>*+*]:border-[var(--rule)]">
              {shownInvites.map((invite) => (
                <InviteRow invite={invite} key={invite.id} workspace={workspace} />
              ))}
            </ul>
          </section>
        )}

        {shownMembers.length === 0 && shownInvites.length === 0 && (
          <p className={cn("py-12 text-center", SECONDARY)}>
            No one matches “{query.trim()}”.{" "}
            <button
              className="rounded-sm text-[var(--hui-color-foreground-base-primary)] underline decoration-[var(--rule-strong)] underline-offset-3 outline-none hover:decoration-current focus-visible:[outline:var(--hui-focus-ring)]"
              onClick={() => setQuery("")}
              type="button"
            >
              Show everyone
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

function MemberRow({
  member,
  changed,
  workspace,
}: {
  member: Member;
  changed: boolean;
  workspace: Workspace;
}) {
  const role = workspace.draft.memberRoles[member.id];
  const isOwner = role === "owner";
  const needsSetup = !member.twoFactor && workspace.saved.requireTwoFactor;

  return (
    <TableRow className="bg-transparent! hover:bg-transparent!">
      <TableCell className={cn(CELL, "h-[62px] ps-0")}>
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 max-sm:hidden"><Person member={member} /></span>
          <div className="flex min-w-0 flex-col">
            <span className="whitespace-normal [overflow-wrap:anywhere] text-sm leading-5 font-medium tracking-[-0.006em] text-[var(--hui-color-foreground-base-primary)]">
              {member.name}
              {member.id === VIEWER_ID && (
                <span className="font-normal text-[var(--hui-color-foreground-base-secondary)]"> (you)</span>
              )}
            </span>
            <span className={cn("whitespace-normal [overflow-wrap:anywhere]", SECONDARY)}>{member.email}</span>
          </div>
        </div>
      </TableCell>
      <TableCell className={cn(CELL, "max-md:hidden")}>{member.lastActive}</TableCell>
      <TableCell className={cn(CELL, "max-lg:hidden")}>
        {needsSetup ? (
          <span className="text-[var(--caution)]">
            Setup required
          </span>
        ) : member.twoFactor ? (
          "Two-factor"
        ) : (
          <span className="text-[var(--caution)]">Password only</span>
        )}
      </TableCell>
      <TableCell className={cn(CELL, "px-0")}>
        {isOwner ? (
          "Owner"
        ) : (
          <div className="flex items-center gap-1">
            <Choice
              className="-ms-2 bg-transparent px-2 text-[var(--hui-color-foreground-base-primary)] [&>[data-slot=select-trigger-icon]]:ms-1 [&>[data-slot=select-trigger-icon]]:size-3.5"
              describe={ROLE_SUMMARY}
              label={`Role of ${member.name}`}
              onChange={(next) => workspace.setMemberRole(member.id, next as RoleId)}
              options={ROLE_OPTIONS}
              quiet
              value={role}
            />
            {changed && <Dot label="Not saved" />}
          </div>
        )}
      </TableCell>
      <TableCell className={cn(CELL, "px-0 text-end")}>
        <Menu>
          <MenuTrigger
            aria-label={`Actions for ${member.name}`}
            render={
              <Button
                className="-me-1.5 text-[var(--hui-color-foreground-base-secondary)]"
                size="icon-sm"
                variant="link"
              />
            }
          >
            <Ellipsis aria-hidden="true" />
          </MenuTrigger>
          <MenuPopup align="end" className="min-w-48">
            <MenuItem onClick={() => void navigator.clipboard?.writeText(member.email)}>
              <Copy aria-hidden="true" />
              Copy email
            </MenuItem>
            {!isOwner && (
              <>
                <MenuSeparator />
                <MenuItem onClick={() => workspace.removeMember(member)} variant="destructive">
                  <Trash2 aria-hidden="true" />
                  Remove from workspace
                </MenuItem>
              </>
            )}
          </MenuPopup>
        </Menu>
      </TableCell>
    </TableRow>
  );
}

function InviteRow({ invite, workspace }: { invite: Invite; workspace: Workspace }) {
  return (
    <li className="flex min-h-[62px] items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed border-[var(--rule-strong)] text-[var(--hui-color-foreground-base-secondary)]"
      >
        <Mail className="size-3.5" strokeWidth={1.75} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">{invite.email}</span>
        <span className={SECONDARY}>
          {ROLE_NAMES[invite.role]} <span aria-hidden="true">·</span> {invite.sent}
        </span>
      </div>
      <Button
        aria-label={`Resend the invitation to ${invite.email}`}
        disabled={invite.sent === "Sent just now"}
        onClick={() => workspace.resendInvite(invite)}
        size="sm"
        variant="link"
      >
        {invite.sent === "Sent just now" ? "Sent" : "Resend"}
      </Button>
      <Button
        aria-label={`Cancel the invitation to ${invite.email}`}
        className="-me-1.5 text-[var(--hui-color-foreground-base-secondary)]"
        onClick={() => workspace.cancelInvite(invite)}
        size="icon-sm"
        variant="link"
      >
        <X aria-hidden="true" />
      </Button>
    </li>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Says what is wrong with a list of addresses, or returns null when all can be invited. */
function checkEmails(emails: string[], workspace: Workspace): string | null {
  const { members, invites, saved } = workspace;
  const bad = emails.filter((email) => !EMAIL.test(email));
  if (bad.length) return `${list(bad)} ${bad.length === 1 ? "is" : "are"} not an email address.`;
  const known = emails.filter((email) => members.some((member) => member.email === email));
  if (known.length) return `${list(known)} ${known.length === 1 ? "is" : "are"} already a member.`;
  const asked = emails.filter((email) => invites.some((invite) => invite.email === email));
  if (asked.length) return `${list(asked)} already ${asked.length === 1 ? "has" : "have"} an invitation.`;
  const outside = emails.filter((email) => !saved.domains.includes(domainOf(email)));
  if (outside.length) {
    return `${list([...new Set(outside.map(domainOf))])} is not an allowed email domain. Add it in Security first.`;
  }
  const open = SEATS - members.length - invites.length;
  if (emails.length > open) {
    return open === 0
      ? "Every seat is taken."
      : `Only ${plural(open, "seat is", "seats are")} open.`;
  }
  return null;
}

function InviteDialog({ workspace }: { workspace: Workspace }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [role, setRole] = useState<RoleId>("editor");
  const [tried, setTried] = useState(false);
  const inputId = useId();

  const emails = [...new Set(text.toLowerCase().split(/[\s,;]+/).filter(Boolean))];
  const problem = emails.length === 0 ? "Enter at least one email address." : checkEmails(emails, workspace);
  const openSeats = SEATS - workspace.members.length - workspace.invites.length;

  const submit = () => {
    setTried(true);
    if (problem) return;
    workspace.invite(emails, role);
    setOpen(false);
  };

  return (
    <Dialog
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setText("");
          setRole("editor");
          setTried(false);
        }
      }}
      open={open}
    >
      <DialogTrigger render={<Button />}>Invite people</DialogTrigger>
      <DialogPopup className={cn(TOKENS, "w-[460px]")}>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <DialogHeader>
            <DialogTitle>Invite people</DialogTitle>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-5">
            <Field invalid={tried && problem !== null}>
              <FieldLabel htmlFor={inputId}>Email addresses</FieldLabel>
              <Textarea
                autoFocus
                id={inputId}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                    event.preventDefault();
                    submit();
                  }
                }}
                placeholder="name@osier.example"
                rows={3}
                value={text}
              />
              {tried && problem ? (
                <FieldError match>{problem}</FieldError>
              ) : (
                <FieldDescription>
                  Separate several with commas. {plural(openSeats, "seat")} open.
                </FieldDescription>
              )}
            </Field>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[13px] font-medium">Role</span>
              <Choice
                className="w-36"
                describe={ROLE_SUMMARY}
                label="Role"
                onChange={(next) => setRole(next as RoleId)}
                options={ROLE_OPTIONS}
                value={role}
              />
            </div>
          </DialogBody>
          <DialogFooter className={ACTIONS}>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <Button type="submit">
              {emails.length > 1 ? `Send ${emails.length} invitations` : "Send invitation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
