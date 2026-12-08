import type { ComponentType } from "react";

/* Loaded one at a time, so a preview only ships the block it shows. */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loader = () => Promise<ComponentType<any>>;

const LOADERS: Record<string, Loader> = {
  "shell-sidebar": () => import("@/registry/default/saas/blocks/shell-sidebar").then((m) => m.ShellSidebar),
  "shell-three-pane": () => import("@/registry/default/saas/blocks/shell-three-pane").then((m) => m.ShellThreePane),
  "auth-sign-in": () => import("@/registry/default/saas/blocks/auth-sign-in").then((m) => m.AuthSignIn),
  "auth-sign-up-steps": () => import("@/registry/default/saas/blocks/auth-sign-up-steps").then((m) => m.AuthSignUpSteps),
  "auth-verify-code": () => import("@/registry/default/saas/blocks/auth-verify-code").then((m) => m.AuthVerifyCode),
  "onboarding-workspace-setup": () => import("@/registry/default/saas/blocks/onboarding-workspace-setup").then((m) => m.OnboardingWorkspaceSetup),
  "onboarding-first-run": () => import("@/registry/default/saas/blocks/onboarding-first-run").then((m) => m.OnboardingFirstRun),
  "dashboard-overview": () => import("@/registry/default/saas/blocks/dashboard-overview").then((m) => m.DashboardOverview),
  "dashboard-usage-limits": () => import("@/registry/default/saas/blocks/dashboard-usage-limits").then((m) => m.DashboardUsageLimits),
  "dashboard-activity-stream": () => import("@/registry/default/saas/blocks/dashboard-activity-stream").then((m) => m.DashboardActivityStream),
  "data-documents-table": () => import("@/registry/default/saas/blocks/data-documents-table").then((m) => m.DataDocumentsTable),
  "data-approval-board": () => import("@/registry/default/saas/blocks/data-approval-board").then((m) => m.DataApprovalBoard),
  "data-record-detail": () => import("@/registry/default/saas/blocks/data-record-detail").then((m) => m.DataRecordDetail),
  "settings-profile": () => import("@/registry/default/saas/blocks/settings-profile").then((m) => m.SettingsProfile),
  "settings-notifications": () => import("@/registry/default/saas/blocks/settings-notifications").then((m) => m.SettingsNotifications),
  "settings-api-keys": () => import("@/registry/default/saas/blocks/settings-api-keys").then((m) => m.SettingsApiKeys),
  "settings-security": () => import("@/registry/default/saas/blocks/settings-security").then((m) => m.SettingsSecurity),
  "billing-overview": () => import("@/registry/default/saas/blocks/billing-overview").then((m) => m.BillingOverview),
  "billing-change-plan": () => import("@/registry/default/saas/blocks/billing-change-plan").then((m) => m.BillingChangePlan),
  "billing-invoices": () => import("@/registry/default/saas/blocks/billing-invoices").then((m) => m.BillingInvoices),
  "team-members": () => import("@/registry/default/saas/blocks/team-members").then((m) => m.TeamMembers),
  "team-roles": () => import("@/registry/default/saas/blocks/team-roles").then((m) => m.TeamRoles),
  "command-palette": () => import("@/registry/default/saas/blocks/command-palette").then((m) => m.CommandPalette),
  "notifications-panel": () => import("@/registry/default/saas/blocks/notifications-panel").then((m) => m.NotificationsPanel),
  "share-dialog": () => import("@/registry/default/saas/blocks/share-dialog").then((m) => m.ShareDialog),
};

export async function loadSaasBlock(name: string) {
  return LOADERS[name]?.() ?? null;
}
