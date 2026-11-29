"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { AuditLogEntry } from "@/registry/default/product/audit-log/audit-log";
import type { SecretRowSecret } from "@/registry/default/product/secret-row/secret-row";
import { useUndoableAction } from "@/registry/default/product/undoable-action/undoable-action";

import {
  DEFAULT_SETTINGS,
  INVITES,
  MEMBERS,
  ROLE_NAMES,
  VIEWER_ID,
  seedKeys,
  seedLog,
  seedOlderLog,
  type Invite,
  type Member,
  type RoleId,
  type Settings,
} from "./data";
import { changesBetween, effectsOf, entriesFor, problemsIn } from "./draft";

/** Stands in for the request a real workspace would send. */
const request = (milliseconds = 700) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

const keepOrder = <T extends { id: string }>(order: T[], items: T[]) => {
  const rank = new Map(order.map((item, index) => [item.id, index]));
  return [...items].sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity));
};

const HEX = "0123456789abcdef";
function newKeyValue(prefix: string) {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return prefix + Array.from(bytes, (byte) => HEX[byte % 16]).join("");
}

export function useWorkspace() {
  const [startedAt] = useState(() => Date.now());
  const [saved, setSaved] = useState<Settings>(DEFAULT_SETTINGS);
  const [draft, setDraft] = useState<Settings>(DEFAULT_SETTINGS);
  const [members, setMembers] = useState<Member[]>(MEMBERS);
  const [invites, setInvites] = useState<Invite[]>(INVITES);
  const [keys, setKeys] = useState<SecretRowSecret[]>(() => seedKeys(startedAt));
  const [log, setLog] = useState<AuditLogEntry[]>(() => seedLog(startedAt));
  const [hasOlder, setHasOlder] = useState(true);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [deletion, setDeletion] = useState<string | null>(null);
  const undoable = useUndoableAction({ duration: 8000 });

  const nextEntry = useRef(0);
  const savedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  const changes = useMemo(() => changesBetween(saved, draft, members), [saved, draft, members]);
  const effects = useMemo(() => effectsOf(saved, draft, members), [saved, draft, members]);
  const problems = useMemo(() => problemsIn(draft), [draft]);

  const record = (entries: Omit<AuditLogEntry, "id" | "actor" | "timestamp">[]) => {
    const viewer = MEMBERS.find((member) => member.id === VIEWER_ID)!;
    const added = entries.map((entry) => ({
      ...entry,
      id: `new-${nextEntry.current++}`,
      actor: { id: viewer.id, name: viewer.name },
      timestamp: Date.now(),
    }));
    setLog((current) => [...added, ...current]);
  };

  const update = (patch: Partial<Settings>) => {
    setStatus((current) => (current === "saved" ? "idle" : current));
    setDraft((current) => ({ ...current, ...patch }));
  };

  const save = async () => {
    if (status === "saving" || problems.length > 0) return;
    const next = { ...draft, name: draft.name.trim() };
    const written = changes;
    setStatus("saving");
    await request(800);
    setSaved(next);
    setDraft((current) => (current === draft ? next : current));
    record(entriesFor(written));
    setStatus("saved");
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(
      () => setStatus((current) => (current === "saved" ? "idle" : current)),
      4000,
    );
  };

  return {
    startedAt,
    saved,
    draft,
    members,
    invites,
    keys,
    log,
    hasOlder,
    status,
    deletion,
    undoable,
    changes,
    effects,
    problems,
    update,
    save,
    discard: () => setDraft(saved),
    setMemberRole: (id: string, role: RoleId) =>
      update({ memberRoles: { ...draft.memberRoles, [id]: role } }),

    removeMember: (member: Member) =>
      undoable.run({
        message: `Removed ${member.name}`,
        apply: () => {
          setMembers((current) => current.filter((item) => item.id !== member.id));
          return () => setMembers((current) => keepOrder(MEMBERS, [...current, member]));
        },
        commit: () => request(),
        onCommit: () =>
          record([
            { action: "removed", target: { label: member.name }, category: "Members", tone: "danger" },
          ]),
      }),

    invite: (emails: string[], role: RoleId) => {
      setInvites((current) => [
        ...current,
        ...emails.map((email) => ({ id: email, email, role, sent: "Sent just now" })),
      ]);
      record(
        emails.map((email) => ({
          action: `sent ${role === "viewer" ? "a" : "an"} ${ROLE_NAMES[role].toLowerCase()} invitation to`,
          target: { label: email },
          category: "Members",
        })),
      );
    },

    resendInvite: (invite: Invite) => {
      setInvites((current) =>
        current.map((item) => (item.id === invite.id ? { ...item, sent: "Sent just now" } : item)),
      );
      record([
        { action: "resent the invitation to", target: { label: invite.email }, category: "Members" },
      ]);
    },

    cancelInvite: (invite: Invite) =>
      undoable.run({
        message: `Cancelled the invitation to ${invite.email}`,
        apply: () => {
          setInvites((current) => current.filter((item) => item.id !== invite.id));
          return () => setInvites((current) => keepOrder(INVITES, [...current, invite]));
        },
        commit: () => request(),
        onCommit: () =>
          record([
            { action: "cancelled the invitation to", target: { label: invite.email }, category: "Members" },
          ]),
      }),

    createKey: (name: string, scopes: string[], days: number | null) => {
      const prefix = "osk_live_";
      const value = newKeyValue(prefix);
      const now = Date.now();
      setKeys((current) => [
        {
          id: `key-${now}`,
          name,
          prefix,
          last4: value.slice(-4),
          createdAt: now,
          lastUsedAt: null,
          expiresAt: days === null ? null : now + days * 86_400_000,
          scopes,
        },
        ...current,
      ]);
      record([{ action: "created the API key", target: { label: name }, category: "API keys" }]);
      return value;
    },

    rotateKey: async (secret: SecretRowSecret) => {
      await request();
      const value = newKeyValue(secret.prefix ?? "osk_live_");
      setKeys((current) =>
        current.map((item) =>
          item.id === secret.id
            ? { ...item, last4: value.slice(-4), createdAt: Date.now(), lastUsedAt: null }
            : item,
        ),
      );
      record([{ action: "rotated the API key", target: { label: secret.name }, category: "API keys" }]);
      return { value, prefix: secret.prefix, last4: value.slice(-4) };
    },

    revokeKey: async (secret: SecretRowSecret) => {
      await request();
      setKeys((current) =>
        current.map((item) => (item.id === secret.id ? { ...item, status: "revoked" } : item)),
      );
      record([
        { action: "revoked the API key", target: { label: secret.name }, category: "API keys", tone: "danger" },
      ]);
    },

    loadOlder: async () => {
      await request();
      setLog((current) => [...current, ...seedOlderLog(startedAt)]);
      setHasOlder(false);
    },

    scheduleDeletion: () => {
      const date = new Date(Date.now() + 7 * 86_400_000);
      setDeletion(
        date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      );
      record([{ action: "scheduled the workspace for deletion", category: "General", tone: "danger" }]);
    },

    cancelDeletion: () => {
      setDeletion(null);
      record([{ action: "cancelled the deletion of the workspace", category: "General" }]);
    },

    recordExport: () => record([{ action: "exported the workspace settings", category: "General" }]),
  };
}

export type Workspace = ReturnType<typeof useWorkspace>;
