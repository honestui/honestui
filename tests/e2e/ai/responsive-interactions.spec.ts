import { expect, test, type Page } from "@playwright/test"

async function preview(page: Page, slug: string, name = `${slug}-demo`) {
  await page.goto(`/docs/ai/${slug}`)
  const panel = page.locator(`[data-component-preview="${name}"]`)
  await panel.scrollIntoViewIfNeeded()
  return panel.locator('[data-slot="preview"]').first()
}

const phone = { width: 320, height: 844 }

test("vertical arrow keys follow the rendered prompt grid when it reflows", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 940 })
  const panel = await preview(page, "prompt-suggestions")
  const tiles = panel.locator('[data-slot="prompt-suggestion"]')
  await expect(tiles).toHaveCount(4)
  await tiles.first().press("ArrowDown")
  await expect(tiles.nth(2)).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(tiles.first()).toBeFocused()
  await page.keyboard.press("End")
  await page.keyboard.press("ArrowUp")
  await expect(tiles.nth(1)).toBeFocused()

  await page.setViewportSize(phone)
  await tiles.first().press("ArrowDown")
  await expect(tiles.nth(1)).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await page.keyboard.press("ArrowUp")
  await expect(tiles.last()).toBeFocused()
  await expect(panel.locator('[data-slot="prompt-suggestion"][tabindex="0"]')).toHaveCount(1)
})

test("the web toggle affects only the prompts sent while it is on", async ({ page }) => {
  await page.setViewportSize(phone)
  const panel = await preview(page, "prompt-bar")
  const toggle = panel.getByRole("button", { name: "Search the web" })
  const field = panel.getByRole("textbox", { name: "Prompt" })
  await expect(toggle).toHaveAttribute("aria-pressed", "false")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-pressed", "true")
  await field.fill("Check recent orders")
  await field.press("Enter")
  await expect(panel.getByText("Included")).toBeVisible()
  await toggle.click()
  await expect(panel.getByText("Included")).toBeVisible()
  await field.fill("Use my files")
  await field.press("Enter")
  await expect(panel.locator("dd").first()).toHaveText("Use my files")
  await expect(panel.getByText("Included")).toHaveCount(0)
})

test("the chat can send a file on its own and retain feedback", async ({ page }) => {
  const panel = await preview(page, "chat-thread")
  const helpful = panel.getByRole("button", { name: "Helpful", exact: true })
  await helpful.click()
  await expect(helpful).toHaveAttribute("aria-pressed", "true")
  await panel.locator('input[type="file"]').setInputFiles({
    name: "ledger.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("invoice,amount\nABC,30"),
  })
  await panel.getByRole("button", { name: "Send", exact: true }).click()
  const sent = panel.locator('[data-slot="chat-message"][data-role="user"]').last()
  await expect(sent.locator('[data-slot="chat-message-attachments"]')).toHaveText("ledger.csv")
  await expect(sent.locator(":scope > div:empty")).toHaveCount(0)
  await expect(helpful).toHaveAttribute("aria-pressed", "true")
})

test("the full handoff opens a conversation and restores keyboard focus", async ({ page }) => {
  const panel = await preview(page, "agent-handoff")
  const trigger = panel.getByRole("button", { name: "View full context" })
  await trigger.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Order #48213" })
  await expect(dialog).toContainText("Can you refund the card I used to pay?")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test("a blocked event opens its reason and supports keyboard disclosure", async ({ page }) => {
  const panel = await preview(page, "guardrail-notice", "guardrail-notice-blocked")
  const event = panel.locator('[data-slot="guardrail-event"][data-action="blocked"]')
  const reason = event.getByText(/asking a pharmacist/)
  await expect(reason).toBeVisible()
  await event.locator("summary").press("Enter")
  await expect(reason).toBeHidden()
  await page.keyboard.press("Space")
  await expect(reason).toBeVisible()
})

test("collapsing and expanding the file tree preserves the selection", async ({ page }) => {
  const panel = await preview(page, "file-tree")
  const file = panel.getByText("invoice-row.tsx")
  await file.click()
  await panel.getByRole("button", { name: "Collapse all folders" }).click()
  await expect(file).toBeHidden()
  await panel.getByRole("button", { name: "Expand all folders" }).click()
  await expect(panel.getByRole("treeitem", { selected: true })).toContainText("invoice-row.tsx")
  await expect(panel.getByText("logo.svg")).toBeVisible()
})

test("retrying a failed web preview loads the sandboxed checkout", async ({ page }) => {
  const panel = await preview(page, "web-preview", "web-preview-error")
  await panel.getByRole("button", { name: "Try again" }).click()
  const frame = panel.locator('iframe[title="Checkout page preview"]')
  await expect(frame).toHaveAttribute("sandbox", "allow-scripts allow-forms")
  await expect(frame.contentFrame().getByText("Payment received")).toBeVisible()
  await expect(panel.getByRole("alert")).toHaveCount(0)
})

test("comparison rows stay aligned even when one answer is longer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1080 })
  const panel = await preview(page, "eval-compare")
  for (const slot of ["output", "checks", "prefer"]) {
    const row = panel.locator(`[data-slot="eval-compare-${slot}"]`)
    await expect(row).toHaveCount(3)
    const tops = await row.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().top))
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(1)
  }
})

