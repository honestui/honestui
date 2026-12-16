"use client";

import { Calculator, ChartColumn, ListChecks, ShoppingBag, Truck } from "honestui/icons";
import {
  GenerativeChat,
  agUIAdapter,
  type ChatLLM,
  EventType,
} from "@/registry/honest-ai/generative/chat";
// Prompt starters have real, local interactions. Other messages are echoed.
const starters = [
  { id: "list", label: "Make a launch checklist", icon: <ListChecks className="text-[var(--hui-color-foreground-accent-primary)]" /> },
  { id: "ship", label: "Compare delivery options", icon: <Truck className="text-[var(--hui-attention-11)]" /> },
  { id: "orders", label: "Chart weekly orders", icon: <ChartColumn className="text-[var(--hui-success-11)]" /> },
  { id: "cost", label: "Estimate packing costs", icon: <Calculator className="text-[var(--hui-color-viz-iris-9)]" /> },
];

function sampleReply(input: string) {
  switch (input) {
    case starters[0].label:
      return [
        "Three things to check before launch.",
        "",
        "- [x] Rehearse a rollback",
        "- [ ] Run a test order",
        "- [ ] Share the release notes",
        "",
        "```honestai",
        'root = Stack([Callout("info", "Release window", "Thursday, 10:00–11:00 AM Eastern")])',
        "```",
      ].join("\n");
    case starters[1].label:
      return [
        "Express arrives two days sooner for an extra $8.",
        "",
        "```honestai",
        'root = Stack([Table([Col("Method", ["Standard", "Express"]), Col("Arrival", ["Friday", "Wednesday"]), Col("Price", ["$6", "$14"])], "Delivery options")])',
        "```",
      ].join("\n");
    case starters[2].label:
      return [
        "Orders peaked on Friday, with 42 shipments.",
        "",
        "```honestai",
        'root = Stack([BarChart(["Mon", "Tue", "Wed", "Thu", "Fri"], [Series("Orders", [16, 24, 18, 31, 42])], "grouped")])',
        "```",
      ].join("\n");
    case starters[3].label:
      return [
        "At $1.20 per box, packing 50 orders costs **$60**. Adjust either input to compare quantities.",
        "",
        "```honestai",
        "root = Stack([estimate])",
        "$boxes = [50]",
        '$price = "1.20"',
        'estimate = Calculator([quantity, price], [amount], "One box per order.")',
        'quantity = FormControl("Orders", Slider("boxes", "continuous", 1, 200, 1, [50], "Orders", null, $boxes))',
        'price = FormControl("Cost per box ($)", Input("price", "1.20", "number", { min: 0, required: true }, $price))',
        'amount = Result("Packing cost", $boxes * $price, "currency")',
        "```",
      ].join("\n");
    default:
      return [
        "```honestai",
        `root = Stack([Callout("info", "Local reply", ${JSON.stringify(`You sent: ${input}`)})])`,
        "```",
      ].join("\n");
  }
}

const llm: ChatLLM = {
  streamProtocol: agUIAdapter(),
  send: async ({ messages, signal }) => {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    const last = messages.findLast((message) => message.role === "user");
    const input = typeof last?.content === "string" ? last.content : "";
    const reply = sampleReply(input);
    const id = crypto.randomUUID();
    const events = [
      { type: EventType.TEXT_MESSAGE_START, messageId: id, role: "assistant" },
      { type: EventType.TEXT_MESSAGE_CONTENT, messageId: id, delta: reply },
      { type: EventType.TEXT_MESSAGE_END, messageId: id },
    ];
    return new Response(
      events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""),
      { headers: { "Content-Type": "text/event-stream" } },
    );
  },
};
export default function GenerativeChatDemo() {
  return (
    <div data-slot="generative-chat-demo" className="h-[34rem] w-full min-w-0">
      <GenerativeChat
        llm={llm}
        label="Local generative chat example"
        welcome={{
          title: "Store assistant",
          icon: <ShoppingBag />,
          description: "Send a message to start.",
          suggestions: starters,
          suggestionsLayout: "list",
        }}
      />
    </div>
  );
}
