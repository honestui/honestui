import type { AuditLogEntry } from "@/registry/default/product/audit-log/audit-log";
import type {
  PermissionGrants,
  PermissionResource,
  PermissionRole,
} from "@/registry/default/product/permission-matrix/permission-matrix";
import type { SecretRowSecret } from "@/registry/default/product/secret-row/secret-row";

export type RoleId = "owner" | "admin" | "editor" | "viewer";
export type SectionId = "members" | "roles" | "general" | "security" | "keys" | "activity";
export type MarkId = "ink" | "blue" | "green" | "amber" | "plum";

export type Member = {
  id: string;
  name: string;
  email: string;
  role: RoleId;
  lastActive: string;
  twoFactor: boolean;
  color: "indigo" | "orange" | "mint" | "sky" | "grass" | "iris" | "purple" | "pink" | "crimson" | "gold" | "cyan";
};

export type Invite = { id: string; email: string; role: RoleId; sent: string };

export type Settings = {
  name: string;
  address: string;
  mark: MarkId;
  noticesTo: string;
  timeZone: string;
  weekStart: "monday" | "sunday";
  requireTwoFactor: boolean;
  singleSignOn: "off" | "optional" | "required";
  session: string;
  publicLinks: "anyone" | "members" | "off";
  domains: string[];
  grants: PermissionGrants;
  memberRoles: Record<string, RoleId>;
};

export const SEATS = 15;
export const PUBLIC_LINK_COUNT = 38;
export const VIEWER_ID = "clara";
export const WORKSPACE_HOST = "osier.example";