for (const slug of ["filter-table", "records-table"]) {
  test(`${slug} keeps the last column in view with long identifiers`, async ({ page }) => {
    await page.setViewportSize(phone)
    const panel = await preview(page, slug)
    const table = panel.getByRole("table").first()
    await expect(table.locator("tbody tr").first()).toBeVisible()
    await table.locator("tbody td").first().evaluate((cell) => {
      cell.textContent = "InternationalDesignServices2027Final"
    })
    const widths = await table.evaluate((node) => [node.clientWidth, node.parentElement!.clientWidth])
    expect(widths[0]).toBeLessThanOrEqual(widths[1] + 1)
    const row = table.locator("tbody tr").last()
    await expect(row.locator("td").last()).toBeVisible()
  })
}

test("compact generated cards and editable fields stay inside a phone panel", async ({ page }) => {
  await page.setViewportSize(phone)
  const cards = await preview(page, "generative/gallery", "gallery-content-cards")
  const action = cards.getByRole("button", { name: "Choose Pro" })
  await expect(action).toBeVisible()
  expect(await action.evaluate((button) => {
    const bounds = button.closest('[data-slot="card"]')!.getBoundingClientRect()
    const control = button.getBoundingClientRect()
    return control.left >= bounds.left && control.right <= bounds.right
  })).toBe(true)

  const grid = page.locator('[data-component-preview="gallery-editable-table"]')
  await grid.scrollIntoViewIfNeeded()
  const viewport = grid.locator('[data-slot="data-grid-viewport"]')
  await expect(viewport).toBeVisible()
  expect(await viewport.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1)
  await grid.getByText("2026-01-15").dblclick()
  const date = grid.getByLabel("Start date", { exact: true })
  await date.fill("2026-03-25")
  await date.press("Enter")
  await expect(grid.getByText("2026-03-25")).toBeVisible()
  await expect(grid.getByRole("button", { name: "Save changes" })).toBeEnabled()
})

test("local chat starters focus the composer and send distinct, interactive replies", async ({ page }) => {
  await page.setViewportSize({ ...phone, width: 390 })
  const panel = await preview(page, "generative/chat", "generative-chat-demo")
  const field = panel.getByRole("textbox", { name: "Prompt", exact: true })
  const reset = panel.getByRole("button", { name: "New conversation" })
  async function sendStarter(name: string) {
    await panel.getByRole("button", { name }).click()
    await expect(field).toBeFocused()
    await expect(field).toHaveValue(name)
    await field.press("Enter")
  }

  await sendStarter("Make a launch checklist")
  await expect(panel.getByText("Release window")).toBeVisible()
  await reset.click()
  await sendStarter("Compare delivery options")
  await expect(panel.getByRole("table")).toContainText("Wednesday")
  await reset.click()
  await sendStarter("Chart weekly orders")
  const chartData = panel.locator('[data-slot="generated-chart-data"]')
  await chartData.locator("summary").click()
  await expect(chartData.getByRole("table")).toContainText("42")
})

test("installing the preview and generated UI demos pulls in their local helpers", async ({ request }) => {
  for (const [name, dependency, target] of [
    ["web-preview-demo", "web-preview-document", "@/lib/web-preview-document"],
    ["generative-chat-demo", "generative-chat", "@/lib/generative/chat"],
    ["generative-state-demo", "generative-ui", "@/lib/generative"],
  ]) {
    const item = await (await request.get(`/r/ai/${name}.json`)).json()
    expect(item.files[0].content).toContain(`from "${target}"`)
    expect(item.registryDependencies.map((url: string) => new URL(url).pathname)).toContain(`/r/ai/${dependency}.json`)
    const helper = await request.get(`/r/ai/${dependency}.json`)
    expect(helper.ok()).toBe(true)
    expect((await helper.json()).name).toBe(dependency)
  }
})

test("an agent screen can be handed back after closing the small viewer", async ({ page }) => {
  await page.setViewportSize(phone)
  const panel = await preview(page, "agent-screen")
  const trigger = panel.getByRole("button", { name: "Open: Research agent's screen" })
  await trigger.click()
  const viewer = page.getByRole("dialog", { name: "Research agent's screen" })
  await viewer.getByRole("button", { name: "Take over" }).click()
  await expect(viewer.getByRole("status")).toHaveText("You have control")
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
  await expect(trigger).toContainText("You have control")
  await trigger.press("Enter")
  await viewer.getByRole("button", { name: "Hand back" }).click()
  await page.keyboard.press("Escape")
  await expect(trigger).toContainText("Live")
})
