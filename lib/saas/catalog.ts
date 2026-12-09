/**
 * The Honest UI SaaS catalog. Data only: the registry, the preview route, and
 * the gallery read their block list from here.
 *
 * SaaS blocks are the inside of a product: shells, sign-in, settings, billing.
 * Every example is the same workspace, Recto, so the blocks fit together.
 */

export interface SaasCategory {
  slug: string;
  name: string;
  /** One line for the gallery. */
  summary: string;
}

export interface SaasBlock {
  /** Registry name, and the file it installs. */
  name: string;
  /** The export to import. */
  component: string;
  title: string;
  category: string;
  description: string;
  /** A fixed preview height, for blocks that fill a screen. */
  previewHeight?: { desktop: number; mobile: number };
}

export const SAAS_CATEGORIES: SaasCategory[] = [
  { slug: "shells", name: "App shells", summary: "The frame every screen sits in" },
  { slug: "auth", name: "Authentication", summary: "Sign in, sign up, and verify" },
  { slug: "onboarding", name: "Onboarding", summary: "The first minutes in a workspace" },
  { slug: "dashboards", name: "Dashboards", summary: "Where things stand, at a glance" },
  { slug: "data", name: "Records", summary: "Tables, boards, and the page for one record" },
  { slug: "settings", name: "Settings", summary: "Profile, notifications, keys, and security" },
  { slug: "billing", name: "Billing", summary: "Plans, usage, and invoices" },
  { slug: "team", name: "Team", summary: "Members, invitations, and roles" },
  { slug: "overlays", name: "Overlays", summary: "Command menu, inbox, and sharing" },
];

const SCREEN = { desktop: 820, mobile: 780 };

