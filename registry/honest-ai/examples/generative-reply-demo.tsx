"use client";

import { ChartColumn, FilePen, PanelsTopLeft, TableProperties, Workflow } from "honestui/icons";
import {
  GenerativeChat,
  agUIAdapter,
  type ChatLLM,
  EventType,
} from "@/registry/honest-ai/generative/chat";

const q = JSON.stringify;

const plan = [
  "## Week 1: Setup",
  "- Laptop, accounts and access",
  "- Meet the team",
  "",
  "## Week 2: Shadowing",
  "- Pair on two tickets",
  "",
  "## Week 3: First task",
  "- Ship one small change",
  "",
  "## Week 4: Review",
  "- Check-in with your manager",
].join("\n");

// Mean radius (km) and orbital period (Earth days), rounded.
const bodies = [
  ["Mercury", "Planet", 2440, 88],
  ["Venus", "Planet", 6052, 225],
  ["Earth", "Planet", 6371, 365],
  ["Mars", "Planet", 3390, 687],
  ["Jupiter", "Planet", 69911, 4333],
  ["Saturn", "Planet", 58232, 10759],
  ["Uranus", "Planet", 25362, 30687],
  ["Neptune", "Planet", 24622, 60190],
  ["Ceres", "Dwarf planet", 470, 1682],
  ["Pluto", "Dwarf planet", 1188, 90560],
] as const;

const handshake = `<style>
  .ends, .row, .tools { display:flex; align-items:center; justify-content:space-between; gap:8px }
  .ends { font-weight:550 }
  .row { padding:12px 0; color:var(--muted) }
  .row::before, .row::after { content:''; flex:1; border-top:1px dashed currentColor }
  .row.active { color:var(--accent); font-weight:600 }
  .row.active::before, .row.active::after { border-top:2px solid }
  .tools { margin-top:12px; flex-wrap:wrap }
</style>
<div class="ends"><span>Client</span><span>Server</span></div>
<div class="row active">SYN →</div>
<div class="row">← SYN-ACK</div>
<div class="row">ACK →</div>
<div class="tools"><span role="status">Request a connection</span><button>Next</button></div>
<script>
  let index = 0;
  const messages = ['Request a connection', 'Accept the request', 'Confirm the connection'];
  const button = document.querySelector('button');
  button.onclick = () => {
    index = (index + 1) % 3;
    document.querySelectorAll('.row').forEach((row, i) => row.classList.toggle('active', i === index));
    document.querySelector('[role=status]').textContent = messages[index];
    button.textContent = index === 2 ? 'Start over' : 'Next';
  };
</script>`;

const block = (...lines: string[]) => ["```honestai", ...lines, "```"].join("\n");

const REPLIES: Record<string, string> = {
  artifact: [
    "The first week covers setup. By the third, the new engineer ships a small change. Open the plan to adjust the milestones.",
    "",
    block(
      "root = Stack([plan])",
      `plan = Artifact("Onboarding plan", [doc], "Markdown · 4 weeks")`,
      `doc = MarkDownRenderer(${q(plan)})`,
    ),
  ].join("\n"),
  table: [
    "Filter by **dwarf** to compare Ceres and Pluto, or choose **Ask about rows** to attach a selection to your next question.",
    "",
    block(
      "root = Stack([tbl])",
      `tbl = Table([Col("Body", ${q(bodies.map((b) => b[0]))}), Col("Type", ${q(bodies.map((b) => b[1]))}), Col("Mean radius (km)", ${q(bodies.map((b) => b[2]))}, "number"), Col("Orbit (days)", ${q(bodies.map((b) => b[3]))}, "number")], "Planets and dwarf planets")`,
    ),
  ].join("\n"),
  chart: [
    "Jupiter’s mean radius is about **11 times Earth’s**. Open **View data** for the exact values used in the chart.",
    "",
    block(
      "root = Stack([chart])",
      `chart = BarChart(${q(bodies.slice(0, 8).map((b) => b[0]))}, [Series("Mean radius (km)", ${q(bodies.slice(0, 8).map((b) => b[2]))})], "grouped", "Planet", "Mean radius (km)")`,
    ),
  ].join("\n"),
  visual: [
    "The client and server send **three messages** to open a TCP connection. Step through them below.",
    "",
    block(
      "root = Stack([handshake])",
      `handshake = HtmlVisual("TCP three-way handshake", ${q(handshake)}, "Each arrow shows the direction of one message.", 220)`,
    ),
  ].join("\n"),
};

const MENU =
  "No model is connected. Send **artifact**, **table**, **chart** or **visual** to see a saved sample reply.";

const llm: ChatLLM = {
  streamProtocol: agUIAdapter(),
  send: async ({ messages, signal }) => {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    const last = messages.findLast((message) => message.role === "user");
    const input = typeof last?.content === "string" ? last.content.toLowerCase() : "";
    const key = Object.keys(REPLIES).find((name) => input.includes(name));
    const reply = key ? REPLIES[key] : MENU;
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

export default function GenerativeReplyDemo() {
  return (
    <div data-slot="generative-reply-demo" className="h-[34rem] w-full min-w-0">
      <GenerativeChat
        llm={llm}
        label="Generative reply features example"
        welcome={{
          title: "Choose a sample reply",
          icon: <PanelsTopLeft />,
          description: "Pick a task to put a prompt in the composer.",
          suggestionsLayout: "grid",
          suggestions: [
            { id: "artifact", label: "Edit a plan", prompt: "Show a sample onboarding plan as an artifact.", icon: <FilePen className="text-[var(--hui-color-foreground-accent-primary)]" /> },
            { id: "table", label: "Filter a table", prompt: "List planets and dwarf planets in a table.", icon: <TableProperties className="text-[var(--hui-success-11)]" /> },
            { id: "chart", label: "Compare radii", prompt: "Chart the radius of each planet.", icon: <ChartColumn className="text-[var(--hui-attention-11)]" /> },
            { id: "visual", label: "Run a visual", prompt: "Create a visual of the TCP three-way handshake.", icon: <Workflow className="text-[var(--hui-color-viz-iris-9)]" /> },
          ],
        }}
      />
    </div>
  );
}
