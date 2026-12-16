import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

for (const [app, action] of [
  ["ai-chat", "Search chats"],
  ["calendar", "New event"],
  ["mail", "Compose"],
  ["file-manager", "New folder"],
] as const) {
  test(`${app} uses the loaded Ternive face in the workspace and dialog`, async ({ page }) => {
    await page.goto(`/examples/${app}`);
    await page.getByRole("button", { name: action, exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      const family = (name: string) => name.split(",")[0].replace(/["']/g, "").trim().toLowerCase();
      const elements = document.querySelectorAll<HTMLElement>('main *, [role="dialog"] *');
      const text = Array.from(elements).filter(
        (node) =>
          node.getClientRects().length &&
          (node.matches("input, textarea") ||
            Array.from(node.childNodes).some(
              (child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim(),
            )),
      );
      return {
        loaded: Array.from(document.fonts).some(
          (face) => family(face.family) === "ternive" && face.status === "loaded",
        ),
        used: [...new Set(text.map((node) => family(getComputedStyle(node).fontFamily)))],
      };
    });
    expect(fonts).toEqual({ loaded: true, used: ["ternive"] });
  });
}

test("The first chat exchange and the composer fit a small phone together", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/examples/ai-chat");
  await page.evaluate(() => document.fonts.ready);
  const question = page.getByRole("log").getByText("Any ideas for the Casa da Vila cover?");
  await expect(question).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "Copy #B35D39" })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("textbox", { name: "Prompt" })).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 390, height: 490 });
  await expect(page.getByRole("button", { name: "Preview Casa da Vila.webp" })).toBeInViewport({
    ratio: 1,
  });
  await expect(page.getByRole("textbox", { name: "Prompt" })).toBeInViewport({ ratio: 1 });
});

test("Long chat titles stay inside the phone header", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/examples/ai-chat");
  await page.getByRole("button", { name: "New chat" }).click();
  const question = "Which cover should we use for the winter issue of Passage magazine?";
  await page.getByRole("textbox", { name: "Prompt" }).fill(question);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByRole("log")).toContainText(question);
  await page.evaluate(() => document.fonts.ready);
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toContainText("Which cover");
  expect(
    await title.evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      const bar = node.closest("header")!.getBoundingClientRect();
      return bounds.top >= bar.top && bounds.bottom <= bar.bottom;
    }),
  ).toBe(true);
});

test("AI chat searches, sends a message and manages the new conversation", async ({ page }) => {
  await page.goto("/examples/ai-chat");
  await page.getByRole("button", { name: "Search chats" }).click();
  await page.getByRole("searchbox").fill("coast");
  await page.getByRole("button", { name: "Coastal color palette" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Coastal color palette");
  await page.getByRole("button", { name: "New chat" }).click();
  await page.getByRole("button", { name: "Write a headline for Passage" }).click();
  await page.getByRole("button", { name: "Send", exact: true }).click();
  const log = page.getByRole("log");
  await expect(log).toContainText("Through the Alps");
  await page.getByRole("button", { name: "Chat options" }).click();
  await page.getByRole("menuitem", { name: "Rename" }).click();
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Alpine headlines");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Alpine headlines");
  const exported = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export", exact: true }).click();
  expect((await exported).suggestedFilename()).toBe("Alpine headlines.txt");
  await page.getByRole("button", { name: "Chat options" }).click();
  await page.getByRole("menuitem", { name: "Delete chat" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Chat deleted")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("log")).toContainText("Through the Alps");
});

test("AI chat previews images, copies colors, accepts text files and stops a response", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/examples/ai-chat");
  await page.getByRole("button", { name: "Preview Casa da Vila.webp" }).click();
  await expect(page.getByRole("dialog")).toContainText("Casa da Vila.webp");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog")).toContainText("Arcades.webp");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Copy palette" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("#B35D39");
  await page.locator("input[type=file]").setInputFiles({
    name: "Intro.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Notes from the print shop"),
  });
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByRole("log")).toContainText("Notes from the print shop");
  const prompt = page.getByRole("textbox", { name: "Prompt" });
  await prompt.fill("Show me Lumen");
  await prompt.press("Enter");
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(page.getByRole("log")).toContainText("Response stopped");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("button", { name: "Preview Refraction.webp" })).toBeVisible();
});

test("Calendar fits the sample day's appointments in the gallery's phone frame", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 490 });
  await page.clock.setFixedTime(new Date(2026, 11, 16, 13, 24));
  await page.goto("/examples/calendar");
  await page.evaluate(() => document.fonts.ready);
  for (const name of [/^Studio sync/, /^Lunch with Jo/, /^Photo shoot/]) {
    await expect(page.getByRole("button", { name })).toBeInViewport({ ratio: 1 });
  }
});

