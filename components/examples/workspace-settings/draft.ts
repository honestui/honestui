import type {
  AuditLogChange,
  AuditLogEntry,
} from "@/registry/default/product/audit-log/audit-log";
import type { ChangeReviewChange } from "@/registry/default/product/change-review/change-review";
import {
  diffGrants,
  resolvePermission,
  type PermissionCellValue,
} from "@/registry/default/product/permission-matrix/permission-matrix";
import { getParentIndex } from "@/registry/default/product/permission-matrix/permission-matrix-utils";

import {
  ABILITIES,
  MARKS,
  MEMBERS,
  PUBLIC_LINK_COUNT,
  PUBLIC_LINKS,
  RESOURCES,
  ROLE_NAMES,
  ROLE_PLURALS,
  ROLES,
  SESSIONS,
  SIGN_ON,
  TIME_ZONES,
  WEEK_STARTS,
  domainOf,
  list,
  plural,
  type Member,
  type Option,
  type RoleId,
  type SectionId,
  type Settings,
} from "./data";

export type Change = { section: SectionId; record: ChangeReviewChange };

/** What saving will do to people, worked out from the settings themselves. */
export type Effect = { id: string; tone: "info" | "warning"; text: string };

const parents = getParentIndex(RESOURCES);
const RESOURCE_IDS = RESOURCES.flatMap((resource) => [
  resource.id,
  ...(resource.children ?? []).map((child) => child.id),
]);
const RESOURCE_NAMES = new Map(
  RESOURCES.flatMap((resource) => [resource, ...(resource.children ?? [])]).map((resource) => [
    resource.id,
    resource.name,
  ]),
);

