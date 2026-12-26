import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { intelligentExamples } from "../../../components/docs/ai/playground/intelligent-examples";

const url = "/docs/ai/generative/playground";
const local = "http://localhost:11434";
const featured = '[data-slot="featured-answer"]';
const answer = '[data-slot="generated-reply"]';

test.beforeEach(async ({ page }) => {
  await page.route("https://collect.connorlove.com/**", route => route.fulfill({ status: 204 }));
});

test("the chat starter updates the estimate locally and keeps negative prices out of the total", async ({ page }) => {
  await page.goto("/docs/ai/generative/chat");
  const demo = page.locator('[data-slot="generative-chat-demo"]');
  await demo.getByRole("button", { name: "Estimate packing costs" }).click();
  await demo.getByRole("textbox", { name: "Prompt", exact: true }).press("Enter");
  await expect(demo.getByText("$60.00")).toBeVisible();
  const price = demo.getByRole("spinbutton", { name: "Cost per box ($)" });
  await price.fill("-1");
  await expect(demo.getByText("Enter a price of zero or more.")).toBeVisible();
  await expect(demo.getByText("$60.00")).toHaveCount(0);
  await price.clear();
  await expect(demo.getByText("Enter a price of zero or more.")).toBeVisible();
  await price.pressSequentially("2.05");
  await expect(price).toHaveValue("2.05");
  await expect(demo.getByText("$102.50")).toBeVisible();
  await price.fill("2.50");
  await expect(demo.getByText("$125.00")).toBeVisible();
  await demo.getByRole("slider", { name: "Orders" }).press("ArrowRight");
  await expect(demo.getByText("$127.50")).toBeVisible();
});

async function offline(page: Page) {
  await page.route(local + "/**", route => route.abort());
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Check again" })).toBeVisible();
  await expect(page.getByRole("slider", { name: "Exposure" })).toBeVisible();
  return page.locator(featured);
}

test("Markdown skips the VM and interactive answers share one download under the production script policy", async ({ page }) => {
  const downloads: string[] = [];
  page.on("response", response => {
    if (new URL(response.url()).pathname.endsWith(".wasm")) downloads.push(response.url());
  });
  await page.goto("/docs/ai/markdown");
  await expect(page.getByRole("heading", { name: "Markdown", level: 1 })).toBeVisible();
  expect(downloads).toHaveLength(0);

  // Only Next's production server can run without dynamic host JavaScript.
  // The development server uses it for hot updates and debugging.
  if (process.env.CI && !process.env.PLAYWRIGHT_BASE_URL) {
    await page.route("**" + url, async route => {
      const response = await route.fetch();
      await route.fulfill({ response, headers: {
        ...response.headers(),
        "content-security-policy": "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
      } });
    });
  }
  await page.addInitScript(() => {
    const attempts: string[] = [];
    Object.assign(window, { blockedEval: attempts });
    document.addEventListener("securitypolicyviolation", event => {
      if (event.blockedURI === "eval" || event.blockedURI === "wasm-eval")
        attempts.push(`${event.sourceFile}:${event.lineNumber}`);
    });
  });
  const view = await offline(page);
  await view.getByRole("button", { name: "Bagel recipe" }).click();
  await view.getByRole("button", { name: "Increase Bagels" }).click();
  await expect(view.getByText("600 g")).toBeVisible();
  expect(downloads).toHaveLength(1);
  expect(await page.evaluate(() => (window as unknown as { blockedEval: string[] }).blockedEval)).toEqual([]);
});