export const SAAS_BLOCKS: SaasBlock[] = [
  {
    name: "shell-sidebar",
    component: "ShellSidebar",
    title: "Sidebar shell",
    category: "shells",
    description: "The app frame: a workspace sidebar that folds to a rail, beside an approvals queue under a three-week timeline of what is due.",
    previewHeight: SCREEN,
  },
  {
    name: "shell-three-pane",
    component: "ShellThreePane",
    title: "Three-pane shell",
    category: "shells",
    description: "A queue, the open document with its changes and comments, and its approvers, in panes you can resize.",
    previewHeight: SCREEN,
  },
  {
    name: "auth-sign-in",
    component: "AuthSignIn",
    title: "Sign in",
    category: "auth",
    description: "Password or a one-time link, single sign-on and recent accounts, with a preview of the workspace that turns to whoever is signing in.",
    previewHeight: SCREEN,
  },
  {
    name: "auth-sign-up-steps",
    component: "AuthSignUpSteps",
    title: "Sign up in steps",
    category: "auth",
    description: "Three short steps that build the workspace, and the route its first request will take, as you type.",
    previewHeight: SCREEN,
  },
  {
    name: "auth-verify-code",
    component: "AuthVerifyCode",
    title: "Verify a code",
    category: "auth",
    description: "Code entry beside the email open in a cropped mail client, matching digit by digit as you type.",
    previewHeight: SCREEN,
  },
  {
    name: "onboarding-workspace-setup",
    component: "OnboardingWorkspaceSetup",
    title: "Workspace setup",
    category: "onboarding",
    description: "Name, color, and first approval rule, with the real Documents page beside the form redrawing as you choose.",
    previewHeight: SCREEN,
  },
  {
    name: "onboarding-first-run",
    component: "OnboardingFirstRun",
    title: "First run",
    category: "onboarding",
    description: "An empty Documents page with a drop zone, a shelf of contract templates shown as first pages, and a checklist that ticks itself off.",
  },
  {
    name: "dashboard-overview",
    component: "DashboardOverview",
    title: "Overview dashboard",
    category: "dashboards",
    description: "Figures that pick the chart, this period against the last, and where documents wait: each stage, the slowest called out, and who it waits on.",
  },
  {
    name: "dashboard-usage-limits",
    component: "DashboardUsageLimits",
    title: "Usage against limits",
    category: "dashboards",
    description: "This month's usage against the plan: a forecast that shows the day you'll hit each limit, and an alert line you drag.",
  },
  {
    name: "dashboard-activity-stream",
    component: "DashboardActivityStream",
    title: "Activity stream",
    category: "dashboards",
    description: "What happened in the workspace, by day and by document: a 14-day strip to jump through, filters by person and kind, and new events that wait behind a pill.",
  },
  {
    name: "data-documents-table",
    component: "DataDocumentsTable",
    title: "Documents table",
    category: "data",
    description: "Documents grouped by stage under a due-date track; press a pin to select its row, then move, remind, assign, or archive in bulk, with undo.",
  },
  {
    name: "data-approval-board",
    component: "DataApprovalBoard",
    title: "Approval board",
    category: "data",
    description: "Documents as cards in stages, dragged or carried from the keyboard; Approved only takes cards everyone has approved.",
  },
  {
    name: "data-record-detail",
    component: "DataRecordDetail",
    title: "Record page",
    category: "data",
    description: "One document: its approval path drawn across the top, its activity with quoted clauses, and properties edited in place.",
  },
  {
    name: "settings-profile",
    component: "SettingsProfile",
    title: "Profile settings",
    category: "settings",
    description: "Name, photo, and time preferences, with your working day drawn against your approvers' as you change time zone, and a bar that holds unsaved changes.",
  },
  {
    name: "settings-notifications",
    component: "SettingsNotifications",
    title: "Notification settings",
    category: "settings",
    description: "Which events reach you and where, with quiet hours you drag on a day and a preview of tomorrow as it would arrive.",
  },
  {
    name: "settings-api-keys",
    component: "SettingsApiKeys",
    title: "API keys",
    category: "settings",
    description: "Keys with scopes and two weeks of activity; create one and see it once, rotate with an overlap, or revoke by typing its name.",
  },
  {
    name: "settings-security",
    component: "SettingsSecurity",
    title: "Security settings",
    category: "settings",
    description: "A summary of what protects your account and the next step to take, then two-step sign-in, passkeys, signed-in devices with a 30-day usage strip each, and the actions you can't undo.",
  },
  {
    name: "billing-overview",
    component: "BillingOverview",
    title: "Billing overview",
    category: "billing",
    description: "The plan, the next charge drawn as the invoice it becomes, a seat map with add-seats pricing, and the card on file.",
  },
  {
    name: "billing-change-plan",
    component: "BillingChangePlan",
    title: "Change plan",
    category: "billing",
    description: "Pick a plan, cycle, and seats; see exactly what you gain or lose and a live receipt of today's prorated charge.",
  },
  {
    name: "billing-invoices",
    component: "BillingInvoices",
    title: "Invoice history",
    category: "billing",
    description: "Every invoice by year: a month strip that opens each invoice, full invoice previews, and a way to pay a failed one.",
  },
  {
    name: "team-members",
    component: "TeamMembers",
    title: "Team members",
    category: "team",
    description: "Seats drawn as the people in them, invitations that take a seat as you type, and what each person is approving right now.",
  },
  {
    name: "team-roles",
    component: "TeamRoles",
    title: "Roles and permissions",
    category: "team",
    description: "A role in one plain sentence, compared line by line with another, with the differences lit; duplicate a role to make your own.",
  },
  {
    name: "command-palette",
    component: "CommandPalette",
    title: "Command menu",
    category: "overlays",
    description: "Search and act from the keyboard, with a live preview and pages that open inside the menu.",
    previewHeight: SCREEN,
  },
  {
    name: "notifications-panel",
    component: "NotificationsPanel",
    title: "Notifications inbox",
    category: "overlays",
    description: "What needs you, as small actionable cards: approve or reply in place, snooze to a picked time, archive with undo.",
    previewHeight: SCREEN,
  },
  {
    name: "share-dialog",
    component: "ShareDialog",
    title: "Share dialog",
    category: "overlays",
    description: "Invite people, set who can do what, and choose what the link allows, with a row of dots that fills to show exactly who can open it.",
    previewHeight: SCREEN,
  },
];

export function getSaasBlock(name: string) {
  return SAAS_BLOCKS.find((block) => block.name === name);
}

export function getSaasBlocks(category: string) {
  return SAAS_BLOCKS.filter((block) => block.category === category);
}

/** The docs page for a block, at its own heading. */
export function getSaasDocsHref(block: SaasBlock) {
  const anchor = block.title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

  return `/docs/saas/${block.category}#${anchor}`;
}

export function getSaasPreviewHref(name: string) {
  return `/examples/saas/${name}`;
}