const labelOf = (options: Option[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

const CELL: Record<PermissionCellValue, string> = {
  allow: "Allowed",
  deny: "Denied",
  inherit: "Inherited",
};

const personName = (id: string) => MEMBERS.find((member) => member.id === id)?.name ?? id;

type Field = {
  section: SectionId;
  id: string;
  label: string;
  read: (settings: Settings) => string | boolean;
  type?: "boolean";
};

const FIELDS: Field[] = [
  { section: "general", id: "name", label: "Name", read: (s) => s.name.trim() },
  { section: "general", id: "address", label: "Address", read: (s) => s.address },
  { section: "general", id: "mark", label: "Mark color", read: (s) => MARKS[s.mark].name },
  { section: "general", id: "notices", label: "Account notices", read: (s) => personName(s.noticesTo) },
  { section: "general", id: "time-zone", label: "Time zone", read: (s) => labelOf(TIME_ZONES, s.timeZone) },
  { section: "general", id: "week", label: "First day", read: (s) => labelOf(WEEK_STARTS, s.weekStart) },
  { section: "security", id: "two-factor", label: "Require two-factor", read: (s) => s.requireTwoFactor, type: "boolean" },
  { section: "security", id: "single-sign-on", label: "Single sign-on", read: (s) => labelOf(SIGN_ON, s.singleSignOn) },
  { section: "security", id: "session", label: "Session length", read: (s) => labelOf(SESSIONS, s.session) },
  { section: "security", id: "public-links", label: "Public links", read: (s) => labelOf(PUBLIC_LINKS, s.publicLinks) },
];

/** Every difference between the saved settings and the draft, in section order. */
export function changesBetween(saved: Settings, draft: Settings, members: Member[]): Change[] {
  const changes: Change[] = [];

  for (const member of members) {
    const before = saved.memberRoles[member.id];
    const after = draft.memberRoles[member.id];
    if (before !== after) {
      changes.push({
        section: "members",
        record: {
          id: `member:${member.id}`,
          label: member.name,
          groups: ["Members"],
          before: ROLE_NAMES[before],
          after: ROLE_NAMES[after],
        },
      });
    }
  }

  for (const change of diffGrants(saved.grants, draft.grants)) {
    changes.push({
      section: "roles",
      record: {
        id: `grant:${change.roleId}:${change.resourceId}`,
        label: RESOURCE_NAMES.get(change.resourceId) ?? change.resourceId,
        groups: ["Roles", ROLE_NAMES[change.roleId as RoleId]],
        before: CELL[change.from],
        after: CELL[change.to],
      },
    });
  }

  for (const field of FIELDS) {
    const before = field.read(saved);
    const after = field.read(draft);
    if (before !== after) {
      changes.push({
        section: field.section,
        record: {
          id: field.id,
          label: field.label,
          groups: [field.section === "general" ? "General" : "Security"],
          type: field.type,
          before,
          after,
        },
      });
    }
  }

  const added = draft.domains.filter((domain) => !saved.domains.includes(domain));
  const removed = saved.domains.filter((domain) => !draft.domains.includes(domain));
  if (added.length > 0 || removed.length > 0) {
    changes.push({
      section: "security",
      record: { id: "domains", kind: "list", label: "Email domains", groups: ["Security"], added, removed },
    });
  }

  return changes;
}

const can = (settings: Settings, role: RoleId, resourceId: string) =>
  resolvePermission(settings.grants, role, resourceId, { roles: ROLES, parents }).value === "allow";

function abilityChanges(
  before: { settings: Settings; role: RoleId },
  after: { settings: Settings; role: RoleId },
) {
  const gained: string[] = [];
  const lost: string[] = [];
  for (const id of RESOURCE_IDS) {
    const had = can(before.settings, before.role, id);
    const has = can(after.settings, after.role, id);
    if (has && !had) gained.push(ABILITIES[id]);
    if (had && !has) lost.push(ABILITIES[id]);
  }
  return { gained, lost };
}

/** Names up to three, then counts the rest. */
const some = (items: string[]) =>
  items.length <= 3 ? list(items) : list([...items.slice(0, 2), `${items.length - 2} more things`]);

export function effectsOf(saved: Settings, draft: Settings, members: Member[]): Effect[] {
  const effects: Effect[] = [];
  const add = (id: string, tone: Effect["tone"], text: string) => effects.push({ id, tone, text });

  const moved = members.filter((m) => saved.memberRoles[m.id] !== draft.memberRoles[m.id]);
  for (const member of moved) {
    const { gained, lost } = abilityChanges(
      { settings: saved, role: saved.memberRoles[member.id] },
      { settings: draft, role: draft.memberRoles[member.id] },
    );
    if (gained.length) add(`gain:${member.id}`, "info", `${member.name} can ${some(gained)}.`);
    if (lost.length) add(`lose:${member.id}`, "warning", `${member.name} can no longer ${some(lost)}.`);
  }

  // People who keep their role, when what the role can do changes. A role can
  // also change because the one it builds on did.
  for (const role of ["admin", "editor", "viewer"] as const) {
    const holders = members.filter((m) => draft.memberRoles[m.id] === role && !moved.includes(m));
    if (holders.length === 0) continue;
    const { gained, lost } = abilityChanges({ settings: saved, role }, { settings: draft, role });
    const who =
      holders.length === 1
        ? holders[0].name
        : plural(holders.length, role, ROLE_PLURALS[role]);
    if (gained.length) add(`gain:${role}`, "info", `${who} can ${some(gained)}.`);
    if (lost.length) add(`lose:${role}`, "warning", `${who} can no longer ${some(lost)}.`);
  }

  if (saved.address !== draft.address) {
    add("address", "info", `Links to app.osier.example/${saved.address} redirect for 90 days, then stop working.`);
  }

  if (draft.requireTwoFactor && !saved.requireTwoFactor) {
    const missing = members.filter((m) => !m.twoFactor);
    if (missing.length) {
      add(
        "two-factor",
        "warning",
        `${list(missing.map((m) => m.name))} must set up two-factor at their next sign-in.`,
      );
    }
  }
  if (!draft.requireTwoFactor && saved.requireTwoFactor) {
    add("two-factor", "warning", "A password alone is enough to sign in.");
  }

  if (draft.singleSignOn === "required" && saved.singleSignOn !== "required") {
    const outside = members.filter((m) => domainOf(m.email) !== "osier.example");
    add("sso", "info", "Passwords stop working. Everyone signs in through your identity provider.");
    if (outside.length) {
      add(
        "sso-outside",
        "warning",
        `${list(outside.map((m) => m.name))} ${outside.length === 1 ? "is" : "are"} not in your identity provider and cannot sign in.`,
      );
    }
  }
  if (draft.singleSignOn === "off" && saved.singleSignOn !== "off") {
    add("sso", "warning", "Anyone who signs in through your identity provider needs a password instead.");
  }

  const sessionRank = (value: string) => SESSIONS.findIndex((session) => session.value === value);
  if (sessionRank(draft.session) < sessionRank(saved.session)) {
    add(
      "session",
      "info",
      `Anyone signed in for more than ${labelOf(SESSIONS, draft.session)} is signed out.`,
    );
  }

  if (draft.publicLinks !== saved.publicLinks) {
    if (draft.publicLinks === "off") {
      add("links", "warning", `${PUBLIC_LINK_COUNT} shared links stop working.`);
    } else if (draft.publicLinks === "members" && saved.publicLinks === "anyone") {
      add("links", "warning", `${PUBLIC_LINK_COUNT} shared links stop opening for people outside the workspace.`);
    }
  }

  for (const domain of saved.domains.filter((d) => !draft.domains.includes(d))) {
    const people = members.filter((m) => domainOf(m.email) === domain);
    const keep =
      people.length === 0
        ? ""
        : ` ${people.length === 1 ? `${people[0].name} keeps` : `${plural(people.length, "member")} keep`} access.`;
    add(`domain:${domain}`, "info", `New invitations to ${domain} are refused.${keep}`);
  }

  return effects;
}

export type Problem = { section: SectionId; setting: string; text: string };

export function problemsIn(draft: Settings): Problem[] {
  const problems: Problem[] = [];
  if (draft.name.trim() === "") {
    problems.push({ section: "general", setting: "name", text: "Enter a name." });
  }
  if (!/^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/.test(draft.address)) {
    problems.push({
      section: "general",
      setting: "address",
      text: "Use 3 to 32 lowercase letters, numbers, or hyphens.",
    });
  }
  return problems;
}

type NewEntry = Pick<AuditLogEntry, "action" | "target" | "category" | "changes">;

/** One line of activity for each thing that was changed. */
export function entriesFor(changes: Change[]): NewEntry[] {
  const toLog = ({ record }: Change): AuditLogChange =>
    record.kind === "list"
      ? { kind: "list", label: record.label, added: record.added, removed: record.removed }
      : { label: record.label, before: record.before, after: record.after };

  const entries: NewEntry[] = [];
  const roles = new Map<string, Change[]>();
  const sections = new Map<SectionId, Change[]>();

  for (const change of changes) {
    if (change.section === "members" && change.record.kind !== "list") {
      entries.push({
        action: "changed the role of",
        target: { label: change.record.label },
        category: "Members",
        changes: [{ label: "Role", before: change.record.before, after: change.record.after }],
      });
    } else if (change.section === "roles") {
      const role = change.record.groups?.[1] ?? "";
      roles.set(role, [...(roles.get(role) ?? []), change]);
    } else {
      sections.set(change.section, [...(sections.get(change.section) ?? []), change]);
    }
  }
  for (const [role, group] of roles) {
    entries.push({
      action: "changed",
      target: { label: `${role} permissions` },
      category: "Roles",
      changes: group.map(toLog),
    });
  }
  for (const [section, group] of sections) {
    const name = section === "general" ? "General" : "Security";
    entries.push({
      action: `changed the ${name.toLowerCase()} settings`,
      category: name,
      changes: group.map(toLog),
    });
  }
  return entries;
}