test("home replay preserves earlier choices and new edits while the drawing arrives", async ({ page }) => {
  const view = await offline(page);
  const exposure = view.getByRole("slider", { name: "Exposure" });
  const replay = view.getByRole("button", { name: "Replay stream" });
  const progress = view.getByRole("progressbar", { name: "Replay progress" });
  await exposure.press("Home");
  await expect(exposure).toHaveAttribute("aria-valuetext", "5 min");
  const composer = page.getByRole("textbox", { name: "Prompt" });
  const previous = (await composer.boundingBox())!.y;
  await replay.click();
  await expect(progress).toBeVisible();
  await expect(exposure).toHaveAttribute("aria-valuetext", "5 min");
  expect(Math.abs((await composer.boundingBox())!.y - previous)).toBeLessThanOrEqual(1);
  await exposure.press("End");
  await expect(progress).toBeVisible();
  await expect(view.getByRole("img", { name: /90.3 degrees/ })).toBeVisible();
  await expect(progress).toHaveCount(0);
  await expect(exposure).toHaveAttribute("aria-valuetext", "6 hr");
  await expect(exposure).toBeFocused();
  await replay.click();
  await view.getByRole("button", { name: "Finish replay" }).click();
  await expect(exposure).toHaveAttribute("aria-valuetext", "6 hr");
  await replay.click();
  await view.getByRole("button", { name: "5K times" }).click();
  await expect(progress).toHaveCount(0);
  await expect(view.getByRole("slider", { name: "Finish time" })).toBeVisible();
  await view.getByRole("button", { name: "Star trails" }).click();
  await expect(exposure).toHaveAttribute("aria-valuetext", "6 hr");
});

test("a local drawing responds to keyboard input and source edits without a model", async ({ page }) => {
  const view = await offline(page);
  const exposure = view.getByRole("slider", { name: "Exposure" });
  const sky = view.getByRole("img", { name: /star trails/ });
  const trail = sky.locator("path").first();
  // The renderer bounds the length of each path. Each trail starts with
  // a move and an arc. Each stationary star has a move and a short stroke.
  const skyMarks = () => sky.locator("path[stroke]").evaluateAll(paths => {
    const commands = paths.map(path => path.getAttribute("d")).join("");
    const trails = commands.match(/A/gi)?.length ?? 0;
    const stars = (commands.match(/M/gi)?.length ?? 0) - trails;
    return { trails, stars };
  });
  const before = await trail.getAttribute("d");
  expect(await skyMarks()).toEqual({ trails: 265, stars: 92 });
  await exposure.press("End");
  await expect(exposure).toHaveAttribute("aria-valuetext", "6 hr");
  await expect(trail).not.toHaveAttribute("d", before!);
  await expect(sky).toHaveAccessibleName(/90.3 degrees/);
  expect(await skyMarks()).toEqual({ trails: 265, stars: 92 });
  await expect(sky.locator("path:not([d])")).toHaveCount(0);
  await expect(exposure).toBeFocused();
  await view.getByRole("button", { name: "Open editor" }).click();
  const studio = page.locator('[data-slot="local-example"]');
  const source = studio.locator('[data-slot="genui-editor"]').getByRole("textbox", { name: "GenUI source" });
  const original = intelligentExamples[0].program;
  const replace = async (value: string) => {
    await source.press("ControlOrMeta+a");
    await page.keyboard.insertText(value);
  };
  await expect(source).toContainText("useState(150)");
  await studio.getByRole("button", { name: "Wrap lines" }).click();
  await expect(source).toHaveClass(/cm-lineWrapping/);
  const changed = original.replace("useState(150)", "useState(60)");
  await replace(changed);
  const control = studio.getByRole("slider", { name: "Exposure" });
  await expect(control).toHaveAttribute("aria-valuetext", "1 hr");
  await control.press("ArrowRight");
  await replace(changed.replace("Why do stars leave trails?", "A new title"));
  await expect(studio.getByRole("heading", { name: "A new title" })).toBeVisible();
  await expect(control).toHaveAttribute("aria-valuetext", "1 hr 5 min");
  await replace("<iframe/>");
  await expect(studio.getByRole("alert")).toContainText("Unknown GenUI tag");
  await expect(studio.locator("iframe")).toHaveCount(0);
  await control.press("ArrowRight");
  await expect(studio.getByRole("alert")).toBeVisible();
  await studio.getByRole("button", { name: "Reset example" }).click();
  await expect(source).toContainText("useState(150)");
  await expect(control).toHaveAttribute("aria-valuetext", "2 hr 30 min");
  await studio.getByRole("button", { name: "Replay stream" }).click();
  await expect(studio.getByRole("progressbar", { name: "Replay progress" })).toBeVisible();
  await expect(source).toHaveAttribute("aria-readonly", "true");
  await expect(control).toBeEnabled();
  await control.press("End");
  await expect(studio.getByRole("img", { name: /90.3 degrees/ })).toBeVisible();
  await expect(source).toHaveAttribute("aria-readonly", "false");
  await expect(control).toBeFocused();
  await expect(control).toHaveAttribute("aria-valuetext", "6 hr");
  await studio.getByRole("button", { name: "Playground" }).click();
  await expect(view.getByRole("button", { name: "Open editor" })).toBeFocused();
});

