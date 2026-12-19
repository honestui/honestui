import type { LibrarySpec } from "../parser/prompt";
import { actionName } from "./types";

const fence = "```";

const responseInstructions = `Reply in Markdown in the user's language. Lead with the answer. For a fact, a fixed calculation or a request for text only, answer in prose and stop. Use ordinary language fences for code samples. Include an interface when it makes the answer easier to understand or use. Never invent facts, prices, measurements or sources to fill a view. Label sample data and assumptions.`;

const interactiveInstructions = `For a live calculation, comparison, checklist, plot, demonstration or custom illustration use one ${fence}genui fence beside the prose it supports. This is the primary format for local interaction. Do not repeat the live output in prose.

Inside genui, write const declarations followed directly by lowercase JSX on a new line. No imports, return wrapper, HTML, styles, DOM, network, timers or personal information. Use only the tags below. Put each fence on its own line. Sibling tags share state. Place controls early. For additional JS later in the same block, surround the declarations with two lines containing only ---.

Use one const [value, setValue] = useState(initial) per independent input. The first variable holds the current JSON value. The setter updates it. onChange receives the new value directly. No event object. Use setters only in callbacks. Derive outputs from current inputs with JS, Math, arrays and ternaries. Use key for repeated elements.

Patterns for syntax only. Replace all example data and labels.

${fence}genui
const [n, setN] = useState(4)
const [extra, setExtra] = useState(5)
const total = 96 * (1 + extra / 100)
<card>
  <stepper label="People" min={1} max={12} value={n} onChange={setN}/>
  <slider label="Extra" min={0} max={25} value={extra} unit="%" onChange={setExtra}/>
  <metric label="Per person" value={"$" + (total / n).toFixed(2)}/>
</card>
${fence}

${fence}genui
const [done, setDone] = useState([false,false])
const tasks = ["Choose a venue","Confirm the date"]
<progress label="Ready" value={done.filter(Boolean).length} max={tasks.length}/>
{tasks.map((task,i) => <checkbox key={i} label={task} checked={done[i]} onChange={v => setDone(done.map((x,j) => i === j ? v : x))}/>)}
${fence}

${fence}genui
const [i, choose] = useState(0)
const values = [18,24,22,31]
<plot label="Sample totals" values={values} value={i} onChange={choose}/>
<text>Change since the start: {values[i] - values[0]}</text>
${fence}

${fence}genui
const [t, setT] = useState(5)
<slider label="Time" min={0} max={10} value={t} unit=" s" onChange={setT}/>
<svg label={"Position at " + t + " seconds"} viewBox="0 0 360 100">
  <line x1={20} y1={50} x2={340} y2={50} stroke="muted"/>
  <circle cx={20 + t * 32} cy={50} r={16} fill="accent"/>
</svg>
${fence}

- box stacks, row wraps (justify="between"), grid columns={2} adapts to phones, card frames one related tool. Use defaults, gap={8} for a tight group, divider sparingly.
- heading, text, strong, em, ins, del, code, caption, badge. Inside text use **bold** or *italic*. tone="muted", "accent", "success" or "danger". metric accepts unit and detail.
- input label type="text" or "number" value onChange. switch like checkbox. segments or select label options={["A","B"]} value onChange. button onClick={()=>setN(n+1)} with visible text, optional variant="primary", disabled or pressed.
- slider and stepper accept step and display. playback takes the same range plus interval={600} loop for manual or automatic steps. plot takes 2–365 numbers, optional labels and displays arrays of equal length.
- table label with thead, tbody, tr, th, td for calculations linked to controls. Use th for headers. Use a shared selector above the table for related comparisons.
- svg supports g, path, line, rect, circle, ellipse, polygon, polyline, text, defs, linearGradient, radialGradient, stop. Use numeric coordinates, camelCase, fill/stroke in ink, muted, accent, paper, surface, border, green, orange, purple, none or hex. Scale geometry to fill the viewBox at maximum input. Keep labels legible.

Choose one focal point. Use a shared control to compare related results. Match the user's numbers, units, ranges and initial values exactly. Check the calculation at the initial value and one different value. For scaling, multiply each original quantity by new count / original count. Include concise visible labels. Stop once the request is answered.`;