export const ROLE_NAMES: Record<RoleId, string> = {
  owner: "Owner",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

/** How a role is counted: one editor, two editors. */
export const ROLE_PLURALS: Record<RoleId, string> = {
  owner: "owners",
  admin: "admins",
  editor: "editors",
  viewer: "viewers",
};

/** Roles a person can be given here. Ownership is not a role to hand out. */
export const ASSIGNABLE_ROLES: RoleId[] = ["admin", "editor", "viewer"];

export const MEMBERS: Member[] = [
  { id: "clara", name: "Clara Lindqvist", email: "clara@osier.example", role: "owner", lastActive: "Now", twoFactor: true, color: "indigo" },
  { id: "tobias", name: "Tobias Renner", email: "tobias@osier.example", role: "admin", lastActive: "12 minutes ago", twoFactor: true, color: "gold" },
  { id: "amara", name: "Amara Nwosu", email: "amara@osier.example", role: "admin", lastActive: "1 hour ago", twoFactor: true, color: "crimson" },
  { id: "jun", name: "Jun Takeda", email: "jun@osier.example", role: "editor", lastActive: "3 hours ago", twoFactor: true, color: "cyan" },
  { id: "ines", name: "Ines Caldeira", email: "ines@osier.example", role: "editor", lastActive: "Yesterday", twoFactor: false, color: "pink" },
  { id: "rhys", name: "Rhys Morgan-Bell", email: "rhys@osier.example", role: "editor", lastActive: "Yesterday", twoFactor: true, color: "grass" },
  { id: "noor", name: "Noor Haddad", email: "noor@osier.example", role: "editor", lastActive: "2 days ago", twoFactor: true, color: "purple" },
  { id: "mateus", name: "Mateus Viana", email: "mateus@osier.example", role: "editor", lastActive: "4 days ago", twoFactor: false, color: "orange" },
  { id: "kirsi", name: "Kirsi Aalto", email: "kirsi@osier.example", role: "viewer", lastActive: "5 days ago", twoFactor: true, color: "sky" },
  { id: "devika", name: "Devika Rao", email: "devika@osier.example", role: "viewer", lastActive: "Last week", twoFactor: true, color: "iris" },
  { id: "owen", name: "Owen Strand", email: "owen@pikewell.example", role: "viewer", lastActive: "3 months ago", twoFactor: false, color: "mint" },
];

export const INVITES: Invite[] = [
  { id: "lena", email: "lena@osier.example", role: "editor", sent: "Sent 2 days ago" },
  { id: "paul", email: "paul@osier.example", role: "viewer", sent: "Sent 6 days ago" },
];

export const ROLES: PermissionRole[] = [
  { id: "owner", name: "Owner", readOnly: true },
  { id: "admin", name: "Admin" },
  { id: "editor", name: "Editor", inheritsFrom: "viewer" },
  { id: "viewer", name: "Viewer" },
];

export const RESOURCES: PermissionResource[] = [
  {
    id: "projects",
    name: "Projects",
    description: "Boards, briefs, and comments",
    children: [
      { id: "projects.create", name: "Create projects" },
      { id: "projects.delete", name: "Delete projects" },
    ],
  },
  {
    id: "files",
    name: "Files",
    children: [
      { id: "files.share", name: "Share externally" },
      { id: "files.export", name: "Export in bulk" },
    ],
  },
  {
    id: "people",
    name: "People",
    children: [
      { id: "people.invite", name: "Invite people" },
      { id: "people.remove", name: "Remove people" },
    ],
  },
  { id: "billing", name: "Billing" },
  { id: "keys", name: "API keys" },
];

/** What a person can do with each permission, to finish "can …" and "can no longer …". */
export const ABILITIES: Record<string, string> = {
  projects: "open projects",
  "projects.create": "create projects",
  "projects.delete": "delete projects",
  files: "open files",
  "files.share": "share files outside the workspace",
  "files.export": "export files in bulk",
  people: "see the people list",
  "people.invite": "invite people",
  "people.remove": "remove people",
  billing: "manage billing",
  keys: "manage API keys",
};

export const DEFAULT_GRANTS: PermissionGrants = {
  owner: { projects: "allow", files: "allow", people: "allow", billing: "allow", keys: "allow" },
  admin: { projects: "allow", files: "allow", people: "allow", keys: "allow", billing: "deny" },
  editor: { "projects.create": "allow", "files.share": "allow", "people.invite": "allow" },
  viewer: {
    projects: "allow",
    "projects.create": "deny",
    "projects.delete": "deny",
    files: "allow",
    "files.share": "deny",
    "files.export": "deny",
  },
};

export const DEFAULT_SETTINGS: Settings = {
  name: "Osier",
  address: "osier",
  mark: "ink",
  noticesTo: "clara",
  timeZone: "Europe/Stockholm",
  weekStart: "monday",
  requireTwoFactor: false,
  singleSignOn: "optional",
  session: "30d",
  publicLinks: "anyone",
  domains: ["osier.example", "pikewell.example"],
  grants: DEFAULT_GRANTS,
  memberRoles: Object.fromEntries(MEMBERS.map((member) => [member.id, member.role])),
};

export const MARKS: Record<MarkId, { name: string; fill: string }> = {
  ink: { name: "Ink", fill: "#1c1c1e" },
  blue: { name: "Blue", fill: "#2f5bea" },
  green: { name: "Green", fill: "#1f7a54" },
  amber: { name: "Amber", fill: "#b4570a" },
  plum: { name: "Plum", fill: "#7a3e9d" },
};

export type Option = { value: string; label: string };

export const TIME_ZONES: Option[] = [
  { value: "Europe/Stockholm", label: "Stockholm" },
  { value: "Europe/London", label: "London" },
  { value: "America/New_York", label: "New York" },
  { value: "America/Los_Angeles", label: "Los Angeles" },
  { value: "Asia/Tokyo", label: "Tokyo" },
];

/** Shortest first, so a shorter session can be told from a longer one. */
export const SESSIONS: Option[] = [
  { value: "8h", label: "8 hours" },
  { value: "1d", label: "1 day" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
];

export const SIGN_ON: Option[] = [
  { value: "off", label: "Off" },
  { value: "optional", label: "Optional" },
  { value: "required", label: "Required" },
];

export const PUBLIC_LINKS: Option[] = [
  { value: "anyone", label: "Anyone with the link" },
  { value: "members", label: "Members only" },
  { value: "off", label: "Off" },
];

export const WEEK_STARTS: Option[] = [
  { value: "monday", label: "Monday" },
  { value: "sunday", label: "Sunday" },
];

export const KEY_EXPIRY: Option[] = [
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "365", label: "1 year" },
  { value: "never", label: "No expiry" },
];

export const KEY_SCOPES = ["projects:read", "projects:write", "files:read", "people:read"];

export type Section = { id: SectionId; name: string; group: string };

export const SECTIONS: Section[] = [
  { id: "members", name: "Members", group: "People" },
  { id: "roles", name: "Roles", group: "People" },
  { id: "general", name: "General", group: "Workspace" },
  { id: "security", name: "Security", group: "Workspace" },
  { id: "keys", name: "API keys", group: "Workspace" },
  { id: "activity", name: "Activity", group: "Workspace" },
];

/** Everything the search can open. A setting is scrolled to and marked. */
export const FINDABLE: { section: SectionId; setting?: string; label: string; also?: string }[] = [
  { section: "members", label: "Members", also: "people seats users team" },
  { section: "members", setting: "invitations", label: "Pending invitations", also: "invite resend" },
  { section: "roles", label: "Roles and permissions", also: "access admin editor viewer" },
  { section: "general", setting: "name", label: "Workspace name" },
  { section: "general", setting: "address", label: "Workspace address", also: "url link domain" },
  { section: "general", setting: "mark", label: "Mark color", also: "logo icon brand" },
  { section: "general", setting: "notices", label: "Account notices", also: "email contact" },
  { section: "general", setting: "time-zone", label: "Time zone" },
  { section: "general", setting: "week", label: "First day of the week", also: "calendar" },
  { section: "general", setting: "export", label: "Export settings", also: "download backup" },
  { section: "general", setting: "delete", label: "Delete workspace", also: "remove close" },
  { section: "security", setting: "two-factor", label: "Two-factor authentication", also: "2fa mfa" },
  { section: "security", setting: "single-sign-on", label: "Single sign-on", also: "sso saml identity" },
  { section: "security", setting: "session", label: "Session length", also: "sign out timeout" },
  { section: "security", setting: "domains", label: "Email domains", also: "allowed invite" },
  { section: "security", setting: "public-links", label: "Public links", also: "sharing" },
  { section: "keys", label: "API keys", also: "token secret" },
  { section: "activity", label: "Activity", also: "audit log history" },
];

const DAY = 86_400_000;
const HOUR = 3_600_000;

export function seedKeys(now: number): SecretRowSecret[] {
  return [
    {
      id: "build",
      name: "Build server",
      prefix: "osk_live_",
      last4: "8d3c",
      createdAt: now - 214 * DAY,
      lastUsedAt: now - 4 * 60_000,
      scopes: ["projects:read", "projects:write"],
    },
    {
      id: "reporting",
      name: "Weekly report",
      prefix: "osk_live_",
      last4: "e71f",
      createdAt: now - 81 * DAY,
      lastUsedAt: now - 2 * DAY,
      expiresAt: now + 9 * DAY,
      scopes: ["projects:read", "people:read"],
    },
    {
      id: "prototype",
      name: "Prototype",
      prefix: "osk_test_",
      last4: "20ab",
      createdAt: now - 160 * DAY,
      lastUsedAt: null,
      scopes: ["files:read"],
    },
  ];
}

const clara = { id: "clara", name: "Clara Lindqvist" };
const tobias = { id: "tobias", name: "Tobias Renner" };
const amara = { id: "amara", name: "Amara Nwosu" };
const buildServer = { id: "key-build", name: "Build server", kind: "api" as const };

export function seedLog(now: number): AuditLogEntry[] {
  return [
    {
      id: "log-a",
      actor: { id: "jun", name: "Jun Takeda" },
      action: "shared by link",
      target: { label: "Harbour signage, final.pdf" },
      timestamp: now - 3 * HOUR,
      category: "Sharing",
      details: [{ label: "Opens for", value: "Anyone with the link" }],
    },
    {
      id: "log-b",
      actor: { id: "mateus", name: "Mateus Viana" },
      action: "signed in on a new device",
      timestamp: now - DAY - 2 * HOUR,
      category: "Security",
      details: [
        { label: "IP address", value: "203.0.113.80", mono: true },
        { label: "Session", value: "Safari on iPhone" },
      ],
    },
    {
      id: "log-1",
      actor: tobias,
      action: "sent an editor invitation to",
      target: { label: "lena@osier.example" },
      timestamp: now - 2 * DAY - 2 * HOUR,
      category: "Members",
    },
    {
      id: "log-2",
      actor: amara,
      action: "changed",
      target: { label: "Editor permissions" },
      timestamp: now - 2 * DAY - 5 * HOUR,
      category: "Roles",
      changes: [{ label: "Invite people", before: "Inherited", after: "Allowed" }],
      details: [
        { label: "IP address", value: "203.0.113.24", mono: true },
        { label: "Session", value: "Firefox on macOS" },
      ],
    },
    {
      id: "log-3",
      actor: buildServer,
      action: "was refused",
      target: { label: "people:read" },
      timestamp: now - 3 * DAY - HOUR,
      category: "API keys",
      tone: "danger",
      details: [
        { label: "Reason", value: "The key does not have this scope" },
        { label: "IP address", value: "198.51.100.7", mono: true },
      ],
    },
    {
      id: "log-4",
      actor: clara,
      action: "changed the security settings",
      timestamp: now - 5 * DAY - 3 * HOUR,
      category: "Security",
      changes: [
        { label: "Single sign-on", before: "Off", after: "Optional" },
        { kind: "list", label: "Email domains", added: ["pikewell.example"] },
      ],
    },
    {
      id: "log-5",
      actor: tobias,
      action: "sent a viewer invitation to",
      target: { label: "paul@osier.example" },
      timestamp: now - 6 * DAY,
      category: "Members",
    },
    {
      id: "log-6",
      actor: clara,
      action: "removed",
      target: { label: "Bram Okkerse" },
      timestamp: now - 6 * DAY - 4 * HOUR,
      category: "Members",
      tone: "danger",
    },
  ];
}

export function seedOlderLog(now: number): AuditLogEntry[] {
  return [
    {
      id: "log-7",
      actor: amara,
      action: "rotated the API key",
      target: { label: "Build server" },
      timestamp: now - 12 * DAY,
      category: "API keys",
    },
    {
      id: "log-8",
      actor: clara,
      action: "changed the role of",
      target: { label: "Amara Nwosu" },
      timestamp: now - 19 * DAY,
      category: "Members",
      changes: [{ label: "Role", before: "Editor", after: "Admin" }],
    },
    {
      id: "log-9",
      actor: clara,
      action: "changed the general settings",
      timestamp: now - 26 * DAY,
      category: "General",
      changes: [{ label: "Time zone", before: "London", after: "Stockholm" }],
    },
  ];
}

export const initials = (name: string) =>
  name
    .split(/[\s-]+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export const domainOf = (email: string) => email.slice(email.lastIndexOf("@") + 1).toLowerCase();

/** "Ines", "Ines and Mateus", "Ines, Mateus, and Owen". */
export const list = (items: string[]) =>
  new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(items);

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;
