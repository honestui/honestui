import { expect, test as base } from "@playwright/test"
import { build } from "esbuild"

import type { workflows } from "./fixtures/block-workflows"

declare global {
  interface Window {
    workflows: typeof workflows
  }
}

const test = base.extend<{ settle: (success: boolean) => Promise<void> }, { bundle: string }>({
  bundle: [
    async ({}, provide) => {
      const result = await build({
        entryPoints: ["tests/e2e/fixtures/block-workflows.tsx"],
        bundle: true,
        write: false,
        format: "iife",
        jsx: "automatic",
        define: { "process.env.NODE_ENV": '"production"', "process.env": "{}" },
        loader: { ".css": "empty" },
      })
      await provide(result.outputFiles[0].text)
    },
    { scope: "worker", timeout: 120_000 },
  ],
  settle: async ({ page }, provide) => {
    await provide((success) => page.evaluate((ok) => window.workflows.settle(ok), success))
  },
})

test.beforeEach(async ({ page, bundle }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setContent('<main id="root"></main>')
  await page.addScriptTag({ content: bundle })
})

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test("keyboard previews never save and a rejected drop restores the card", async ({ page, settle }) => {
  await page.evaluate(() => window.workflows.mount("board"))
  const card = page.locator("[data-card]")
  const draft = page.locator('[data-column="Draft"] [data-card]')
  await card.press("Space")
  await card.press("ArrowRight")
  await card.press("Escape")
  await expect(draft).toBeFocused()
  expect(await page.evaluate(() => window.workflows.count())).toBe(0)
  await card.press("Shift+ArrowRight")
  await expect(draft).toHaveCount(0)
  await settle(false)
  await expect(draft).toBeFocused()
  expect(await page.evaluate(() => window.workflows.count())).toBe(1)
})

test("a rejected rename keeps the draft and makes one request per submission", async ({ page, settle }) => {
  await page.evaluate(() => window.workflows.mount("roles"))
  await page.getByRole("button", { name: "Duplicate to customize" }).click()
  await settle(true)
  const name = page.getByRole("textbox", { name: "Role name" })
  await name.fill("Legal reviewer")
  await name.press("Enter")
  await settle(false)
  await expect(page.getByRole("alert")).toContainText("Couldn’t save changes")
  await expect(name).toHaveValue("Legal reviewer")
  await name.press("Enter")
  await settle(true)
  await expect(page.getByRole("heading", { name: "Legal reviewer" })).toBeVisible()
  expect(await page.evaluate(() => window.workflows.count())).toBe(3)
})

test("failed uploads, approvals and invitations leave the first run retryable", async ({ page, settle }) => {
  await page.evaluate(() => window.workflows.mount("onboarding"))
  const upload = () => page.locator('input[type="file"]').setInputFiles({
    name: "Notes.pdf", mimeType: "application/pdf", buffer: Buffer.from("example"),
  })
  await upload()
  await settle(false)
  await expect(page.getByText(/Couldn’t upload/)).toBeVisible()
  await upload()
  await settle(true)
  const send = page.getByRole("button", { name: "Send Notes for approval" })
  await send.click()
  await expect(send).toBeDisabled()
  await settle(false)
  await expect(page.getByText(/Couldn’t send Notes/)).toBeVisible()
  await send.click()
  await settle(true)
  await page.getByRole("button", { name: "Invite someone" }).click()
  const email = page.getByRole("textbox")
  await email.fill("me@example.com")
  const invite = page.getByRole("button", { name: "Send invite" })
  await invite.click()
  await settle(false)
  await expect(email).toHaveValue("me@example.com")
  await invite.click()
  await settle(true)
  await expect(page.getByText("Invite sent to me@example.com.")).toBeAttached()
  expect(await page.evaluate(() => window.workflows.count())).toBe(6)
})

test("multiple invoices share one paid month and payment stays locked across disclosure changes", async ({ page, settle }) => {
  await page.evaluate(() => window.workflows.mount("invoices"))
  await expect(page.getByText("April 2026 · 3 invoices")).toBeVisible()
  await expect(page.getByText("$161.25").first()).toBeVisible()
  await expect(page.getByText("$174.15 · Payment due")).toBeVisible()
  await page.getByRole("button", { name: "Pay $12.90" }).click()
  const row = page.getByRole("button", { name: /April additional/ })
  await row.click()
  await row.click()
  await expect(page.getByRole("button", { name: /^Charging|^Pay \$12/ })).toBeDisabled()
  await settle(true)
  await expect(page.getByText("$174.15 · Paid")).toBeVisible()
  await expect(page.getByText(/23 Apr 2026/).first()).toBeVisible()
  await page.getByRole("button", { name: "Download 0002", exact: true }).first().click()
  await settle(false)
  await expect(page.getByText(/Couldn’t download 0002/).first()).toBeVisible()
})

test("schedule changes clamp the active week and skip invalid stages", async ({ page }) => {
  const range = page.getByRole("slider")
  await page.evaluate(() => window.workflows.timeline([0, 5, -1, 34, 12]))
  await expect(range).toHaveValue("39")
  await page.evaluate(() => window.workflows.timeline([0, 5, -1]))
  await expect(range).toHaveValue("4")
  await page.evaluate(() => window.workflows.timeline([]))
  await expect(range).toHaveCount(0)
})
