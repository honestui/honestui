/** Local programs use the same renderer as an app. The prompt is only sent if the reader chooses to send it. */
export const examples = [
  {
    id: "sales",
    label: "Sales report",
    prompt:
      "Show a year of sample monthly orders for a coffee shop. Compare December with November and chart the trend.",
    program: `root = Stack([highlights, trend])
highlights = OverviewCardBlock([orders, average], "grid", true)
orders = OverviewCardItem("orders", Text("text", "December orders"), MetricIndicatorInline("302", "vs. November", { direction: "up", value: 18.4 }))
average = OverviewCardItem("basket", Text("text", "Average order"), MetricIndicatorInline("$24.50", "vs. November", { direction: "up", value: 4.7 }))
trend = AreaChart(months, [sales], "natural", "Month", "Orders")
months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
sales = Series("Orders", [118, 145, 136, 162, 180, 169, 205, 218, 203, 237, 255, 302])`,
  },
  {
    id: "split",
    label: "Split a bill",
    prompt:
      "Split a $184.50 dinner bill between four people. Let me adjust the tip and party size, and show the cost per person.",
    program: `root = Stack([bill])
$amount = "184.50"
$tip = [20]
$people = [4]
bill = Calculator([amount, tip, people], [share, total, gratuity], "Add the tip, then divide by the number of people. Each share is rounded to the nearest cent.")
amount = FormControl("Bill before tip ($)", Input("amount", "0.00", "number", { required: true, min: 0 }, $amount))
tip = FormControl("Tip (%)", Slider("tip", "continuous", 0, 35, 1, [20], "Tip", null, $tip))
people = FormControl("People", Slider("people", "continuous", 1, 12, 1, [4], "People", null, $people))
share = Result("Per person", $amount * (1 + $tip / 100) / $people, "currency", "", "USD", 2)
total = Result("Total with tip", $amount * (1 + $tip / 100), "currency", "", "USD", 2)
gratuity = Result("Tip amount", $amount * $tip / 100, "currency", "", "USD", 2)`,
  },
  {
    id: "trip",
    label: "Trip planner",
    prompt: "Make a short weekend trip form. Ask for my destination, dates, travel pace and interests.",
    program: `root = Stack([weekend])
weekend = Card([title, trip])
title = CardHeader("A weekend away", "Choose a place and a few things you'd like to do.")
trip = Form("trip", actions, [destination, dates, pace, interests])
destination = FormControl("Destination", Input("destination", "Lisbon, Portugal", "text", { required: true }))
dates = FormControl("Travel dates", DatePicker("dates", "range", { required: true }))
pace = FormControl("Travel pace", OptionCards("pace", "single", [slow, busy]))
slow = OptionCard("slow", "Take it slow", "One outing each day", Icon("coffee"))
busy = OptionCard("busy", "See it all", "A full day of stops", Icon("map"))
interests = FormControl("Interests", Chips("interests", "multiple", [ChipItem("food", "Food"), ChipItem("art", "Art"), ChipItem("music", "Live music"), ChipItem("walks", "Walks")], {}, ["food", "art"]))
actions = Buttons([Button("Plan my weekend", @ToAssistant("Plan my weekend"), "primary")])`,
  },
  {
    id: "quiz",
    label: "Design quiz",
    prompt: "Quiz me on three practical interface design decisions, then explain the answers.",
    program: `root = Stack([quiz])
quiz = Quiz([numbers, fields, motion])
numbers = QuizQuestion("Which type setting keeps numbers aligned as a dashboard updates?", ["Small caps", "Tabular figures", "Tighter letter spacing"], "Tabular figures", "Each digit has the same width, so a 1 can replace an 8 without shifting the line.")
fields = QuizQuestion("Where should a field label go if people need to refer to it while typing?", ["Above the input", "In the placeholder", "Inside a tooltip"], "Above the input", "A visible label stays in view when the field has a value.")
motion = QuizQuestion("How can a status change stay clear with motion turned off?", ["Play a shorter animation", "Change only the color", "Show a text label and an icon"], "Show a text label and an icon", "A persistent label makes the result clear even if someone misses the transition.")`,
  },
] as const;

export type PlaygroundExample = (typeof examples)[number];
