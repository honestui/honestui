import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createServer } from "node:http"
import { readFile, writeFile, mkdir, mkdtemp, rm, realpath } from "node:fs/promises"
import path from "node:path"
import os from "node:os"
import { fileURLToPath, pathToFileURL } from "node:url"
import { chromium } from "@playwright/test"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const packageRoot = path.resolve(root, "package/honestui")
const { build, createServer: createViteServer } = await import(pathToFileURL(path.join(packageRoot, "node_modules/vite/dist/node/index.js")))
await mkdir(path.join(root, ".next"), { recursive: true })
const fixture = await realpath(await mkdtemp(path.join(os.tmpdir(), "honestui-browser-consumer-")))
let browser, server
try {
  const result = JSON.parse(execFileSync("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", fixture], { cwd: packageRoot, encoding: "utf8", maxBuffer: 10 * 1024 * 1024 }))
  const [packed] = Object.values(result)
  await writeFile(path.join(fixture, "package.json"), JSON.stringify({ private: true, type: "module" }))
  execFileSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", path.join(fixture, packed.filename)], { cwd: fixture, stdio: "pipe" })
  await writeFile(path.join(fixture, "index.html"), '<!doctype html><html lang="en" class="light" data-theme="light" data-style="modern"><title>HonestUI package consumer</title><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:var(--hui-color-background-panel);color:var(--hui-color-foreground-base-primary);font-family:var(--hui-font-body)"><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>')
  await writeFile(path.join(fixture, "main.tsx"), `
    import * as React from "react"
    import { createRoot } from "react-dom/client"
    import { PromptBar } from "honestui/ai/prompt-bar"
    import { TaskRows } from "honestui/ai/task-rows"
    import { EvalCompare } from "honestui/ai/eval-compare"
    import { AgentScreen } from "honestui/ai/agent-screen"
    import { Markdown } from "honestui/ai/markdown"
    import { SyntaxCode } from "honestui/syntax/react"
    import { IntelligentResponse, Renderer, honestChatLibrary } from "honestui/genui"
    import { GenerativeChat, agUIAdapter, EventType, replyPrograms } from "honestui/genui/chat"
    import "honestui/theme.css"
    import "honestui/ai.css"
    import "honestui/prose.css"
    import "honestui/syntax.css"
    const llm = {
      streamProtocol: agUIAdapter(),
      send: async ({ messages }) => {
        const input = messages.findLast(message => message.role === "user").content
        const reply = 'Package reply: ' + input + '\\n\\n\x60\x60\x60honestai\\nroot = Stack([echo])\\necho = Callout("info", "Package generated reply", "Streaming works")\\n\x60\x60\x60'
        const id = crypto.randomUUID()
        return new Response([
          { type: EventType.TEXT_MESSAGE_START, messageId: id, role: "assistant" },
          { type: EventType.TEXT_MESSAGE_CONTENT, messageId: id, delta: reply },
          { type: EventType.TEXT_MESSAGE_END, messageId: id },
        ].map(event => 'data: ' + JSON.stringify(event) + '\\n\\n').join(''), { headers: { "Content-Type": "text/event-stream" } })
      },
    }
    const [program] = replyPrograms([
      "Your order report",
      "\x60\x60\x60honestai",
      "root = Stack([trend, form])",
      'trend = AreaChart(["Jan", "Feb", "Mar"], [Series("Orders", [98, 107, 124])], "natural")',
      'form = Form("digest", actions, [email])',
      'email = FormControl("Email", Input("email", "you@example.com", "email"))',
      'actions = Buttons([Button("Subscribe", @ToAssistant("Send the digest"), "primary")])',
      "\x60\x60\x60",
    ].join("\\n"))
    const interactive = [
      "Change the **quantity**",
      "\x60\x60\x60genui",
      "const [n, setN] = useState(3)",
      '<card><stepper label="Quantity" min={1} max={12} value={n} onChange={setN}/>',
      '<metric label="Total" value={"$" + n * 8}/></card>',
      "\x60\x60\x60",
    ].join("\\n")
    function App() {
      const [payload, setPayload] = React.useState("")
      const [sent, setSent] = React.useState("")
      return <main style={{maxWidth: 720, margin: "24px auto", padding: 16}}>
        <section id="prompt" style={{ overflow: "hidden" }}>
          <PromptBar placeholder="Ask the package" mentions={[{id: "runbook", label: "runbook"}]} onSubmit={({text}) => setSent(text)} />
          <output>{sent}</output>
        </section>
        <section id="disabled"><PromptBar disabled onSubmit={() => {}} /></section>
        <section id="tasks"><TaskRows tasks={[{ id: "check", label: "Verify sources", status: "done", details: [{ label: "Found", value: "4" }] }]} /></section>
        <section id="screen"><AgentScreen title="Research" alt="Research agent workspace" src="data:image/png;base64,broken" /></section>
        <section id="eval">
          <EvalCompare
            candidates={["First", "Second", "Third", "Fourth"].map((label, index) => ({
              id: label, label, output: "Test result", metrics: { score: 1000000 + index }
            }))}
            metrics={[{key: "score", label: "Correctness", better: "higher"}]}
          />
        </section>
        <section id="syntax"><SyntaxCode code={'const answer = 42'} language="javascript" /></section>
        <section id="markdown"><Markdown>{'# Package Markdown\\n\\nA **rendered** reply.'}</Markdown></section>
        <section id="interactive"><IntelligentResponse content={interactive} /></section>
        <section id="genui"><Renderer response={'root = Stack([Callout("info", "Package renderer", "Generated UI works")])'} library={honestChatLibrary} /></section>
        <section id="report">
          <Renderer response={program} library={honestChatLibrary} onAction={event => setPayload(JSON.stringify(event.formState))} />
          <output hidden>{payload}</output>
        </section>
        <section id="chat" style={{height: 500}}><GenerativeChat llm={llm} label="Package chat" /></section>
      </main>
    }
    createRoot(document.getElementById("root")).render(<App />)
  `)
  await build({ root: fixture, configFile: false, logLevel: "error", worker: { format: "es" }, build: { outDir: "browser", target: "es2023", minify: false } })
  const assets = path.join(fixture, "browser")
  server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
      const file = path.resolve(assets, pathname === "/" ? "index.html" : `.${pathname}`)
      if (!file.startsWith(assets + path.sep)) { response.writeHead(403).end(); return }
      response.setHeader("Content-Type", ({ ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".wasm": "application/wasm" })[path.extname(file)] ?? "text/plain")
      response.end(await readFile(file))
    } catch { response.writeHead(404).end() }
  })
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve))
  browser = await chromium.launch()
  const page = await browser.newPage()
  const errors = []
  page.on("pageerror", error => errors.push(error.message))
  await page.goto(`http://127.0.0.1:${server.address().port}`)
  // A clipped parent must not hide the menu, even at the top of the page.
  await page.locator("#prompt textarea").fill("Use @")
  await page.getByRole("option", { name: "runbook" }).click()
  assert.equal(await page.locator("#prompt textarea").inputValue(), "Use @runbook ")
  await page.locator("#prompt textarea").fill("Hello package")
  await page.locator("#prompt").getByRole("button", { name: "Send", exact: true }).click()
  await page.waitForFunction(() => document.querySelector("#prompt output").textContent === "Hello package")
  await page.waitForFunction(() => document.querySelector("#syntax .prose-syntax-keyword"))
  assert.ok(await page.locator("#syntax .prose-syntax-constant").count())
  // Check the actual installed controls with no Tailwind preflight or site styles.
  const field = page.locator('#prompt [data-slot="prompt-bar-field"]')
  const metrics = await field.evaluate(element => {
    const style = getComputedStyle(element)
    const input = getComputedStyle(element.querySelector("textarea"))
    const probe = document.createElement("div")
    probe.style.borderRadius = "var(--hui-radius-frame)"
    element.append(probe)
    const radius = getComputedStyle(probe).borderRadius
    probe.remove()
    return { frame: style.borderRadius, radius, font: style.fontFamily, inputFont: input.fontFamily, sizing: input.boxSizing }
  })
  assert.ok(parseFloat(metrics.radius) > 0)
  assert.equal(metrics.frame, metrics.radius)
  assert.equal(metrics.font, metrics.inputFont)
  assert.equal(metrics.sizing, "border-box")
  const disabled = page.locator('#disabled [data-slot="prompt-bar-field"]')
  assert.notEqual(
    await field.evaluate(el => getComputedStyle(el).backgroundColor),
    await disabled.evaluate(el => getComputedStyle(el).backgroundColor),
    "the disabled composer should use the muted field surface"
  )
  await page.locator('#screen [data-status="offline"]').waitFor()
  await page.locator("#tasks button").click()
  await page.locator("#tasks").getByText("Found").waitFor()
  const interactive = page.locator("#interactive")
  await interactive.getByText("$24", { exact: true }).waitFor()
  await interactive.getByRole("button", { name: "Increase Quantity" }).click()
  await interactive.getByText("$32", { exact: true }).waitFor()
  assert.equal(await interactive.locator("strong").first().textContent(), "quantity")
  assert.equal(await interactive.locator('[data-slot="intelligent-card"]').evaluate(el => getComputedStyle(el).display), "grid")
  // The default renderer must scope the same field reset as Renderer.Content.
  const generatedField = page.locator('#report [data-slot="input-control"]')
  assert.equal(await generatedField.evaluate(el => getComputedStyle(el).boxSizing), "border-box")
  await page.setViewportSize({ width: 320, height: 800 })
  for (const id of ["prompt", "tasks", "screen", "interactive", "report"]) {
    assert.ok(await page.locator("#" + id).evaluate(el => el.scrollWidth <= el.clientWidth), id + " overflows")
  }
  await page.waitForFunction(() => {
    const plot = document.querySelector("#report canvas")
    return plot && plot.clientWidth > 0 && plot.clientWidth <= document.querySelector("#report").clientWidth
  })
  // Offscreen best-score labels must scroll with the table, not the page.
  const scorecard = page.locator('[data-slot="eval-compare-scorecard"]')
  assert.ok(await scorecard.evaluate(el => el.scrollWidth > el.clientWidth))
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.setViewportSize({ width: 1280, height: 720 })
  assert.equal(await page.locator("#markdown h1").textContent(), "Package Markdown")
  assert.ok(await page.locator("#genui").getByText("Generated UI works", { exact: true }).count())
  const report = page.locator("#report")
  const chartLabel = report.locator("summary")
  assert.notEqual(await chartLabel.evaluate(el => getComputedStyle(el).color), await report.evaluate(el => getComputedStyle(el).color), "secondary chart labels need a theme fallback")
  await report.getByRole("button", { name: /Chart type/ }).click()
  await page.getByRole("menuitemradio", { name: "Line" }).click()
  await report.locator('[data-slot="generated-chart"][data-view="LineChart"] canvas').first().waitFor()
  await chartLabel.click()
  assert.equal(await report.locator("tbody tr").count(), 3)
  assert.equal(await report.locator("tbody tr:last-child td").last().textContent(), "124")
  await report.getByRole("textbox", { name: "Email" }).fill("reader@example.test")
  await report.getByRole("button", { name: "Subscribe" }).click()
  await page.waitForFunction(() => document.querySelector("#report output").textContent.includes("reader@example.test"))
  await page.locator("#chat textarea").fill("Hello GenUI")
  await page.locator("#chat").getByRole("button", { name: "Send", exact: true }).click()
  await page.locator("#chat").getByText("Package generated reply", { exact: true }).waitFor()
  assert.ok(await page.locator("#chat").getByText("Streaming works", { exact: true }).count())
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark"
    document.documentElement.className = "dark"
  })
  await page.waitForFunction(() => getComputedStyle(document.querySelector("#syntax pre")).backgroundColor === "rgb(17, 17, 17)")
  const surfaceColor = await page.evaluate(() => {
    const surface = document.createElement("div")
    surface.style.backgroundColor = "var(--hui-color-background-panel)"
    document.body.append(surface)
    const color = getComputedStyle(surface).backgroundColor
    surface.remove()
    return color
  })
  await page.waitForFunction(expected => getComputedStyle(document.querySelector('#prompt [data-slot="prompt-bar-field"]')).backgroundColor === expected, surfaceColor)
  assert.notEqual(await page.locator("#prompt textarea").evaluate(element => getComputedStyle(element).color), "rgb(0, 0, 0)")
  assert.deepEqual(errors, [])
  await page.screenshot({ path: path.join(root, ".next/honestui-package-consumer.png"), fullPage: true })
  console.log("Packed Vite production consumer passed, including interactive GenUI, chat streaming and theme styles.")

  // Vite's development optimizer handles binary asset URLs separately from
  // its production bundler. Exercise the installed package through both.
  const dev = await createViteServer({
    root: fixture, configFile: false, logLevel: "error",
    server: { host: "127.0.0.1", port: 0, hmr: false },
    worker: { format: "es" },
    optimizeDeps: {
      entries: ["index.html"],
      esbuildOptions: { target: "es2023" },
      // Keep import.meta.url beside its asset in Vite 6. This fixture
      // lists the JSX runtimes explicitly because it has no React plugin.
      exclude: ["@jitl/quickjs-wasmfile-release-sync", "honestui/syntax/react"],
      include: ["react/jsx-runtime", "react/jsx-dev-runtime"],
    },
  })
  try {
    await dev.listen()
    const preview = await browser.newPage()
    preview.on("pageerror", error => errors.push(error.message))
    await preview.goto(dev.resolvedUrls.local[0])
    const quantity = preview.locator("#interactive")
    await quantity.getByText("$24", { exact: true }).waitFor({ timeout: 15000 })
    await quantity.getByRole("button", { name: "Increase Quantity" }).click()
    await quantity.getByText("$32", { exact: true }).waitFor()
    await preview.locator("#syntax .prose-syntax-keyword").first().waitFor()
    assert.deepEqual(errors, [])
    console.log("Packed Vite development consumer updated a GenUI calculation and highlighted code.")
  } finally {
    await dev.close()
  }
} finally {
  await browser?.close()
  if (server) await new Promise(resolve => server.close(resolve))
  await rm(fixture, { recursive: true, force: true })
}