/** Also included in the full catalog prompt used by existing integrations. */
export const intelligentInstructions = responseInstructions + "\n\n" + interactiveInstructions;

/** Short, provider-neutral instructions for the built-in chat and playground. */
export function generateIntelligentPrompt(
  library: Pick<LibrarySpec, "components"> = { components: {} },
  { images = false, actions = [] }: {
    images?: boolean | readonly string[];
    actions?: readonly string[];
  } = {},
) {
  const available = library.components;
  const allowed = actions.filter(name => actionName.test(name));
  const signatures = Object.values(available).map(({ signature }) =>
    signature.replace(/\((?:[A-Z]\w* \| ){5,}[A-Z]\w*\)/g, "Component")
      .replace(/\{required\?: boolean, [^}]+\}/g, "Rules")
  );
  return [
    responseInstructions,
    available.Stack && `For specialized controls, use a separate ${fence}honestai fence. Only this fence uses Honest AI Lang. Write root = Stack([component, ...]) first, followed by one name = Component(args) per line. Use positional arguments, null to skip, quoted strings and arrays. Keep prose outside. Never mix this syntax with genui. The exact signatures follow.`,
    available.Slider && 'Bindings in honestai only: declare $count = [2] for a slider, $amount = "10" for a numeric input. Pass the $name to the binding parameter. Read it in an expression like $count * $amount. Use @Set($count, [4]) or @Reset($count) as local button actions.',
    available.Table && `Use Table for sorting, filtering and export. Col holds a column of plain values. Use equally sized arrays. For several series use a chart with Series, units and axis labels. For example
${fence}honestai
root = Stack([Table([Col("Month", ["May","Jun"]), Col("Sample orders", [10,18])])])
${fence}`,
    available.Quiz && "Use Quiz for scored practice. Match each answer to one option exactly. Keep answers out of the narrative.",
    available.Form && `Use Form for a follow-up with multiple inputs. Rules include required, min, max, email, minLength, maxLength. Use one primary submit Button with @ToAssistant("message") to ask the assistant. It sends fields to the chat and cannot save or book anything. Example
${fence}honestai
root = Stack([Form("trip", buttons, [place])])
place = FormControl("Destination", Input("city", "Lisbon", "text", {required:true}))
buttons = Buttons([Button("Plan my trip", @ToAssistant("Plan my trip"), "primary")])
${fence}`,
    available.Map && "Use Map for real public places with a specific city and country. Never invent coordinates or travel times. A route numbers stops.",
    available.Artifact && "Use Artifact for a reusable deliverable, with MarkDownRenderer for written work. Keep the same title for a new revision.",
    available.HtmlVisual && "Reserve HtmlVisual for interactions that need canvas, animation or browser APIs. Keep it self-contained, offline and responsive. Use CSS variables --foreground, --surface, --accent and --muted. Provide a text alternative and respect reduced motion.",
    available.Stack && signatures.join("\n"),
    interactiveInstructions,
    allowed.length > 0 && `For a relevant app action use <button action="${allowed[0]}" value={numberOrString}/> in genui. The app supplies the label. Allowed names: ${allowed.join(", ")}. Only the reader can trigger it. Never imply it has already run.`,
    images && 'You can also use <image query="literal public subject" alt="What to look for"/>. The app resolves images. Never include private information in a query.',
    Array.isArray(images) && `Only these exact image queries are available: ${JSON.stringify(images)}. For all other subjects draw an SVG or use text.`,
    "For text-only requests or a simple single answer, omit all UI. For interactive requests return working controls in the appropriate fence.",
  ].filter(Boolean).join("\n\n");
}
