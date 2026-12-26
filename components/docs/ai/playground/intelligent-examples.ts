/** Real programs, shared by the offline playground, source editor and gallery. */
export const intelligentExamples = [
  {
    id: "star-trails",
    label: "Star trails",
    prompt: "Why do stars leave curved trails in long exposures? Let me change the exposure and see what happens.",
    format: "genui",
    program: `const [minutes, setMinutes] = useState(150)
const degrees = minutes * 360 / 1436
const time = (minutes >= 60 ? Math.floor(minutes / 60) + " hr " : "") + (minutes % 60 ? minutes % 60 + " min" : "")

<card padding={12}>
  <grid columns={2} minWidth={244} gap={22} align="center">
    <box gap={16} padding={6}>
      <box gap={6}>
        <heading>Why do stars leave trails?</heading>
        <text tone="muted">Earth’s rotation makes stars appear to circle the celestial pole. A longer exposure reveals a longer arc.</text>
      </box>
      <slider label="Exposure" min={5} max={360} step={5} value={minutes} onChange={setMinutes} display={time.trim()}/>
      <caption>Sky rotation · {degrees.toFixed(1)}° in this exposure</caption>
    </box>
    ---
    const sweep = degrees * Math.PI / 180
    const noise = i => Math.abs(Math.sin(i * 78.233) * 43758.54) % 1
    const colors = ["#cbe9ff", "#ffffff", "#96ceff", "#fff2cc"]
    // Keep the slider responsive. Integer coordinates in hundredths of a
    // pixel avoid formatting thousands of decimals on every change.
    const point = (r, a) => Math.round(17400 + r * Math.cos(a)) + " " + Math.round(9000 + r * Math.sin(a))
    // Each path holds marks of the same hue, thickness and brightness.
    const sky = {}
    const draw = (d, color, width, brightness) => {
      const band = Math.round(brightness * 10)
      const key = color + "/" + width + "/" + band
      if (!sky[key]) sky[key] = { color, width, opacity: band / 10, d: "" }
      sky[key].d += d
    }
    for (let i = 0; i < 265; i++) {
      const r = 500 + 24400 * noise(i + 1)
      const a = noise(i + 318) * 2 * Math.PI
      const radius = Math.round(r)
      const arc = "M" + point(r, a) + " A" + radius + " " + radius + " 0 0 1 " + point(r, a + sweep)
      draw(arc, colors[i % 4], i % 11 === 0 ? 135 : 64, .14 + .8 * noise(i + 12))
    }
    // A short line with round ends draws a single star.
    for (let i = 0; i < 92; i++) {
      const x = Math.round(40000 * noise(i + 100))
      const y = Math.round(16400 * noise(i + 27))
      draw("M" + x + " " + y + "h1", "white", i % 9 ? 112 : 188, .24 + .74 * noise(i + 3))
    }
    // Each height needs just one path and one scale for all its trees.
    const pine = "l-4 12 2 -1 -4 8 5 -1 0 5 2 0 0 -5 5 1 -4 -8 2 1Z"
    const forest = {}
    for (let i = 0; i < 63; i++) {
      const x = i * 6.5
      const h = Math.round(8 + noise(i + 50) * 30 * Math.abs(x - 195) / 210)
      const y = 227 - Math.abs(x - 190) * .23 - h
      const scale = h / 20
      if (!forest[h]) forest[h] = { scale, d: "" }
      forest[h].d += "M" + (x / scale).toFixed(2) + " " + (y / scale).toFixed(2) + pine
    }
    ---
    <svg viewBox="0 0 400 242" label={degrees.toFixed(1) + " degrees of star trails above a mountain valley"}>
      <defs>
        <linearGradient id="night" x2="0" y2="1">
          <stop offset="0" stopColor="#091337"/>
          <stop offset=".34" stopColor="#213f82"/>
          <stop offset=".54" stopColor="#546fbd"/>
          <stop offset=".73" stopColor="#ffad9b"/>
          <stop offset=".92" stopColor="#ffce99"/>
        </linearGradient>
        <radialGradient id="afterglow">
          <stop offset="0" stopColor="#ffe9b1"/>
          <stop offset="1" stopColor="#ffc578" stopOpacity={0}/>
        </radialGradient>
      </defs>
      <rect width={400} height={242} fill="url(#night)"/>
      <ellipse cx={268} cy={204} rx={190} ry={66} fill="url(#afterglow)"/>
      <g transform="scale(.01)">
        {Object.values(sky).map((line, i) => (
          <path key={i} d={line.d} stroke={line.color} strokeWidth={line.width}
            opacity={line.opacity} fill="none" strokeLinecap="round"/>
        ))}
      </g>
      <circle cx={174} cy={90} r={1.5} fill="white"/>
      <path fill="#575d93" d="M0 153 L90 167 126 149 153 169 171 164 196 176 218 166 229 173 236 170 248 177 289 149 319 166 400 137 V242 H0Z"/>
      <path fill="#283b72" d="M0 125 L19 132 33 127 41 134 51 132 80 151 103 137 125 161 154 173 181 183 206 179 228 190 254 177 267 179 302 147 317 150 350 126 383 141 400 124 V242 H0Z"/>
      <path fill="#c3cbee" d="M49 150 L80 151 103 137 125 161 103 146 111 157 94 148 85 154ZM293 165 L302 147 317 150 350 126 383 141 356 135 364 144 347 136 319 161 320 152Z" opacity=".68"/>
      <path fill="#132454" d="M0 146 Q62 162 105 181 L132 184 165 199 205 197 234 202 290 179 320 176 347 162 365 163 400 139 V242 H0Z"/>
      <path fill="#0a1432" d="M0 174 Q93 186 158 220 Q244 226 313 194 L400 161 V242 H0Z"/>
      {Object.values(forest).map((row, i) => (
        <path key={i} d={row.d} fill="#0a1432" transform={"scale(" + row.scale + ")"}/>
      ))}
      <path fill="#070f26" d="M0 181 Q101 221 195 218 T400 195 V242 H0Z"/>
    </svg>
  </grid>
</card>`,
  },
  {
    id: "running-times",
    label: "5K times",
    prompt: "Compare these eight 5K times in order, 28:56, 28:25, 28:36, 27:34, 27:01, 27:20, 26:38 and 26:05. Let me pick any run to see my pace and the change since week one.",
    format: "genui",
    program: `const [run, setRun] = useState(7)
const times = [1736, 1705, 1716, 1654, 1621, 1640, 1598, 1565]
const week = i => "Week " + (i + 1)
const format = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0")
const difference = times[0] - times[run]
const comparison = difference === 0 ? "Same as week 1" : format(Math.abs(difference)) + (difference > 0 ? " faster" : " slower") + " than week 1"

<card>
  <row justify="between" align="start">
    <metric label={week(run) + " · 5K"} value={format(times[run])} detail={format(Math.round(times[run] / 5)) + " per km"}/>
    {run > 0 && <badge tone={difference > 0 ? "success" : "muted"}>{comparison}</badge>}
  </row>
  <plot label="Finish time" values={times} displays={times.map(format)}
    labels={times.map((_, i) => week(i))} value={run} onChange={setRun}/>
  <caption>Select a point or use the arrow keys to compare runs. Lower times are faster.</caption>
</card>`,
  },
  {
    id: "bagels",
    label: "Bagel recipe",
    prompt: "My dough makes three bagels with 225 g flour, 135 g water, 6 g salt and 2 g yeast. Scale it to any batch and switch between grams and ounces.",
    format: "genui",
    program: `const [count, setCount] = useState(7)
const [unit, setUnit] = useState("Grams")
<card>
  <row justify="between">
    <heading>Bagel dough</heading>
    <segments label="Units" options={["Grams", "Ounces"]} value={unit} onChange={setUnit}/>
  </row>
  <stepper label="Bagels" min={1} max={24} value={count} onChange={setCount}/>
  <divider/>
  ---
  const dough = [["Bread flour",225], ["Water",135], ["Fine salt",6], ["Instant yeast",2]]
  const weight = grams => unit === "Grams" ? +grams.toFixed(1) + " g" : (grams / 28.3495).toFixed(2) + " oz"
  const total = dough.reduce((sum, item) => sum + item[1], 0)
  ---
  {dough.map(([name, grams]) => (
    <row key={name} justify="between">
      <text tone="muted">{name}</text>
      <strong>{weight(grams * count / 3)}</strong>
    </row>
  ))}
  <divider/>
  <row justify="between">
    <text weight="medium">Total dough</text>
    <strong>{weight(total * count / 3)}</strong>
  </row>
  <caption>Divide into {count} {count === 1 ? "piece" : "pieces"} of about {weight(total / 3)} each. The water stays at 60% of the flour weight.</caption>
</card>`,
  },
  {
    id: "time-zones",
    label: "Time zones",
    prompt: "In July, when can I call London from San Francisco if we’re both awake from 7 am until 11 pm?",
    format: "genui",
    program: `const [slot, setSlot] = useState(19)
const clock = n => String(Math.floor(n / 2) % 24).padStart(2, "0") + (n % 2 ? ":30" : ":00")
const awake = n => n % 48 >= 14 && n % 48 < 46
const both = awake(slot) && awake(slot + 16)
const cities = [["San Francisco", 0], ["London", 16]]

<card>
  <row justify="between">
    <heading>Call window in July</heading>
    <badge tone={both ? "success" : "muted"}>{both ? "Both awake" : "Outside the window"}</badge>
  </row>
  <grid columns={2} minWidth={108}>
    {cities.map(([city, offset]) => (
      <metric key={city} label={city} value={clock(slot + offset)}
        detail={(slot + offset >= 48 ? "Tomorrow · " : "") + (awake(slot + offset) ? "Awake" : "Asleep")}/>
    ))}
  </grid>
  <svg viewBox="0 0 352 82" label="Shared waking hours from 7 am to 3 pm San Francisco time">
    {cities.map(([city, offset], row) => (
      <g key={city}>
        <text x={1} y={21 + row * 28} fill="muted" fontSize={14}>{row ? "BST" : "PDT"}</text>
        {Array.from({length: 48}, (_, i) => (
          <rect key={i} x={36 + i * 6.55} y={6 + row * 28} width={5.8} height={18} rx={2}
            fill={awake(i + offset) ? (awake(i) && awake(i + 16) ? "accent" : "muted") : "border"}
            opacity={awake(i) && awake(i + 16) ? 1 : .48}/>
        ))}
      </g>
    ))}
    <line x1={39 + slot * 6.55} x2={39 + slot * 6.55} y1={1} y2={57} stroke="ink" strokeWidth={2}/>
    {[0,6,12,18].map(h => <text key={h} x={36 + h * 13.1} y={77} fontSize={14} fill="muted">{clock(h * 2)}</text>)}
  </svg>
  <slider label="San Francisco time" min={0} max={47} value={slot} display={clock(slot)} onChange={setSlot}/>
  <text size="sm" tone="muted">You share eight hours. Call between 07:00 and 15:00 in San Francisco, or 15:00 and 23:00 in London.</text>
</card>`,
  },
  {
    id: "revision",
    label: "Draft edits",
    prompt: "Tighten this project update, keep the deadline, and show exactly what changed. “I just wanted to let you know that we are planning to send the proposal by Friday. Please feel free to share any feedback by Thursday.”",
    format: "genui",
    program: `const [mode, setMode] = useState("Changes")
const edits = [
  ["I just wanted to let you know that we are planning to send", "We’ll send"],
  " the proposal by Friday. ",
  ["Please feel free to share any feedback", "Please send feedback"],
  " by Thursday."
]
const words = i => edits.map(part => typeof part === "string" ? part : part[i]).join("").split(/\\s+/).length
<card>
  <row justify="between">
    <segments label="Preview" options={["Changes", "Original", "Revised"]} value={mode} onChange={setMode}/>
    <caption>{words(0) - words(1)} words cut</caption>
  </row>
  <text size="lg">{edits.map((part, i) => typeof part === "string" ? part :
    mode === "Original" ? part[0] : mode === "Revised" ? part[1] :
    <text key={i}><del>{part[0]}</del> <ins>{part[1]}</ins></text>)}</text>
  <divider/>
  <caption>Friday is still the delivery date. Thursday is still the feedback deadline.</caption>
</card>`,
  },
  {
    id: "rhythm",
    label: "Three against two",
    prompt: "Show me how to tap a three-against-two rhythm with my hands. Let me step through it one beat at a time.",
    format: "genui",
    program: `const [beat, setBeat] = useState(0)
const cues = ["Both hands", "Rest", "Right hand", "Left hand", "Right hand", "Rest"]
const seats = Array.from({length: 6}, (_, i) => i)
<card>
  <row justify="between">
    <heading>Three against two</heading>
    <badge tone="accent">{beat + 1} of 6 · {cues[beat]}</badge>
  </row>
  <svg viewBox="0 0 344 128" label={"Step " + (beat + 1) + ". " + cues[beat]}>
    <rect x={66 + 46 * beat} y={3} width={40} height={122} rx={16} fill="surface" stroke="border"/>
    {seats.map(i => (
      <text key={i} x={86 + i * 46} y={25} fontSize={14} fill="muted" textAnchor="middle">{i + 1}</text>
    ))}
    {[2,3].map((period, row) => (
      <g key={period}>
        <text x={8} y={57 + row * 44} fontSize={15} fill="ink">{row ? "Left" : "Right"}</text>
        {seats.map(i => (
          <circle key={i} cx={86 + i * 46} cy={52 + row * 44}
            r={i % period ? 3.5 : i === beat ? 15 : 11}
            fill={i % period ? "border" : row ? "#e97939" : "accent"}/>
        ))}
      </g>
    ))}
  </svg>
  <row justify="between">
    <playback label="rhythm" min={0} max={5} value={beat} interval={500} loop onChange={setBeat}/>
    <button onClick={() => setBeat(0)} variant="ghost">Start over</button>
    <button onClick={() => setBeat(b => (b + 1) % 6)} variant="primary">Next step</button>
  </row>
  <caption>Count six even pulses. Tap your right hand every second pulse and your left every third. Both hands meet again on one.</caption>
</card>`,
  },
  {
    id: "launch-list",
    label: "Launch checklist",
    prompt: "Make a short checklist for my website launch. Let me add a task and track what’s left.",
    format: "genui",
    program: `const [tasks, setTasks] = useState(["Test the signup form", "Check the mobile layout", "Confirm the rollback plan", "Publish the release notes"])
const [done, setDone] = useState([0])
const [draft, setDraft] = useState("")
const toggle = i => setDone(list => list.includes(i) ? list.filter(n => n !== i) : [...list, i])
const add = () => {
  if (!draft.trim() || tasks.length >= 20) return
  setTasks(items => [...items, draft.trim()])
  setDraft("")
}

<card>
  <progress label="Launch checklist" value={done.length} max={tasks.length}
    display={tasks.length === done.length ? "All done" : (tasks.length - done.length) + " left"}/>
  <box gap={2}>
    {tasks.map((task, i) => (
      <checkbox key={i} label={task} checked={done.includes(i)} onChange={() => toggle(i)}/>
    ))}
  </box>
  {tasks.length < 20 && <box>
    <input label="New task" value={draft} onChange={setDraft} placeholder="What else needs doing?"/>
    <button onClick={add} disabled={!draft.trim()} variant="primary">Add task</button>
  </box>}
</card>`,
  },
  {
    id: "color-study",
    label: "Color study",
    prompt: "Help me compare the colors of glass and clay. Show the reference images and a palette I can use for each.",
    format: "genui",
    program: `const [material, choose] = useState("Glass")
const glass = material === "Glass"
const colors = glass
  ? ["#768daa", "#ad8b7e", "#749790", "#c9cdce"]
  : ["#c3bba9", "#5d7369", "#ae683b", "#c7ab75"]

<card>
  <grid columns={2} minWidth={230} gap={20} align="center">
    {glass
      ? <image query="colored glass" alt="Translucent panes of blue, orange and green glass"/>
      : <image query="ceramics" alt="Clay vessels in cream, green and terracotta"/>}
    <box gap={14}>
      <heading>Color and material</heading>
      <segments label="Material" value={material} onChange={choose} options={["Glass","Clay"]}/>
      <text tone="muted">{glass
        ? "Cool blues and greens pick up the gray background. The warm pane softens where it overlaps the blue."
        : "Warm earth tones dominate. The green vase stands out against the terracotta and sand."}</text>
      <svg label={"Sample colors " + colors.join(", ")} viewBox="0 0 308 74">
        {colors.map((color, i) => (
          <g key={color}>
            <rect x={i * 78} y={0} width={73} height={46} rx={9} fill={color}/>
            <text x={i * 78 + 36} y={67} fill="ink" textAnchor="middle" fontSize={14}>{color}</text>
          </g>
        ))}
      </svg>
    </box>
  </grid>
</card>`,
  },
  {
    id: "weather",
    label: "Weekend weather",
    prompt: "Compare these sample highs, lows and rain chances in °F and °C. Saturday in Seattle is 61/48, 30%, and Portland is 72/50, 10%. Sunday in Seattle is 57/44, 70%, and Portland is 68/46, 20%.",
    format: "genui",
    program: `const [day, setDay] = useState("Sunday")
const [unit, setUnit] = useState("°F")
<card>
  <row justify="between">
    <heading>Weekend weather</heading>
    <badge>Sample data</badge>
  </row>
  <row justify="between">
    <segments label="Day" options={["Saturday", "Sunday"]} value={day} onChange={setDay}/>
    <segments label="Temperature" options={["°F", "°C"]} value={unit} onChange={setUnit}/>
  </row>
  ---
  const weekend = [
    ["Seattle", [61, 48, 30, "Partly cloudy"], [57, 44, 70, "Showers"]],
    ["Portland", [72, 50, 10, "Sunny"], [68, 46, 20, "Partly cloudy"]]
  ]
  const i = day === "Saturday" ? 1 : 2
  const temp = n => (unit === "°F" ? n : Math.round((n - 32) / 1.8)) + "°"
  const difference = weekend[1][i][0] - weekend[0][i][0]
  ---
  <grid columns={2} minWidth={112} gap={14}>
    {weekend.map((city, index) => {
      const [high, low, rain, sky] = city[i]
      const wet = sky === "Showers"
      const id = "sky" + index
      return <box key={city[0]} gap={10}>
        <svg viewBox="0 0 280 132" label={city[0] + " · " + sky}>
          <defs>
            <linearGradient id={id} x2="0" y2="1">
              <stop offset="0" stopColor={wet ? "#546d8f" : "#4899e3"}/>
              <stop offset="1" stopColor={wet ? "#c7d9e4" : "#ffebc9"}/>
            </linearGradient>
          </defs>
          <rect width={280} height={132} fill={"url(#" + id + ")"}/>
          {!wet && <g>
            <circle cx={196} cy={42} r={36} fill="#fff3cd" opacity=".18"/>
            <circle cx={196} cy={42} r={25} fill="#ffeb9e"/>
            <circle cx={196} cy={42} r={21} fill="#fffbd6"/>
          </g>}
          {sky !== "Sunny" && <path d="M130 61 C115 60 114 40 131 39 C136 15 164 19 170 34 C179 30 190 35 191 44 C210 43 211 61 198 61Z" fill="#f5f9ff" opacity=".94"/>}
          {wet && Array.from({length: 6}, (_, n) => <line key={n} x1={136 + 11 * n} y1={67} x2={132 + 11 * n} y2={77} stroke="#e9f3ff" strokeWidth={2.5} strokeLinecap="round"/>)}
          <path d="M0 103 L41 82 63 94 114 63 165 94 208 84 280 105 V132 H0Z" fill="#57759a" opacity=".55"/>
          <path d="M91 77 L114 63 137 77 120 72 117 76 112 70Z" fill="#f2fbff" opacity=".8"/>
          <path d="M0 84 Q42 91 101 110 T280 84 V132 H0Z" fill={wet ? "#415a79" : "#336974"}/>
          {index === 0 ? <path d="M0 120 V109 H28 V99 H41 V114 H54 L59 62 48 58 46 55 57 51 61 40 63 51 75 55 73 58 63 62 68 114 H87 V104 H102 V110 H111 V92 H121 V105 H136 V120Z" fill="#273e5a"/>
            : <path d="M0 104 Q48 109 83 100 L83 78 H87 V100 Q138 111 194 100 V78 H198 V100 Q241 108 280 101 M0 108 H280 M85 76 V132 M196 76 V132" fill="none" stroke="#193e57" strokeWidth={4}/>}
          <path d="M0 118 H280 V132 H0Z" fill="#203a53"/>
          <path d="M0 123 H92 M120 128 H219 M156 122 H280" stroke="#ffffff" opacity=".26"/>
        </svg>
        <metric label={city[0]} value={temp(high)} unit={"Low " + temp(low)} detail={sky + " · " + rain + "% rain"}/>
      </box>
    })}
  </grid>
  <text size="sm">Portland’s high is {unit === "°F" ? difference : Math.round(difference / 1.8)}{unit} warmer on {day}. It also has a lower chance of rain.</text>
</card>`,
  },
  {
    id: "watch",
    label: "Watch dimensions",
    prompt: "How do I measure a watch? Show the diameter, lug-to-lug distance, strap width and thickness on a sample 40 mm watch.",
    format: "genui",
    program: `const [measure, choose] = useState("Diameter")
const dimensions = {
  Diameter: [40, "Measure across the case through its center. Leave out the crown on the right."],
  "Lug to lug": [48, "Measure from the top tip of a lug to the bottom tip on the same side. This is the span across your wrist."],
  "Lug width": [20, "Measure the gap between the inner faces of the two lugs. Match the strap to this width."],
  Thickness: [11, "Turn the watch sideways. Measure from the back of the case to the highest point of the crystal."]
}
const [mm, note] = dimensions[measure]
<card>
  <grid columns={2} minWidth={232} gap={20} align="center">
    <box gap={16}>
      <heading>Measuring a watch</heading>
      <select label="Measurement" options={Object.keys(dimensions)} value={measure} onChange={choose}/>
      <metric label={measure} value={mm} unit="mm"/>
      <text tone="muted">{note}</text>
      <caption>Illustrated with a sample 40 mm case.</caption>
    </box>
    ---
    const side = measure === "Thickness"
    const width = measure === "Lug width"
    const across = width || measure === "Diameter"
    const left = 160 - mm * 2
    const top = 150 - mm * 2
    const end = across ? (width ? 54 : 150) : (side ? 120 : 98)
    const red = "#d76527"
    ---
    <svg viewBox="0 0 320 300" label={measure + " measures " + mm + " millimeters"}>
      <defs>
        <linearGradient id="steel" x1="0" x2="1" y1=".2" y2=".6">
          {["#848b96","#fafafa","#9ba7b6","#d5dbe1","#ffffff","#9099a5"].map((color, i) => <stop key={i} offset={i/5} stopColor={color}/>)}
        </linearGradient>
        <radialGradient id="dial" cx=".35" cy=".34" r=".8">
          <stop stopColor="#344e69"/><stop offset="1" stopColor="#07182d"/>
        </radialGradient>
      </defs>
      <rect width={320} height={300} fill="surface"/>
      {side ? <g>
        <path d="M59 159 L84 141 H236 L261 159 255 169 223 159 H97 L65 169Z" fill="url(#steel)" stroke="#818b94"/>
        <rect x={104} y={154} width={112} height={18} rx={8} fill="#818e9f"/>
        <rect x={87} y={128} width={146} height={20} rx={10} fill="#cbdce6" stroke="#9aacbf"/>
        <rect x={80} y={136} width={160} height={27} rx={7} fill="url(#steel)" stroke="#818b94"/>
        <path d="M81 143H239 M84 159H236" stroke="#717d8c" opacity=".7"/>
        <circle cx={160} cy={150} r={12} fill="url(#steel)" stroke="#666f80"/>
        <circle cx={160} cy={150} r={8} fill="none" stroke="#969da8"/>
      </g> : <g>
        <rect x={120} y={50} width={80} height={200} rx={7} fill="#94583a"/>
        <path d="M126 54V246 M194 54V246" stroke="#f4d8b5" strokeWidth={1.5} strokeDasharray="4 3"/>
        {[0,180].map(turn => <g key={turn} transform={"rotate(" + turn + " 160 150)"}>
          <path d="M98 110 L104 54 H120 V104 M222 110 L216 54 H200 V104" fill="url(#steel)" stroke="#878f9c"/>
        </g>)}
        <rect x={235} y={140} width={18} height={20} rx={3} fill="url(#steel)" stroke="#788591"/>
        <circle cx={160} cy={150} r={80} fill="url(#steel)" stroke="#848d95"/>
        <circle cx={160} cy={150} r={72} fill="url(#dial)" stroke="#7b8797" strokeWidth={2}/>
        {Array.from({length: 60}, (_, i) => <line key={i} transform={"rotate(" + i * 6 + " 160 150)"}
          x1={160} x2={160} y1={84} y2={i % 5 ? 87 : 95} stroke="#e9ebdd" strokeWidth={i % 5 ? 1 : 3}/>)}
        <path d="M129 128 L160 150 203 124" stroke="#fffff4" strokeLinecap="round" strokeWidth={4} fill="none"/>
        <path d="M155 138 L184 207" stroke="#fc8f54" strokeWidth={1.6}/>
        <circle cx={160} cy={150} r={4} fill="#fc8f54"/>
      </g>}
      {across ? <g>
        {[left, 320 - left].map(x => <line key={x} x1={x} y1={26} x2={x} y2={end} stroke={red} strokeDasharray="3 2"/>)}
        <line x1={left} x2={320-left} y1={33} y2={33} stroke={red} strokeWidth={2}/>
        <circle cx={left} cy={33} r={3.5} fill={red}/>
        <circle cx={320-left} cy={33} r={3.5} fill={red}/>
        <text x={160} y={22} fontSize={16} fontWeight={600} fill="ink" textAnchor="middle">{mm} mm</text>
      </g> : <g>
        {[top,300-top].map(y => <line key={y} x1={35} y1={y} x2={end+8} y2={y} stroke={red} strokeDasharray="3 2"/>)}
        <line x1={42} x2={42} y1={top} y2={300-top} strokeWidth={2} stroke={red}/>
        <circle cx={42} cy={top} r={3.5} fill={red}/>
        <circle cx={42} cy={300-top} r={3.5} fill={red}/>
        <text transform="translate(28 150) rotate(-90)" fontSize={16} fontWeight={600} fill="ink" textAnchor="middle">{mm} mm</text>
      </g>}
    </svg>
  </grid>
</card>`,
  },
  {
    id: "daylight",
    label: "Daylight",
    prompt: "Why are summer days longer? Show me how the Sun’s path changes with latitude and the seasons.",
    format: "genui",
    program: `const [lat, setLat] = useState(52)
const [season, setSeason] = useState("June")
const [time, setTime] = useState(18.5)
const rad = Math.PI / 180
const tilt = (season === "June" ? 23.4 : season === "December" ? -23.4 : 0) * rad
const a = Math.sin(lat * rad) * Math.sin(tilt)
const b = Math.cos(lat * rad) * Math.cos(tilt)
const clamp = v => Math.max(0, Math.min(1, v))
const altitude = t => Math.asin(Math.max(-1, Math.min(1, a + b * Math.cos((t - 12) * 15 * rad)))) / rad
const edge = (Math.sin(-0.833 * rad) - a) / b
const span = Math.acos(Math.max(-1, Math.min(1, edge))) / (15 * rad)
const clock = t => [Math.floor(Math.round(t * 60) / 60), Math.round(t * 60) % 60].map(x => String(x).padStart(2,"0")).join(":")
const minutes = Math.round(120 * span)
const rise = Math.round((1440 - minutes) / 2)
const noise = i => Math.abs(Math.sin(i * 42.17) * 9716.839) % 1
const duration = Math.floor(minutes / 60) + " h" + (minutes % 60 ? " " + (minutes % 60) + " min" : "")
const noon = altitude(12)
const height = altitude(time)
const x = t => 12 + 24 * t
const y = t => 150 - (altitude(t) + .833) * 1.41
const sunX = x(time)
const sunY = y(time)
const points = Array.from({length: 121}, (_,i) => x(i / 5) + "," + y(i / 5)).join(" ")
const mix = (night, dusk, day) => "#" + night.map((v,i) => {
  const color = v + (dusk[i] - v) * clamp((height + 11) / 16) + (day[i] - dusk[i]) * clamp((height - 5) / 33)
  return Math.round(color).toString(16).padStart(2, "0")
}).join("")
const top = mix([10,18,54],[114,109,178],[53,131,203])
const middle = mix([39,58,107],[243,135,122],[120,192,238])
const horizon = mix([87,94,143],[255,198,107],[212,236,255])
const light = clamp((height + 10) / 12)

<card padding={14} gap={12}>
  <svg viewBox="0 0 600 207" label={"Sun path in solar time, midnight to midnight. At " + clock(time) + " the Sun is " + height.toFixed(1) + " degrees above the horizon."}>
    <defs>
      <linearGradient id="sky" x2={0} y2={1}>
        <stop offset={0} stopColor={top}/>
        <stop offset={0.72} stopColor={middle}/>
        <stop offset={1} stopColor={horizon}/>
      </linearGradient>
      <linearGradient id="bay" x2={0} y2={1}>
        <stop offset={0} stopColor={horizon}/>
        <stop offset={1} stopColor={top}/>
      </linearGradient>
      <radialGradient id="glow">
        <stop offset={0} stopColor="#fff8b8"/>
        <stop offset={.24} stopColor="#ffda71" stopOpacity={.78}/>
        <stop offset={1} stopColor="#ffbc51" stopOpacity={0}/>
      </radialGradient>
    </defs>
    <rect width={600} height={150} fill="url(#sky)"/>
    {Array.from({length:65},(_,i) => <circle key={i} cx={noise(i) * 600} cy={noise(i + 89) * 134} r={.36 + noise(i + 36)} fill="white" opacity={(1 - light) * .8}/>)}
    <circle cx={sunX} cy={sunY} r={103} fill="url(#glow)" opacity={light}/>
    <polyline points={points} fill="none" stroke="white" opacity={.74} strokeWidth={1.65} strokeDasharray="4 6" strokeLinecap="round"/>
    <circle cx={sunX} cy={sunY} r={14} fill="#fffde1" opacity={clamp((height + 2) / 2)}/>
    <rect y={150} width={600} height={57} fill="url(#bay)"/>
    <rect y={150} width={600} height={57} fill="#172b52" opacity={.42}/>
    {Array.from({length:36}, (_,i) => {
      const w = 4 + 26 * Math.abs(Math.sin(i * 48.33))
      return <rect key={i} x={sunX + Math.sin(i * 75.21) * 9 - w / 2} y={151 + i * 1.62}
        width={w} height={.85} rx={.4} fill="#ffe8a1" opacity={light * (.96 - i / 45)}/>
    })}
    <path d="M0 96 Q41 87 98 120 T191 137 Q236 119 269 143 L365 151 H0Z" fill="#423965" opacity=".4"/>
    <path d="M0 81 L31 89 46 85 76 103 85 101 153 137 169 133 216 150 296 156 0 156Z" fill="#34345c" opacity=".86"/>
    <path d="M600 99 Q565 95 540 116 T505 135 Q485 151 422 155 L600 155Z" fill="#413862" opacity=".72"/>
    <path d="M0 112 Q32 121 65 138 T134 155 L193 162 0 164ZM600 111 Q566 130 551 143 T476 165 L600 167Z" fill="#1b254a"/>
    <path d="M0 153 L44 166 63 169 106 189 196 201 231 207 H0ZM600 150 L572 161 548 169 520 188 470 193 401 207 H600Z" fill="#0e1936"/>
  </svg>
  <box padding={4} gap={16}>
    <row justify="between">
      <segments label="Season" options={["June","Equinox","December"]} value={season} onChange={setSeason}/>
      <text weight="bold">{duration} of daylight</text>
    </row>
    <grid columns={2} minWidth={208} gap={22}>
      <slider label="Latitude" min={-70} max={70} value={lat} display={lat === 0 ? "Equator" : Math.abs(lat) + "° " + (lat > 0 ? "N" : "S")} onChange={setLat}/>
      <slider label="Solar time" min={0} max={24} step={.25} value={time} display={clock(time)} onChange={setTime}/>
    </grid>
    <row gap={6} justify="between">
      <caption>{span === 0 ? "The Sun stays below the horizon." : span === 12 ? "The Sun stays up all day." : "Sunrise " + clock(rise / 60) + " · Sunset " + clock((rise + minutes) / 60)}</caption>
      <caption>Noon altitude {noon.toFixed(1)}° · Now {height.toFixed(1)}°</caption>
    </row>
  </box>
</card>`,
  },
  {
    id: "sunset",
    label: "Sunset direction",
    prompt: "Near latitude 38° north on the California coast, where on the horizon does the Sun set? Let me change the date and see why it moves.",
    format: "genui",
    program: `const [day, setDay] = useState(172)
const ends = [0,31,59,90,120,151,181,212,243,273,304,334,365]
const month = ends.findIndex(n => day <= n) - 1
const date = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[month] + " " + (day - ends[month])
const rad = Math.PI / 180
const lat = 38 * rad
const h = -.833 * rad
const g = (day - 1) * 2 * Math.PI / 365
const dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g)
  - .006758 * Math.cos(2*g) + .000907 * Math.sin(2*g)
  - .002697 * Math.cos(3*g) + .00148 * Math.sin(3*g)
const bearing = 360 - Math.acos((Math.sin(dec) - Math.sin(lat) * Math.sin(h)) / (Math.cos(lat) * Math.cos(h))) / rad
const offset = Math.round(bearing) - 270
const direction = !offset ? "Due west" : Math.abs(offset) + "° " + (offset > 0 ? "north" : "south") + " of west"
const presets = {"Mar 20":79, "Jun 21":172, "Dec 21":355}

<card padding={14} gap={12}>
  <box padding={4} gap={12}>
    <row justify="between" align="baseline">
      <heading>Sunset at 38° N</heading>
      <text weight="medium">{Math.round(bearing)}° · {direction}</text>
    </row>
    <slider label="Date" min={1} max={365} value={day} display={date} onChange={setDay}/>
  </box>
---
const x = 320 + (bearing - 270) * 6
const noise = i => Math.abs(Math.sin(i * 731.37) * 7283.94) % 1
---
  <svg viewBox="0 0 640 238" label={date + " sunset, facing west. " + direction + ". The center mark is due west."}>
    <defs>
      <linearGradient id="sky" x2={0} y2={1}>
        <stop offset={0} stopColor="#414285"/>
        <stop offset={.38} stopColor="#ae74a6"/>
        <stop offset={.72} stopColor="#fb8b77"/>
        <stop offset={1} stopColor="#ffd583"/>
      </linearGradient>
      <linearGradient id="water" x2={0} y2={1}>
        <stop offset={0} stopColor="#ab7999"/>
        <stop offset={.34} stopColor="#8f668e"/>
        <stop offset={1} stopColor="#333967"/>
      </linearGradient>
      <radialGradient id="glow">
        <stop offset={0} stopColor="#ffffcf"/>
        <stop offset={.21} stopColor="#ffcd67" stopOpacity={.92}/>
        <stop offset={1} stopColor="#ff904a" stopOpacity={0}/>
      </radialGradient>
    </defs>
    <rect width={640} height={145} fill="url(#sky)"/>
    <circle cx={x} cy={141} r={170} fill="url(#glow)"/>
    <path d="M0 42 Q66 64 152 66 L98 67 207 74 Q88 73 0 60Z M395 89 Q522 68 640 51 V69 L491 84 528 76Z" fill="#ffcea8" opacity={.34}/>
    <circle cx={x} cy={136} r={24} fill="#fffedf"/>
    <rect y={145} width={640} height={93} fill="url(#water)"/>
    {Array.from({length:80}, (_,i) => <rect key={i} x={noise(i)*635} y={146 + noise(i+45)*88} width={6 + noise(i+60)*39} height={1} fill="#f4ada2" opacity={.3}/>)}
    {Array.from({length:47}, (_,i) => {
      const w = 4 + noise(i+9) * (45 + i * .48)
      return <rect key={i} x={x - w / 2 + (noise(i)-.5) * (5 + i)} y={146 + 2*i} width={w} height={1.2} fill="#ffde95" opacity={.96 - i*.012}/>
    })}
    <path d="M0 98 Q39 106 85 140 L117 150 H0Z M640 84 L609 97 581 123 568 139 537 148 640 150Z" fill="#62436c"/>
    <path d="M0 94 L30 105 43 117 71 124 90 146 112 155 166 160 0 162Z M640 128 L604 135 579 155 526 165 640 174Z" fill="#3d3460"/>
    <path d="M0 134 Q66 161 90 192 L131 200 157 218 205 232 246 238 H0Z M640 165 L563 186 531 211 483 218 446 238 H640Z" fill="#191c3e"/>
    <path d="M185 90 q7 -2 11 3 q5 -6 11 -5 M207 78 q5 -1 8 3 q3 -4 8 -4 M235 86 q4 0 6 3 q3 -4 7 -3" fill="none" stroke="#392b54" strokeWidth={1.8} strokeLinecap="round"/>
    {Array.from({length:19}, (_,i) => <line key={i} x1={50+30*i} x2={50+30*i} y1={13} y2={i%3 ? 18 : 24} stroke="white" opacity={.67}/>)}
    <path d={"M" + (x-6) + " 28 h12 l-6 8Z"} fill="#fff8dc"/>
    <line x1={x} y1={43} x2={x} y2={100} stroke="#fff8dc" strokeDasharray="2 5" strokeLinecap="round" strokeWidth={1.5}/>
  </svg>
  <row justify="between">
    <segments label="Jump to date" options={Object.keys(presets)} value={date} onChange={v => setDay(presets[v])}/>
    <caption>Facing west · Approximate bearing</caption>
  </row>
  <text size="sm" tone="muted">Earth’s tilt moves sunset north in June and south in December. Here the two extremes are about 61° apart.</text>
</card>`,
  },
  {
    id: "plans",
    label: "Plan comparison",
    prompt: "Compare two sample plans for 6 seats. Essential is $12 per seat monthly or $120 yearly. Studio is $18 monthly or $168 yearly. Let me change the seat count and billing cycle, and show annual savings.",
    format: "genui",
    program: `const [seats, setSeats] = useState(6)
const [cycle, setCycle] = useState("Monthly")
const annual = cycle === "Yearly"
const plans = [["Essential",12,120], ["Studio",18,168]]
const saving = ([, month, year]) => (12 * month - year) * seats
const price = n => "$" + String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",")

<card>
  <row justify="between">
    <heading>Team plans</heading>
    <segments label="Billing cycle" options={["Monthly","Yearly"]} value={cycle} onChange={setCycle}/>
  </row>
  <slider label="Seats" min={1} max={50} value={seats} onChange={setSeats}/>
  <table label={cycle + " plan totals"}>
    <thead>
      <tr><th>Plan</th><th>Each</th><th>Total</th></tr>
    </thead>
    <tbody>
      {plans.map(([name, month, year]) => {
        const rate = annual ? year : month
        return <tr key={name}>
          <th>{name}</th>
          <td>{price(rate)}</td>
          <td><strong>{price(rate * seats)}</strong></td>
        </tr>
      })}
    </tbody>
  </table>
  <text size="sm">Paying yearly saves {price(saving(plans[0]))} on Essential or {price(saving(plans[1]))} on Studio over twelve monthly payments.</text>
  <caption>Sample prices · {annual ? "Billed once per year" : "Billed each month"}</caption>
</card>`,
  },
] as const;

export type IntelligentExample = (typeof intelligentExamples)[number];
