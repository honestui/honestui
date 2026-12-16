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
  { slug: "shells", name: "App shells", summary: "Navigation, workspaces and document panes" },
  { slug: "auth", name: "Authentication", summary: "Sign in, sign up, and verify" },
  { slug: "onboarding", name: "Onboarding", summary: "The first minutes in a workspace" },
  { slug: "dashboards", name: "Dashboards", summary: "Trends, usage and recent activity" },
  { slug: "data", name: "Records", summary: "Tables, boards and record details" },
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
    description: "Switch workspaces, pin documents and review upcoming deadlines.",
    previewHeight: SCREEN,
  },
  {
    name: "shell-three-pane",
    component: "ShellThreePane",
    title: "Three-pane shell",
    category: "shells",
    description: "Resize the queue, document and approval panes as you work.",
    previewHeight: SCREEN,
  },
  {
    name: "auth-sign-in",
    component: "AuthSignIn",
    title: "Sign in",
    category: "auth",
    description: "Sign in by email, password or SSO, or pick a recent account.",
    previewHeight: SCREEN,
  },
  {
    name: "auth-sign-up-steps",
    component: "AuthSignUpSteps",
    title: "Sign up in steps",
    category: "auth",
    description: "Build a workspace and its first approval route in three steps.",
    previewHeight: SCREEN,
  },
  {
    name: "auth-verify-code",
    component: "AuthVerifyCode",
    title: "Verify a code",
    category: "auth",
    description: "Type or paste a one-time code beside a matching email preview.",
    previewHeight: SCREEN,
  },
  {
    name: "onboarding-workspace-setup",
    component: "OnboardingWorkspaceSetup",
    title: "Workspace setup",
    category: "onboarding",
    description: "Preview a workspace as you choose its name, color and rules.",
    previewHeight: SCREEN,
  },
  {
    name: "onboarding-first-run",
    component: "OnboardingFirstRun",
    title: "First run",
    category: "onboarding",
    description: "Upload a document or start with a template and invite a teammate.",
  },
  {
    name: "dashboard-overview",
    component: "DashboardOverview",
    title: "Overview dashboard",
    category: "dashboards",
    description: "Compare trends, inspect bottlenecks and export team data.",
  },
  {
    name: "dashboard-usage-limits",
    component: "DashboardUsageLimits",
    title: "Usage against limits",
    category: "dashboards",
    description: "Forecast plan limits and adjust alert thresholds on the chart.",
  },
  {
    name: "dashboard-activity-stream",
    component: "DashboardActivityStream",
    title: "Activity stream",
    category: "dashboards",
    description: "Filter workspace activity by person, date and event type.",
  },
  {
    name: "data-documents-table",
    component: "DataDocumentsTable",
    title: "Documents table",
    category: "data",
    description: "Select documents on a timeline and update them in bulk.",
  },
  {
    name: "data-approval-board",
    component: "DataApprovalBoard",
    title: "Approval board",
    category: "data",
    description: "Move cards by drag or keyboard and undo a stage change.",
  },
  {
    name: "data-record-detail",
    component: "DataRecordDetail",
    title: "Record page",
    category: "data",
    description: "Follow a document’s approval path and edit its properties in place.",
  },
  {
    name: "settings-profile",
    component: "SettingsProfile",
    title: "Profile settings",
    category: "settings",
    description: "Preview profile edits and see where working hours overlap.",
  },
  {
    name: "settings-notifications",
    component: "SettingsNotifications",
    title: "Notification settings",
    category: "settings",
    description: "Set delivery channels, try quiet hours and preview a day of alerts.",
  },
  {
    name: "settings-api-keys",
    component: "SettingsApiKeys",
    title: "API keys",
    category: "settings",
    description: "Inspect recent calls, choose scopes and rotate a sample key.",
  },
  {
    name: "settings-security",
    component: "SettingsSecurity",
    title: "Security settings",
    category: "settings",
    description: "Review sign-in methods, recovery options and active sessions.",
  },
  {
    name: "billing-overview",
    component: "BillingOverview",
    title: "Billing overview",
    category: "billing",
    description: "Inspect the next invoice, price extra seats and update the card.",
  },
  {
    name: "billing-change-plan",
    component: "BillingChangePlan",
    title: "Change plan",
    category: "billing",
    description: "Check features and prorated charges before changing plans.",
  },
  {
    name: "billing-invoices",
    component: "BillingInvoices",
    title: "Invoice history",
    category: "billing",
    description: "Explore monthly spend, inspect an invoice and retry payment.",
  },
  {
    name: "team-members",
    component: "TeamMembers",
    title: "Team members",
    category: "team",
    description: "Invite teammates, assign roles and track how many seats remain.",
  },
  {
    name: "team-roles",
    component: "TeamRoles",
    title: "Roles and permissions",
    category: "team",
    description: "Compare permissions side by side and create a custom role.",
  },
  {
    name: "command-palette",
    component: "CommandPalette",
    title: "Command menu",
    category: "overlays",
    description: "Search documents and run actions from a keyboard-first menu.",
    previewHeight: SCREEN,
  },
  {
    name: "notifications-panel",
    component: "NotificationsPanel",
    title: "Notifications inbox",
    category: "overlays",
    description: "Reply, approve, snooze or archive without leaving the inbox.",
    previewHeight: SCREEN,
  },
  {
    name: "share-dialog",
    component: "ShareDialog",
    title: "Share dialog",
    category: "overlays",
    description: "Choose roles, set an expiration date and copy a sharing link.",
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