test("the plot, article edits, shared time, recipe, rhythm and checklist work at phone width", async ({ page }) => {
  test.setTimeout(65000);
  await page.setViewportSize({ width: 320, height: 840 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const view = await offline(page);
  const check = async (label: string) => {
    expect(await view.evaluate(el => el.scrollWidth - el.clientWidth), label).toBeLessThanOrEqual(1);
    const axe = await new AxeBuilder({ page }).include(featured).analyze();
    expect(axe.violations.map(v => [v.id, v.nodes.map(n => n.failureSummary)]), label).toEqual([]);
  };
  await check("Star trails");
  const choose = async (name: string) => {
    await view.getByRole("button", { name: /Browse interactive examples/ }).click();
    await page.getByRole("menuitemradio", { name }).click();
    await expect(view.locator('[data-slot="intelligent-card"]')).toBeVisible();
  };
  await choose("5K times");
  const runs = view.getByRole("slider", { name: "Finish time" });
  await runs.press("Home");
  await expect(runs).toHaveAttribute("aria-valuetext", "Week 1, 28:56");
  await expect(view.getByText("5:47 per km")).toBeVisible();
  await check("5K times");
  await choose("Bagel recipe");
  await view.getByRole("button", { name: "Increase Bagels" }).click();
  await expect(view.getByText("600 g")).toBeVisible();
  await view.getByRole("button", { name: "Ounces" }).click();
  await expect(view.getByText("21.16 oz")).toBeVisible();
  await check("Recipe");
  await choose("Plan comparison");
  await expect(view.getByRole("table", { name: "Monthly plan totals" })).toBeVisible();
  await expect(view.getByRole("cell", { name: "$72", exact: true })).toBeVisible();
  await view.getByRole("button", { name: "Yearly" }).click();
  await expect(view.getByRole("table", { name: "Yearly plan totals" })).toBeVisible();
  await view.getByRole("slider", { name: "Seats" }).press("End");
  await expect(view.getByRole("row", { name: "Studio $168 $8,400" })).toBeVisible();
  await expect(view.getByText(/saves \$1,200 on Essential or \$2,400 on Studio/)).toBeVisible();
  await check("Plan comparison");
  await choose("Time zones");
  await view.getByRole("slider", { name: "San Francisco time" }).press("End");
  await expect(view.getByText("Tomorrow · Awake")).toBeVisible();
  await expect(view.getByText("Outside the window")).toBeVisible();
  await check("Time zones");
  await page.evaluate(() => {
    document.documentElement.classList.remove("light");
    document.documentElement.classList.add("dark");
    document.documentElement.dataset.theme = "dark";
  });
  await choose("Draft edits");
  await expect(view.locator("ins")).toHaveCount(2);
  await check("Draft edits");
  await view.getByRole("button", { name: "Revised" }).click();
  await expect(view.locator("del")).toHaveCount(0);
  await expect(view.getByText(/We’ll send the proposal by Friday/)).toBeVisible();
  await choose("Three against two");
  await view.getByRole("button", { name: "Next step" }).click();
  await expect(view.getByText(/2 of 6 · Rest/)).toBeVisible();
  await view.getByRole("button", { name: "Play rhythm" }).click();
  await expect(view.getByText(/3 of 6 · Right hand/)).toBeVisible();
  await view.getByRole("button", { name: "Pause rhythm" }).click();
  await view.getByRole("button", { name: "Start over" }).click();
  await expect(view.getByText(/1 of 6 · Both hands/)).toBeVisible();
  await check("Rhythm");
  await choose("Launch checklist");
  await view.getByRole("textbox", { name: "New task" }).fill("Run tests");
  await view.getByRole("button", { name: "Add task" }).click();
  await view.getByRole("checkbox", { name: "Run tests" }).check();
  await expect(view.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
  await check("Launch checklist");
  await choose("Color study");
  await expect(view.getByRole("img", { name: /Translucent/ })).toHaveJSProperty("complete", true);
  await view.getByRole("button", { name: "Clay", exact: true }).click();
  const image = view.getByRole("img", { name: "Clay vessels in cream, green and terracotta" });
  await expect(image).toHaveJSProperty("naturalWidth", 1800);
  await check("Color study");
  await choose("Daylight");
  await view.getByRole("slider", { name: "Latitude" }).press("End");
  await view.getByRole("button", { name: "December" }).click();
  await expect(view.getByText("The Sun stays below the horizon.")).toBeVisible();
  await check("Daylight");
  await choose("Sunset direction");
  const location = view.getByRole("img", { name: /sunset, facing west/ });
  await expect(location).toHaveAccessibleName(/31° north/);
  await view.getByRole("button", { name: "Mar 20" }).click();
  await expect(location).toHaveAccessibleName(/Due west/);
  await view.getByRole("button", { name: "Dec 21" }).click();
  await expect(location).toHaveAccessibleName(/30° south/);
  await view.getByRole("slider", { name: "Date" }).press("Home");
  await expect(location).toHaveAccessibleName(/Jan 1/);
  await check("Sunset");
  await choose("Weekend weather");
  await view.getByRole("button", { name: "Saturday" }).click();
  await view.getByRole("button", { name: "°C" }).click();
  await expect(view.getByText("Low 9°")).toBeVisible();
  await expect(view.getByText(/6°C warmer on Saturday/)).toBeVisible();
  await check("Weather");
  await choose("Watch dimensions");
  const measurement = view.getByRole("combobox", { name: "Measurement" });
  await measurement.selectOption({ label: "Thickness" });
  await expect(view.getByRole("img", { name: "Thickness measures 11 millimeters" })).toBeVisible();
  await measurement.selectOption({ label: "Lug width" });
  await expect(view.getByRole("img", { name: "Lug width measures 20 millimeters" })).toBeVisible();
  await check("Watch dimensions");
  await choose("Launch checklist");
  await expect(view.getByRole("checkbox", { name: "Run tests" })).toBeChecked();
  await expect(view.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
});

/** A real ReadableStream under test control, so there is no race with a timer. */
async function streamingReply(page: Page) {
  await page.route(local + "/api/tags", route => route.fulfill({
    headers: { "access-control-allow-origin": "*" },
    json: { models: [{ name: "local-test" }] },
  }));
  await page.addInitScript((endpoint) => {
    const realFetch = window.fetch;
    window.fetch = async (input, init) => {
      if (String(input) !== endpoint) return realFetch(input, init);
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          const encoder = new TextEncoder();
          Object.assign(window, {
            pushReply(text: string, done: boolean) {
              controller.enqueue(encoder.encode(JSON.stringify({ message: { content: text }, done }) + "\n"));
              if (done) controller.close();
            },
          });
        },
      });
      return new Response(stream, { headers: { "Content-Type": "application/x-ndjson" } });
    };
  }, local + "/api/chat");
  await page.goto(url);
  const prompt = page.getByRole("textbox", { name: "Prompt" });
  await prompt.fill("Compare seats");
  await prompt.press("Enter");
  await page.waitForFunction(() => "pushReply" in window);
  const send = (text: string, done = false) => page.evaluate(({ text, done }) => {
    (window as unknown as { pushReply: (text: string, done: boolean) => void }).pushReply(text, done);
  }, { text, done });
  return { send, reply: page.locator(answer) };
}

test("a failed runtime download can retry the latest answer without a new message", async ({ page }) => {
  let offline = true;
  let attempts = 0;
  await page.route(/\.wasm(?:\?.*)?$/, route => {
    attempts++;
    return offline ? route.fulfill({ status: 503, body: "Unavailable" }) : route.continue();
  });
  const { send, reply } = await streamingReply(page);
  await send([
    "Choose your seats.", "", "```genui",
    "const [n, setN] = useState(2)",
    '<stepper label="Seats" min={1} max={10} value={n} onChange={setN}/>',
  ].join("\n"));
  const retry = reply.getByRole("button", { name: "Try again", exact: true });
  await expect(retry).toBeVisible();
  await expect(reply.getByText("Choose your seats.")).toBeVisible();
  const failedAttempts = attempts;
  await send('\n<metric label="Cost" value={"$" + n * 25}/>\n```\n\nIncludes tax.', true);
  await expect(reply.getByText("Includes tax.")).toBeVisible();
  await expect(retry).toBeVisible();
  expect(attempts).toBe(failedAttempts);
  offline = false;
  await retry.click();
  await expect(reply.getByText("$50")).toBeVisible();
  await reply.getByRole("button", { name: "Increase Seats" }).click();
  await expect(reply.getByText("$75")).toBeVisible();
  await expect(retry).toHaveCount(0);
  await expect(page.getByText("Compare seats", { exact: true })).toHaveCount(1);
});

test("early controls retain user state and focus while later JavaScript and JSX arrive", async ({ page }) => {
  const { send, reply } = await streamingReply(page);
  await send([
    "For **your team**", "", "```genui",
    "const [n, setN] = useState(2)",
    'const [note, setNote] = useState("")',
    '<card><slider label="Seats" min={1} max={8} value={n} onChange={setN}/>',
    '{note.length > 2 && <caption>Name entered</caption>}',
    '<input label="Group" value={note} onChange={setNote}/>',
    "---", "const total = n *",
  ].join("\n"));
  const seats = reply.getByRole("slider", { name: "Seats" });
  await seats.press("ArrowRight");
  const group = reply.getByRole("textbox", { name: "Group" });
  await group.pressSequentially("Studio");
  await expect(reply.getByText("Name entered")).toBeVisible();
  await expect(group).toBeFocused();
  await expect(group).toHaveValue("Studio");
  await group.press("ArrowLeft");
  await send(' 25\n---\n<metric label={note + " subtotal"} value={"$" + total}/><caption>Loc');
  await expect(reply.getByText("Studio subtotal")).toBeVisible();
  await expect(reply.getByText("Loc", { exact: true })).toBeVisible();
  await expect(reply.getByText("$75")).toBeVisible();
  await expect(group).toBeFocused();
  await expect(group).toHaveJSProperty("selectionStart", 5);
  await send("al</caption></card>\n```\n\nChoose the seat count.\n\n```jsx\n<button>Sample</button>\n```", true);
  await expect(reply.getByText("Choose the seat count.")).toBeVisible();
  await expect(reply.locator("strong")).toHaveText("your team");
  await expect(reply.getByRole("button", { name: "Sample" })).toHaveCount(0);
  await expect(seats).toHaveAttribute("aria-valuenow", "3");
  await expect(group).toHaveValue("Studio");
  await seats.press("End");
  await expect(reply.getByText("$200")).toBeVisible();
  await page.getByRole("button", { name: "View source" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Reply source");
  await dialog.getByRole("button", { name: "Edit GenUI locally" }).click();
  await expect(dialog).toHaveAccessibleName("Edit a local copy");
  await expect(dialog.locator('[data-slot="genui-editor"]').getByRole("textbox", { name: "GenUI source" })).toContainText("const total = n * 25");
  await expect(dialog.getByRole("slider", { name: "Seats" })).toHaveAttribute("aria-valuenow", "2");
  await page.keyboard.press("Escape");
  await expect(seats).toHaveAttribute("aria-valuenow", "8");
});

test("typing in a phone-sized answer holds its position when more content streams in", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 816 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { send, reply } = await streamingReply(page);
  await send([
    "Set the wall dimensions.", "```genui",
    "const [width,setWidth] = useState(12)",
    "const [height,setHeight] = useState(8)",
    'const [room,setRoom] = useState("")',
    '<form><label>Room:</label><input value={room} onChange={setRoom}/>',
    '<label>Width (ft):</label><slider label="Width" unit="ft" min={5} max={20} value={width} onChange={setWidth}/>',
    '<slider label="Height" unit="ft" min={5} max={20} value={height} onChange={setHeight}/>',
    '<p>Area: {width * height} sq ft</p></form>',
  ].join("\n"));
  const width = reply.getByRole("slider", { name: "Width" });
  await width.press("End");
  await expect(width).toHaveAttribute("aria-valuetext", "20 ft");
  await expect(reply.getByText("Width (ft):")).toHaveCount(0);
  const room = reply.getByRole("textbox", { name: "Room" });
  await room.pressSequentially("Office");
  const measure = () => room.evaluate(node => node.getBoundingClientRect().top);
  const top = await measure();
  const viewport = page.getByRole("region", { name: "Playground conversation" });
  const field = page.getByRole("textbox", { name: "Prompt" });
  const frame = (await viewport.boundingBox())!;
  expect(frame.y + frame.height).toBeLessThanOrEqual((await field.boundingBox())!.y);
  await send("\n```\n\n" + Array.from({ length: 24 }, (_, i) => "Additional paragraph " + (i + 1)).join("\n\n"), true);
  await expect(reply.getByText("Additional paragraph 24")).toBeAttached();
  await expect(page.getByRole("button", { name: "View source" })).toBeAttached();
  // Let the stream's final layout and resize observer run.
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(room).toBeFocused();
  await expect(room).toBeInViewport();
  expect(Math.abs(await measure() - top)).toBeLessThanOrEqual(2);
  await room.pressSequentially(" A");
  await expect(room).toHaveValue("Office A");
  await expect(reply.getByText("Area: 160 sq ft")).toBeInViewport();
});

test("a completed field survives a forward reference while submit waits for the stream", async ({ page }) => {
  const { send, reply } = await streamingReply(page);
  await send([
    "```honestai",
    "root = Stack([form])",
    'form = Form("team", actions, [first, second])',
    'actions = Buttons([Button("Continue", @ToAssistant("Continue"), "primary")])',
    'second = FormControl("Team", Input("teamName", "Name", "text"))',
    'first = FormControl("Role", Input("role", "Position", "te',
  ].join("\n"));
  const field = reply.getByRole("textbox", { name: "Team" });
  await field.fill("North");
  await expect(reply.getByRole("button", { name: "Continue" })).toBeDisabled();
  await send('xt"))\n$example = "later');
  await expect(reply.getByRole("textbox", { name: "Role" })).toBeEnabled();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("North");
  await send('"\n```', true);
  await expect(reply.getByRole("button", { name: "Continue" })).toBeEnabled();
  await expect(field).toHaveValue("North");
});
