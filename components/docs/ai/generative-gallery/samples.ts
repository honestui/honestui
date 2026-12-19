import { intelligentExamples } from "../playground/intelligent-examples";
import { ballFlight, handshake } from "./visuals";

/**
 * Fixed chat replies for the generative UI gallery. Each is Markdown with
 * one `honestai` or `genui` block, exactly as a model would write it. `{origin}` is
 * replaced with the page's origin, since generated image URLs must be
 * absolute. Figures are sample data unless a reply says otherwise.
 */
export type GallerySample = { id: string; title: string; reply: string; format?: "genui" };

const block = (program: string) => "```honestai\n" + program.trim() + "\n```";

const IMAGE = "{origin}/landing/mail-1x.webp";

const samples: GallerySample[] = [
  ...intelligentExamples.map(({ id, label, program, format }) => ({
    id,
    title: label,
    format,
    reply: "```genui\n" + program + "\n```",
  })),
  {
    title: "Release notes",
    id: "text",
    reply: `Here’s a draft for the next release, including the export limit that still affects larger projects.

${block(`
root = Stack([header, lead, body, muted, warn, sep, label, md])
header = InlineHeader("Version 2.4", "June 12 · Release notes")
lead = TextContent("Faster project sync", "large-heavy")
body = TextContent("Sync now starts in the background, so opening a project no longer waits for it.")
muted = TextContent("Rolled out to all workspaces on Monday.", "small", "muted")
warn = TextContent("Exports over 1 GB still time out.", "default", "warning")
sep = Separator()
label = Label("What to check after updating")
md = MarkDownRenderer("- Open a shared project and check the **last synced** time.\\n- Download a small CSV and confirm the new \`updated_at\` column is present.")
`)}`,
  },
  {
    title: "Account notices",
    id: "callouts",
    reply: `I checked the latest backup. All 1,204 files made it across. There are two account issues to resolve before the next run.

${block(`
root = Stack([info, success, warning, error, quiet])
info = Callout("info", "Next backup", "The next run starts at 2 AM on Friday.")
success = Callout("success", "Backup complete", "All files are available in the June 12 snapshot.")
warning = Callout("warning", "Storage almost full", "You have used 92% of your plan.")
error = Callout("error", "Payment failed", "Update the card on file to renew your storage plan.")
quiet = TextCallout("neutral", "Retention policy", "You can restore a deleted file for 30 days.")
`)}`,
  },
  {
    title: "Debounce a search",
    id: "code",
    reply: `Wait until someone pauses typing for 200 ms before running a search. Each keystroke restarts the timer.

${block(`
root = Stack([code])
code = CodeBlock("typescript", "export function debounce<T extends unknown[]>(fn: (...args: T) => void, ms = 200) {\\n  let timer: ReturnType<typeof setTimeout> | undefined;\\n  return (...args: T) => {\\n    clearTimeout(timer);\\n    timer = setTimeout(() => fn(...args), ms);\\n  };\\n}")
`)}`,
  },
  {
    title: "Workspace previews",
    id: "images",
    reply: `Read the client’s message, check your team’s numbers and find time for a follow-up.

${block(`
root = Stack([single, gallery])
single = ImageBlock("${IMAGE}", "Client conversation in the shared inbox")
gallery = ImageGallery([{ src: "{origin}/landing/analytics-dashboard-1x.webp", alt: "Analytics dashboard with a revenue chart", details: "Team performance" }, { src: "{origin}/landing/calendar-1x.webp", alt: "Weekly work calendar", details: "Weekly schedule" }])
`)}`,
  },
  {
    title: "Compare planets",
    id: "table",
    reply: `Jupiter has the largest mean radius in this group. Sort by **Orbit** to compare the length of a year on each world.

${block(`
root = Stack([tbl, more])
tbl = Table([Col("Body", ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Ceres", "Pluto"]), Col("Type", ["Planet", "Planet", "Planet", "Planet", "Planet", "Planet", "Planet", "Planet", "Dwarf planet", "Dwarf planet"]), Col("Mean radius (km)", [2440, 6052, 6371, 3390, 69911, 58232, 25362, 24622, 470, 1188], "number"), Col("Orbit (days)", [88, 225, 365, 687, 4333, 10759, 30687, 60190, 1682, 90560], "number")], "Planets and dwarf planets")
more = FollowUpBlock([FollowUpItem("Which planets have rings?"), FollowUpItem("Compare Earth and Mars")])
`)}`,
  },
  {
    title: "Team roster",
    id: "editable-table",
    reply: `Here’s the new team roster. Check the roles and start dates before you save it.

${block(`
root = Stack([roster])
roster = EditableTable("roster", [colName, colRole, colStart], [row1, row2, row3])
colName = { type: "text", key: "name", header: "Name" }
colRole = { type: "select", key: "role", header: "Role", options: [{ value: "eng", label: "Engineering" }, { value: "design", label: "Design" }] }
colStart = { type: "date-single", key: "start", header: "Start date" }
row1 = { id: "1", values: ["Alex Kim", "eng", "2026-01-15"] }
row2 = { id: "2", values: ["Jamie Lee", "design", "2026-03-02"] }
row3 = { id: "3", values: ["Sam Ortiz", "eng", "2026-06-20"] }
`)}`,
  },
  {
    title: "Store orders",
    id: "bar-line",
    reply: `Store pickup rose **75%** from the first quarter to the fourth. Delivery peaked in Q3 and slipped by five orders in Q4.

${block(`
root = Stack([bars, lines])
bars = BarChart(["Q1", "Q2", "Q3", "Q4"], [Series("Pickup", [120, 150, 180, 210]), Series("Delivery", [90, 110, 140, 135])], "grouped", "Quarter", "Orders")
lines = LineChart(["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], [Series("Delivery", [48, 43, 49, 44, 41, 50])], "natural", "Month", "Delivery orders")
`)}`,
  },
  {
    title: "Site traffic",
    id: "area-horizontal",
    reply: `Friday brought the most traffic, with **880 visits** across desktop and mobile. The weekly breakdown shows which pages people visited.

${block(`
root = Stack([area, horizontal])
area = AreaChart(["Mon", "Tue", "Wed", "Thu", "Fri"], [Series("Desktop", [320, 410, 380, 450, 520]), Series("Mobile", [210, 260, 300, 310, 360])], "natural", "Day", "Visits")
horizontal = HorizontalBarChart(["Product pages", "Home page", "Help center"], [Series("Desktop", [1220, 610, 250]), Series("Mobile", [820, 420, 190])], "stacked", "Page", "Visits")
`)}`,
  },
  {
    title: "Phone comparison",
    id: "radar",
    reply: `The Air leads on camera quality. The Plus scores higher on battery life and value. Each score is out of ten.

${block(`
root = Stack([radar])
radar = RadarChart(["Speed", "Battery", "Camera", "Screen", "Value"], [Series("Air", [8, 7, 9, 8, 5]), Series("Plus", [7, 9, 7, 7, 8])])
`)}`,
  },
  {
    title: "Monthly budget",
    id: "parts-of-whole",
    reply: `Rent takes **56%** of the $2,500 budget. After food and transit, $400 remains for savings. Here are three ways to see that split.

${block(`
root = Stack([pie, radial, stacked])
pie = PieChart(["Rent", "Food", "Transit", "Savings"], [1400, 520, 180, 400], "donut")
radial = RadialChart(["Rent", "Food", "Transit", "Savings"], [1400, 520, 180, 400])
stacked = SingleStackedBarChart(["Rent", "Food", "Transit", "Savings"], [1400, 520, 180, 400])
`)}`,
  },
  {
    title: "Shop size and sales",
    id: "scatter",
    reply: `In this six-store sample, larger stores had higher weekly sales. Select a point to check the figures.

${block(`
root = Stack([scatter])
scatter = ScatterChart([ScatterSeries("Stores", [Point(12, 140), Point(18, 190), Point(25, 230), Point(31, 260), Point(40, 330), Point(46, 360)])], "Floor area (100 m²)", "Weekly sales ($k)")
`)}`,
  },
  {
    title: "Plan a trip",
    id: "form",
    reply: `I can put together an itinerary once I know your dates, budget and travel style.

${block(`
root = Stack([formCard])
formCard = Card([header, form])
header = CardHeader("Plan your trip", "Choose a destination or leave it open for suggestions.")
form = Form("trip", buttons, [fcDestination, fcDates, fcPeople, fcType, fcBudget, fcStay, fcNotes])
buttons = Buttons([Button("Plan my trip", @ToAssistant("Plan a trip from my answers"), "primary"), Button("Surprise me", @ToAssistant("Surprise me with a destination"), "secondary")], "row")
fcDestination = FormControl("Destination", Input("destination", "e.g. Lisbon, Portugal", "text"))
fcDates = FormControl("Travel dates", DatePicker("dates", "range", { required: true }))
fcPeople = FormControl("Travellers", Select("people", [SelectItem("1", "1"), SelectItem("2", "2"), SelectItem("3-4", "3–4"), SelectItem("5+", "5 or more")], "Choose", { required: true }))
fcType = FormControl("Trip type", OptionCards("type", "single", [OptionCard("outdoors", "Outdoors", "Hiking and nature", Icon("mountain", "nature")), OptionCard("city", "City break", "Food, museums and nightlife", Icon("building-2", "buildings"))]))
fcBudget = FormControl("Budget per person (USD)", Slider("budget", "discrete", 500, 5000, 500, [2000], "Budget"))
fcStay = FormControl("Where to stay", Chips("stay", "multiple", [ChipItem("hotel", "Hotel", Icon("building", "buildings")), ChipItem("rental", "Rental", Icon("home", "home")), ChipItem("camping", "Camping", Icon("tent", "nature"))], {}, ["hotel"]))
fcNotes = FormControl("Anything else?", TextArea("notes", "Dietary needs, access requirements, interests", 3))
`)}`,
  },
  {
    title: "Email preferences",
    id: "choices",
    reply: `Choose how often you want a digest and what it should cover.

${block(`
root = Stack([prefs])
prefs = Form("prefs", buttons, [fcPlan, fcTopics, fcAlerts])
buttons = Buttons([Button("Save preferences", @ToAssistant("Here are my preferences"), "primary")])
fcPlan = FormControl("Delivery", RadioGroup("frequency", [RadioItem("Weekly", "Every Friday morning", "weekly"), RadioItem("Monthly", "On the first day of each month", "monthly")], "weekly"))
fcTopics = FormControl("Topics", CheckBoxGroup("topics", [CheckBoxItem("Product news", "New features and fixes", "news"), CheckBoxItem("Guides", "Tips for getting more done", "guides", true)]))
fcAlerts = FormControl("Alerts", SwitchGroup("alerts", [SwitchItem("Email", "Deliver a copy to my inbox", "email", true), SwitchItem("Push", "Let me know when the digest is ready", "push")], "card"))
`)}`,
  },
  {
    title: "Follow-up actions",
    id: "buttons",
    reply: `Generative UI lets a model respond with an interface you can use. Where would you like to start?

${block(`
root = Stack([actions, icons])
actions = Buttons([Button("Show me an example", @ToAssistant("Show me an example"), "primary"), Button("Explain it simply", @ToAssistant("Explain it simply"), "secondary"), Button("Read the docs", @OpenUrl("{origin}/docs/ai/generative"), "tertiary")], "row")
icons = Buttons([IconButton("Like this answer", Icon("thumbs-up", "feedback"), @ToAssistant("I liked that answer"), "secondary"), IconButton("Share", Icon("share", "actions"), @ToAssistant("How do I share this?"), "secondary")], "row")
`)}`,
  },
  {
    title: "Release checklist",
    id: "lists",
    reply: `Two items are left before deployment. Tick them off here as you finish.

- [ ] Run the tests
- [ ] Update the changelog
- [x] Tag the release

${block(`
root = Stack([list, more])
list = ListBlock([ListItem("Install the CLI", "One command with npm"), ListItem("Sign in", "Opens your browser once"), ListItem("Deploy", "Pushes the current folder", null, "Show me how", @ToAssistant("Show me how to deploy"))], "number")
more = FollowUpBlock([FollowUpItem("How do I roll back a deploy?"), FollowUpItem("Can I deploy from CI?")])
`)}`,
  },
  {
    title: "Plan options and FAQs",
    id: "tabs-accordion",
    reply: `You can start with one project for free. Compare the plans and check the terms before adding teammates.

${block(`
root = Stack([tabs, faq])
tabs = Tabs([TabItem("starter", "Starter", [CardHeader("Free", "One project for one person"), Callout("info", "Included", "Five saved views and 30 days of history.")]), TabItem("team", "Team", [CardHeader("$12 per seat", "Billed monthly"), Callout("success", "Included", "Unlimited projects, shared views and a year of history.")])])
faq = Accordion([AccordionItem("refund", "Can I get a refund?", [TextContent("Yes, within 30 days of purchase.")]), AccordionItem("seats", "Can I add seats later?", [TextContent("Yes. New seats are prorated.")])])
`)}`,
  },
  {
    title: "Debug a cache",
    id: "sections",
    reply: `I found why the French page sometimes displays English text. The cache treats the two pages as one.

${block(`
root = Stack([sections])
sections = SectionBlock([SectionItem("cause", "What causes it", [TextContent("The cache key ignores the locale, so one language's page is served to everyone.")]), SectionItem("fix", "How to fix it", [CodeBlock("ts", "const key = \`\${path}:\${locale}\`")])], true)
`)}`,
  },
  {
    title: "Move a workspace",
    id: "steps-carousel-modal",
    reply: `Start with a copy of your projects, then choose a plan for the new workspace.

${block(`
root = Stack([steps, carousel, open, details])
$showDetails = false
steps = Steps([StepsItem("Export", "Download your data as CSV."), StepsItem("Map columns", "Match each column to a field."), StepsItem("Import", "Review the preview, then confirm.")])
carousel = Carousel([[CardHeader("Starter", "$0 / month"), TextContent("One project and community support.")], [CardHeader("Team", "$12 / seat"), TextContent("Unlimited projects and shared workspaces.")], [CardHeader("Business", "$30 / seat"), TextContent("SSO, audit logs and priority support.")]], "card")
open = Buttons([Button("Compare all plans", @Set($showDetails, true), "secondary")])
details = Modal("All plans", $showDetails, [Table([Col("Plan", ["Starter", "Team", "Business"]), Col("Price ($/seat)", [0, 12, 30], "number")])], "md")
`)}`,
  },
  {
    title: "Order summary",
    id: "data-display",
    reply: `Your order comes to **$97.74** with shipping and tax.

${block(`
root = Stack([tags, entities])
tags = TagBlock(["Order 1042", "Paid", "Standard shipping"])
entities = EntityList([{ left: "Subtotal", right: "$84.00", rightVariant: "number" }, { left: "Shipping", right: "$6.50", rightVariant: "number" }, { left: "Tax", right: "$7.24", rightVariant: "number" }], "default", { left: "Item", right: "Amount", rightVariant: "number" }, { left: "Total", right: "$97.74", rightVariant: "number" })
`)}`,
  },
  {
    title: "Store performance",
    id: "metric-cards",
    reply: `Revenue reached **$48,200** this month. Orders are up 12% compared with the previous 30 days.

${block(`
root = Stack([kpis, overview])
kpis = SnippetCardBlock([kpi1, kpi2, kpi3], "grid", true)
kpi1 = SnippetCardItem("revenue", IconText(Icon("circle-dollar-sign", "finance"), "neutral", "m", "Revenue", "Month to date"), BoldText("number", "$48,200", "+8.1%", "metric"))
kpi2 = SnippetCardItem("users", IconText(Icon("users", "people"), "neutral", "m", "Active users", "This month"), BoldText("number", "1,204", "+3.4%", "metric"))
kpi3 = SnippetCardItem("churn", IconText(Icon("user-minus", "people"), "neutral", "m", "Churn", "This month"), BoldText("number", "1.8%", "-0.3%", "metric"))
overview = OverviewCardBlock([ov1, ov2], "grid", true)
ov1 = OverviewCardItem("orders", Text("text", "Orders"), MetricIndicatorInline("3,420", "Last 30 days", { direction: "up", value: 12 }))
ov2 = OverviewCardItem("refunds", Text("text", "Refunds"), MetricIndicatorInline("41", "Last 30 days", { direction: "down", value: 5 }))
`)}`,
  },
  {
    title: "Workspace plans",
    id: "content-cards",
    reply: `**Pro** lets your team share an inbox and give clients read-only access.

${block(`
root = Stack([context, products, included, visual])
context = ContextCardBlock([ContextCardItem("inbox", "One shared inbox", "Three teammates need to manage requests.", "gray"), ContextCardItem("clients", "Client access", "Customers need read-only project links.", "gray")], "grid", true)
products = CompositeCardBlock([pro, mini], "grid", true)
pro = CompositeCardItem("pro", ImageTextLarge("${IMAGE}", "Team inbox with a client conversation", "Workspace Pro", "Up to five teammates", true), [Text("text", "Assign requests and share project views with clients.")], { price: MetricIndicatorWithStrikethrough("$29", "per month", "$39"), button: Button("Choose Pro", @ToAssistant("I'd like Workspace Pro"), "primary") })
mini = CompositeCardItem("mini", ImageTextLarge("{origin}/landing/file-manager-1x.webp", "Personal files and projects", "Workspace Mini", "One person", true), [Text("text", "Keep files and project notes in a private workspace.")], { price: MetricIndicatorWithStrikethrough("$14", "per month"), button: Button("Choose Mini", @ToAssistant("I'd like Workspace Mini"), "secondary") })
included = ImageText("{origin}/logo.svg", "Honest UI", "Included with Pro", "Two shared workspace templates", true, "horizontal", 32)
visual = VisualCardBlock([VisualCardItem(BoldText("text", "Team reports"), "reports", "{origin}/landing/analytics-dashboard-1x.webp", Tag("12 views", null, "sm", "neutral"), "Team performance and revenue history"), VisualCardItem(BoldText("text", "Team calendar"), "calendar", "{origin}/landing/calendar-1x.webp", Tag("5 views", null, "sm", "neutral"), "A calendar with meetings and focus time")], "grid", true)
`)}`,
  },
  {
    title: "Savings calculator",
    id: "calculator",
    reply: `At $300 a month, you’ll deposit **$36,000** over ten years. Change the rate to see how much growth comes from the assumed return.

${block(`
root = Stack([savings, growth])
$monthly = [300]
$rate = "5"
$years = "10"
savings = Calculator([fcMonthly, fcRate, fcYears], [balance, deposited], "Each monthly deposit grows at the annual return ÷ 12, compounded monthly. Returns aren't guaranteed, and this ignores taxes, fees and inflation.")
fcMonthly = FormControl("Monthly deposit ($)", Slider("monthly", "continuous", 50, 2000, 50, [300], "Monthly deposit", null, $monthly))
fcRate = FormControl("Annual return (%)", Input("rate", "5", "number", { required: true, min: 0, max: 20 }, $rate), "An assumption, not a promise")
fcYears = FormControl("Years", Input("years", "10", "number", { required: true, min: 1, max: 50 }, $years))
balance = Result("Final balance", $rate == 0 ? $monthly * 12 * $years : $monthly * (@Pow(1 + $rate / 1200, $years * 12) - 1) / ($rate / 1200), "currency")
deposited = Result("You deposit", $monthly * 12 * $years, "currency")
growth = LineChart(@Each(@Range(1, $years), "y", "Year " + y), [Series("Balance", @Each(@Range(1, $years), "y", $rate == 0 ? $monthly * 12 * y : $monthly * (@Pow(1 + $rate / 1200, y * 12) - 1) / ($rate / 1200)))], "natural", "Year", "Balance ($)")
`)}`,
  },
  {
    title: "Dice simulator",
    id: "simulation",
    reply: `A fair die should land on six about 100 times in 600 rolls. Run a few trials to see how much the count varies.

${block(`
root = Stack([dice])
$run = 1
$rolls = "600"
dice = Calculator([fcRolls], [sixes], "Each roll has a one-in-six chance of landing on six. A new trial uses a different random seed.", again)
fcRolls = FormControl("Rolls", Input("rolls", "600", "number", { required: true, min: 1, max: 10000 }, $rolls))
sixes = Result("Sixes rolled", @Sum(@Each(@Range(1, $rolls), "t", @Random([$run, t, "die"], 1, 6) == 6 ? 1 : 0)))
again = Buttons([Button("Roll again", @Set($run, $run + 1), "secondary")])
`)}`,
  },
  {
    title: "C pointers quiz",
    id: "quiz",
    reply: `Try these two pointer questions. You can change an answer before you submit, then review the explanation for each one.

${block(`
root = Stack([quiz])
quiz = Quiz([q1, q2])
q1 = QuizQuestion("Given \`int x = 10; int *p = &x;\`, what is \`*p\`?", ["The address of \`x\`", "\`10\`", "The address of \`p\`"], "\`10\`", "\`*p\` follows the address stored in \`p\` and reads the value there.")
q2 = QuizQuestion("Which statement changes \`x\` through \`p\`?", ["\`p = 20;\`", "\`*p = 20;\`", "\`&p = 20;\`"], "\`*p = 20;\`", "\`*p\` names the memory \`p\` points to.")
`)}`,
  },
  {
    title: "Anatomy of a web request",
    id: "diagrams",
    reply: `Follow a request from the address bar to the server, then see how the browser lays out a card in the returned page.

${block(`
root = Stack([pointer, chain, url, layers, box])
pointer = Diagram([browser, server], ["requests"], "The browser asks for a page.")
browser = DiagramNode("Browser", "GET /docs/page", "Requests the English version")
server = DiagramNode("Server", "200 OK", "Returns an HTML page")
chain = Diagram([address, gateway, page], ["HTTPS", "Lookup"], "A cache hit can skip the final lookup.")
address = DiagramNode("Address bar", "example.com", "Picks the site to visit")
gateway = DiagramNode("Edge cache", "/docs/page?lang=en", "Checks for a saved copy")
page = DiagramNode("Page service", "text/html", "Builds the page on a cache miss")
layers = PartsDiagram([app, tls, tcp, ip], "stack", "An example network stack, from application to network.")
app = DiagramPart("Application", "HTTP/2", "Requests and responses")
tls = DiagramPart("Security", "TLS 1.3", "Encrypts the stream")
tcp = DiagramPart("Transport", "TCP", "Ordered, reliable bytes")
ip = DiagramPart("Network", "IPv6", "Routes packets between hosts")
box = PartsDiagram([margin, border, padding, content], "nested", "CSS box model, outermost first.")
margin = DiagramPart("Margin", "16px", "Space outside the border")
border = DiagramPart("Border", "1px", "The visible edge")
padding = DiagramPart("Padding", "12px", "Space inside the border")
content = DiagramPart("Content", "320 × 80", "Text and children")
url = PartsDiagram([scheme, host, path, query], "row", "Read it left to right.")
scheme = DiagramPart("Scheme", "https://", "How to connect")
host = DiagramPart("Host", "example.com", "Which server", 2)
path = DiagramPart("Path", "/docs/page", "Which resource", 2)
query = DiagramPart("Query", "?lang=en", "Extra parameters")
`)}`,
  },
  {
    title: "Road trip itinerary",
    id: "map",
    reply: `Start in Denver, visit Arches National Park, then spend the night in Moab.

${block(`
root = Stack([trip])
trip = Map([denver, arches, moab], "route")
denver = MapPlace("Denver", "Denver, Colorado, USA", "Start")
arches = MapPlace("Arches National Park", "Arches National Park, Utah, USA", "Delicate Arch trail")
moab = MapPlace("Moab", "Moab, Utah, USA", "Overnight")
`)}`,
  },
  {
    title: "Onboarding document",
    id: "artifact",
    reply: `I drafted a four-week plan for the new engineer. Open the document to edit a milestone or download the plan.

${block(`
root = Stack([plan])
plan = Artifact("Onboarding plan", [doc], "Markdown · 4 weeks")
doc = MarkDownRenderer("## Week 1 · Get set up\\n- Meet the team and choose a pairing partner\\n- Run the app locally and fix a small bug\\n\\n## Week 2 · Pair on a ticket\\n- Follow a support request through to a release\\n- Write a regression test together\\n\\n## Week 3 · Own a change\\n- Scope and ship one small improvement\\n- Walk the team through the tradeoffs\\n\\n## Week 4 · Reflect\\n- Review feedback with your manager\\n- Pick a project for next month")
`)}`,
  },
  {
    title: "TCP handshake",
    id: "html-visual",
    reply: `A TCP connection starts with three messages. Step through the exchange to see which side sends each one.

${block(`
root = Stack([handshake])
handshake = HtmlVisual("TCP three-way handshake", ${JSON.stringify(handshake)}, "Use Next to step through the exchange.", 320)
`)}`,
  },
  {
    title: "Ball trajectory",
    id: "canvas-visual",
    reply: `Change the starting speed or angle to see how far the ball travels. Press **Launch** to watch it follow the curve.

${block(`
root = Stack([sim])
sim = HtmlVisual("Ball in flight", ${JSON.stringify(ballFlight)}, "Level ground, constant gravity and no air resistance.", 410)
`)}`,
  },
];

export const gallerySamples: Record<string, GallerySample> = Object.fromEntries(
  samples.map((sample) => [sample.id, sample]),
);

/** The program inside a sample's fence, for the Source view. */
export function sampleProgram(reply: string) {
  return reply.match(/```(?:honestai|genui)\n([\s\S]*?)\n```/)?.[1] ?? "";
}