test("Calendar keeps the full month, controls and time marker legible on small tablets", async ({
  page,
}) => {
  // September is the widest month. Check the transitions into Day and Week layouts.
  await page.setViewportSize({ width: 640, height: 810 });
  await page.clock.setFixedTime(new Date(2026, 8, 16, 10, 8));
  await page.goto("/examples/calendar");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText("September");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [640, 768]) {
    await page.setViewportSize({ width, height: 810 });
    const title = (await heading.boundingBox())!;
    const add = (await page.getByRole("button", { name: "New event" }).boundingBox())!;
    expect(add.y).toBeLessThan(title.y + title.height);
    expect(add.y + add.height).toBeGreaterThan(title.y);
    expect(add.x + add.width).toBeLessThanOrEqual(width);
  }
  const grid = page.getByRole("region", { name: "Schedule" });
  await expect(grid.getByText("10:08", { exact: true })).toBeVisible();
  await expect(grid.getByText("10 AM", { exact: true })).toHaveCount(0);
});

test("Calendar returns the month picker and schedule to today together", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 8, 16, 10, 8));
  await page.goto("/examples/calendar");
  const month = page.getByRole("complementary").getByRole("grid");
  await expect(month).toHaveAccessibleName("September 2026");
  await page.getByRole("button", { name: "Go to the Next Month" }).click();
  await expect(month).toHaveAccessibleName("October 2026");
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(month).toHaveAccessibleName("September 2026");
  await expect(page.getByRole("button", { name: "Show Wednesday, September 16" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("Calendar creates and edits events, validates times and restores a deletion", async ({ page }) => {
  await page.goto("/examples/calendar");
  await page.getByRole("button", { name: "New event", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Event title").fill("Discuss proofs");
  await dialog.getByLabel("Starts").fill("10:00");
  await dialog.getByLabel("Ends").fill("09:00");
  await expect(dialog.getByRole("alert")).toBeVisible();
  await dialog.getByLabel("Ends").fill("11:30");
  await dialog.getByRole("button", { name: "Ines Duarte" }).click();
  await dialog.getByRole("button", { name: "Create event" }).click();
  const grid = page.getByRole("region", { name: "Schedule" });
  const meeting = grid.getByRole("button", { name: /^Discuss proofs,/ });
  await meeting.click();
  await expect(dialog).toContainText("Ines Duarte");
  await dialog.getByRole("button", { name: "Edit event" }).click();
  await dialog.getByLabel("Location").fill("Room five");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  await page.getByText("Studio", { exact: true }).click();
  await expect(meeting).toHaveCount(0);
  await page.getByRole("button", { name: "Search events" }).click();
  await dialog.getByRole("searchbox").fill("Room five");
  await dialog.getByRole("button", { name: /Discuss proofs/ }).click();
  await dialog.getByRole("button", { name: "Delete event" }).click();
  await expect(meeting).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(meeting).toBeVisible();
});

test("Calendar places overlapping appointments in separate lanes and undoes a drag", async ({
  page,
}) => {
  await page.goto("/examples/calendar");
  const grid = page.getByRole("region", { name: "Schedule" });
  const from = grid.getByRole("button", { name: /^Weekly planning,/ });
  const to = grid.getByRole("button", { name: /^Studio sync,/ });
  await from.dragTo(to);
  const moved = grid.getByRole("button", { name: /^Weekly planning, Wednesday/ });
  await expect(moved).toBeVisible();
  const box = (await moved.boundingBox())!,
    neighbor = (await to.boundingBox())!;
  expect(box.x + box.width <= neighbor.x || neighbor.x + neighbor.width <= box.x).toBeTruthy();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(grid.getByRole("button", { name: /^Weekly planning, Monday/ })).toBeVisible();
});

test("Calendar on a phone changes week, month and day without losing events", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/examples/calendar");
  const views = page.getByRole("group", { name: "Calendar view" });
  await expect(views.getByRole("button", { name: "Day" })).toHaveAttribute("aria-pressed", "true");
  await views.getByRole("button", { name: "Week" }).click();
  await page.getByRole("button", { name: /^Weekly planning,/ }).click();
  await page.keyboard.press("Escape");
  await views.getByRole("button", { name: "Month" }).click();
  await page.getByRole("button", { name: "Next month" }).click();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  const date = page.getByRole("button", { name: /^Show .*events$/ }).nth(10);
  await date.click();
  await expect(date).toHaveAttribute("aria-pressed", "true");
  const title = await page.getByRole("heading", { level: 2 }).innerText();
  await views.getByRole("button", { name: "Day" }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(title);
});

test("Mail filters, opens a thread, downloads an attachment and restores an archive", async ({
  page,
}) => {
  await page.goto("/examples/mail");
  const pane = page.getByRole("region", { name: "Reading pane" });
  await pane.getByRole("button", { name: "Expand message from Lena Fischer" }).click();
  await expect(pane).toContainText("final two selects");
  await pane.getByRole("button", { name: "Preview Alpine line.webp" }).click();
  const preview = page.getByRole("dialog");
  await preview.getByRole("button", { name: "Next image" }).click();
  const downloaded = page.waitForEvent("download");
  await preview.getByRole("button", { name: "Download" }).click();
  expect((await downloaded).suggestedFilename()).toBe("After dusk.webp");
  await page.keyboard.press("Escape");
  await pane.getByRole("button", { name: "Archive message" }).click();
  await expect(page.getByText("Moved to Archive")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(pane).toContainText("Cover options");
  await page.getByRole("button", { name: "Filter messages" }).click();
  await page.getByRole("menuitem", { name: "Unread" }).click();
  await page.getByRole("searchbox").fill("Ines");
  await page
    .getByRole("button", { name: /Paper samples are here/ })
    .first()
    .click();
  await expect(pane).toContainText("stocks");
  await pane.getByRole("button", { name: "Mark as unread" }).click();
  await expect(pane.getByRole("button", { name: "Mark as read" })).toBeVisible();
});

test("Mail keeps a draft and its attachments in the local mailbox", async ({ page }) => {
  await page.goto("/examples/mail");
  await page.getByRole("button", { name: "Compose" }).click();
  const editor = page.getByRole("dialog");
  await editor.getByLabel("To", { exact: true }).fill("test@example.org");
  await editor.getByLabel("Subject").fill("First proof");
  await editor.getByLabel("Message", { exact: true }).fill("The draft is attached.");
  await editor
    .locator("input[type=file]")
    .setInputFiles({ name: "Proof.txt", mimeType: "text/plain", buffer: Buffer.from("A proof") });
  await expect(editor.getByText("Proof.txt")).toBeVisible();
  await editor.getByRole("button", { name: "Save draft" }).click();
  await page.getByRole("button", { name: "Drafts", exact: true }).click();
  await page.getByRole("button", { name: /First proof/ }).click();
  await editor.getByRole("button", { name: "Send", exact: true }).click();
  const pane = page.getByRole("region", { name: "Reading pane" });
  await expect(pane).toContainText("The draft is attached.");
  const downloaded = page.waitForEvent("download");
  await pane.getByRole("button", { name: "Download Proof.txt" }).click();
  expect((await downloaded).suggestedFilename()).toBe("Proof.txt");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(editor.getByLabel("Subject")).toHaveValue("First proof");
});

test("Mail on mobile opens a message, replies in place, and returns to the inbox", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 790 });
  await page.goto("/examples/mail");
  await page.getByRole("button", { name: /^Sam Okafor/ }).click();
  await page.getByRole("button", { name: "Reply", exact: true }).click();
  await page.getByRole("textbox", { name: "Message", exact: true }).fill("Let’s go with the train.");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByText("Let’s go with the train.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back to messages" }).click();
  await expect(page.getByRole("searchbox")).toBeVisible();
});

test("File Manager previews, samples, stars and downloads the selected image", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/examples/file-manager");
  await page.getByRole("button", { name: "Open South entrance.webp" }).click();
  const preview = page.getByRole("dialog");
  await page.keyboard.press("ArrowRight");
  await expect(preview).toHaveAccessibleName("Cobalt.webp");
  await expect(preview).toContainText("1774 × 887");
  const sample = preview.getByRole("button", { name: /^Copy #[A-F0-9]{6}$/ }).first();
  const hex = await sample.getAttribute("title");
  await sample.click();
  await expect(preview.getByRole("status")).toHaveText("Copied " + hex);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(hex);
  await preview.getByRole("button", { name: "Add star" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Starred", exact: true }).click();
  await page.getByRole("button", { name: "List view" }).click();
  await page.getByRole("button", { name: "Sort files" }).click();
  await page.getByRole("menuitem", { name: "Name", exact: true }).click();
  await page.getByRole("button", { name: "Actions for Cobalt.webp" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: "Download" }).click();
  expect((await download).suggestedFilename()).toBe("Cobalt.webp");
});

test("File Manager moves a renamed upload, searches within folders, and restores trashed contents", async ({
  page,
}) => {
  await page.goto("/examples/file-manager");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const dialog = page.getByRole("dialog");
  await button("New folder").click();
  await dialog.getByRole("textbox").fill("Architecture");
  await expect(dialog.getByText("This name is already in use.")).toBeVisible();
  await dialog.getByRole("textbox").fill("Autumn");
  await button("Create").click();
  const file = { name: "Print.txt", mimeType: "text/plain", buffer: Buffer.from("Press check") };
  await page.locator("input[type=file]").setInputFiles([file, file]);
  await button("Actions for Print (2).txt").click();
  await page.getByRole("menuitem", { name: "Rename" }).click();
  await dialog.getByRole("textbox").fill("Proof.txt");
  await button("Save").click();
  await button("Actions for Proof.txt").click();
  await page.getByRole("menuitem", { name: "Move to…" }).click();
  await button("Autumn").click();
  await button("Move here").click();
  await expect(button("Open Autumn")).toContainText("1 item");
  await expect(button("Open Proof.txt")).toHaveCount(0);
  const search = page.getByRole("searchbox");
  await search.fill("proof");
  await button("Open Proof.txt").click();
  await expect(dialog).toContainText("Autumn");
  const preview = dialog.getByRole("region", { name: "Text preview" });
  await expect(preview).toHaveText("Press check");
  await expect(preview.getByText("Press check")).toHaveCSS("font-family", /^["']?ternive["']?,/i);
  await page.keyboard.press("Escape");
  await search.clear();
  await button("Actions for Autumn").click();
  await page.getByRole("menuitem", { name: "Move to trash" }).click();
  await search.fill("proof");
  await expect(page.getByText("No matching files or folders")).toBeVisible();
  await button("Trash").click();
  await button("Restore Autumn").click();
  await dialog.getByRole("button", { name: "Restore", exact: true }).click();
  await button("All files").click();
  await button("Open Autumn").click();
  await expect(button("Open Proof.txt")).toBeVisible();
});

test("File Manager keeps the starred filename readable on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/examples/file-manager");
  const file = page.getByRole("button", { name: "Open South entrance.webp" });
  for (const caption of ["South entrance", "South entrance.webp"]) {
    if (caption.endsWith(".webp")) await page.getByRole("button", { name: "List view" }).click();
    const label = file.getByText(caption, { exact: true });
    await expect(label).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await label.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  }
});

test("File Manager on a phone switches folders, views and themes", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/examples/file-manager");
  await page.getByRole("button", { name: "Open file locations" }).click();
  await page.getByRole("button", { name: "Architecture", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Architecture");
  await page.getByRole("button", { name: "List view" }).click();
  await page.getByRole("button", { name: "Open Arcades.webp" }).click();
  await expect(page.getByRole("dialog")).toContainText("Architecture");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "All files", exact: true }).click();
  await page.getByRole("button", { name: "Open file locations" }).click();
  await page.getByRole("button", { name: /Appearance/ }).click();
  await page.getByRole("menuitem", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("Switching chats keeps drafts and attachments with their original conversation", async ({
  page,
}) => {
  await page.goto("/examples/ai-chat");
  const prompt = page.getByRole("textbox", { name: "Prompt" });
  await prompt.fill("Can you review my brief?");
  await page.locator('input[type="file"]').setInputFiles({
    name: "Notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Review the cover."),
  });
  await page.getByRole("button", { name: "Passage magazine", exact: true }).click();
  await expect(prompt).toHaveValue("");
  await expect(page.getByText("Notes.txt")).toHaveCount(0);
  await prompt.fill("Write a headline for Passage");
  await prompt.press("Enter");
  await page.getByRole("button", { name: "Casa da Vila identity", exact: true }).click();
  await expect(prompt).toHaveValue("Can you review my brief?");
  await expect(page.getByText("Notes.txt")).toBeVisible();
  await prompt.press("Enter");
  await expect(page.getByRole("log")).toContainText("Review the cover.");
  await page.getByRole("button", { name: "Passage magazine", exact: true }).click();
  await expect(page.getByRole("log")).toContainText("Through the Alps");
});

test("Chat and File Manager select the color values when clipboard access is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  const colors = page.getByRole("textbox", { name: "Color values" });
  const selection = () =>
    colors.evaluate((input: HTMLInputElement) =>
      input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0),
    );
  await page.goto("/examples/ai-chat");
  await page.getByRole("button", { name: "Copy palette" }).click();
  await expect.poll(selection).toMatch(/^(#[A-F0-9]{6}, ){4}#[A-F0-9]{6}$/);
  await page.getByRole("button", { name: "Copy #B35D39" }).click();
  await expect.poll(selection).toBe("#B35D39");
  await page.goto("/examples/file-manager");
  await page.getByRole("button", { name: "Open South entrance.webp" }).click();
  const swatches = page.getByRole("button", { name: /^Copy #[A-F0-9]{6}$/ });
  await expect(swatches).toHaveCount(5);
  const first = swatches.first();
  const hex = await first.getAttribute("title");
  await first.click();
  await expect.poll(selection).toBe(hex);

  await page.getByRole("button", { name: "Next file" }).click();
  await expect(colors).toHaveCount(0);
  await expect(swatches).toHaveCount(5);
  expect(await first.getAttribute("title")).not.toBe(hex);
  await page.getByRole("button", { name: "Previous file" }).click();
  await expect(first).toHaveAttribute("title", hex!);
});
