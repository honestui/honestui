import { expect, test } from "@playwright/test";

test("GenUI runs the same local program with keyboard, pointer and touch", async ({ page, isMobile }) => {
  const errors: string[] = [];
  const wasm: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    if (response.ok() && new URL(response.url()).pathname.endsWith(".wasm"))
      wasm.push(response.headers()["content-type"]?.split(";")[0]);
  });
  await page.route("https://collect.connorlove.com/**", route => route.fulfill({ status: 204 }));
  await page.route("http://localhost:11434/**", route => route.abort());
  await page.goto("/docs/ai/generative/playground");
  const answer = page.locator('[data-slot="featured-answer"]');
  const slider = answer.getByRole("slider", { name: "Exposure" });
  await expect(slider).toHaveAttribute("aria-valuetext", "2 hr 30 min");
  expect(wasm).toContain("application/wasm");
  if (isMobile) {
    for (const name of ["Replay stream", "Open editor"]) {
      const button = await answer.getByRole("button", { name }).boundingBox();
      expect(button?.width).toBeGreaterThanOrEqual(44);
      expect(button?.height).toBeGreaterThanOrEqual(44);
    }
  }
  await slider.press("Home");
  await expect(answer.getByRole("img", { name: /1.3 degrees of star trails/ })).toBeVisible();
  const menu = answer.getByRole("button", { name: /Browse interactive examples/ });
  await menu.click();
  await page.getByRole("menuitemradio", { name: "5K times" }).click();
  const plot = answer.getByRole("slider", { name: "Finish time" });
  await expect(plot).toHaveAttribute("aria-valuetext", "Week 8, 26:05");
  const position = { x: 2, y: 25 };
  if (isMobile) await plot.tap({ position });
  else await plot.click({ position });
  await expect(plot).toHaveAttribute("aria-valuetext", "Week 1, 28:56");
  await expect(answer.getByText("5:47 per km")).toBeVisible();
  await menu.click();
  await page.getByRole("menuitemradio", { name: "Launch checklist" }).click();
  const task = answer.getByRole("textbox", { name: "New task" });
  await task.fill("Review release");
  await answer.getByRole("button", { name: "Add task" }).click();
  await expect(task).toHaveValue("");
  await answer.getByRole("checkbox", { name: "Review release" }).check();
  await expect(answer.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
  await expect(answer.locator('[data-slot="generated-block-error"]')).toHaveCount(0);
  expect(await answer.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});
