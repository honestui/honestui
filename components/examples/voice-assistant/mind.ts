import {
  CONTACTS,
  DAY_END,
  DAY_START,
  OPENERS,
  sayAt,
  sayCount,
  sayDuration,
  sayTime,
  showTime,
  upper,
  type Day,
  type Event,
} from "./data";

/** What in the day a word is about, so it lights up as it is said. */
export type Light =
  | { kind: "event"; id: string }
  | { kind: "reminder"; id: string }
  | { kind: "gap"; start: number; end: number };

export type Say = { text: string; light?: Light };

export type Card =
  | { kind: "draft"; to: string; text: string; status: "draft" | "sent" | "dropped" }
  | { kind: "change"; id: string; from?: { start: number; end: number } };

/** Something Linnet asked and is waiting to hear about. */
export type Asking =
  | { kind: "move"; id: string; start: number }
  | { kind: "cancel"; id: string }
  | { kind: "send"; to: string; text: string }
  | { kind: "when"; text: string };

export type Reply = {
  say: Say[];
  day?: Day;
  /** What taking it back is called. Absent when nothing changed. */
  undo?: string;
  /** What was done, for the transcript. */
  did?: string;
  asking?: Asking;
  card?: Card;
  chips: string[];
  /** True when the last change was taken back. */
  undone?: boolean;
};

export type World = {
  day: Day;
  now: number;
  clock: number;
  asking?: Asking;
  last?: { day: Day; label: string };
  sent?: string;
};

/* -------------------------------------------------------------- Listening */

const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
  " ",
);
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60 };

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9':. ]/g, " ")
    .replace(/\.(?!\d)/g, " ")
    .replace(/\b(twenty|thirty|forty|fifty) (one|two|three|four|five|six|seven|eight|nine)\b/g, (_, ten, one) =>
      String(TENS[ten] + ONES.indexOf(one)),
    )
    .replace(/\b(twenty|thirty|forty|fifty|sixty)\b/g, (word) => String(TENS[word]))
    .replace(new RegExp(`\\b(${ONES.slice(1).join("|")})\\b`, "g"), (word) => String(ONES.indexOf(word)))
    .replace(/\s+/g, " ")
    .trim();
}

/** "4" without am or pm means the afternoon. "9" means the morning. */
function hourOf(hour: number, half?: string) {
  if (half?.startsWith("p")) return (hour % 12) + 12;
  if (half?.startsWith("a")) return hour % 12;
  return hour < 8 ? hour + 12 : hour;
}

function timeIn(text: string): number | null {
  if (/\b(noon|midday)\b/.test(text)) return 720;
  const past = text.match(/\b(half past|quarter past|quarter to) (\d{1,2})\b/);
  if (past) {
    const offset = { "half past": 30, "quarter past": 15, "quarter to": -15 }[past[1]] ?? 0;
    return hourOf(Number(past[2])) * 60 + offset;
  }
  const exact = text.match(/\b(\d{1,2})[:. ](\d{2})(?: ?(am|pm|a m|p m))?\b(?! (?:min|hour))/);
  if (exact && Number(exact[1]) <= 23) return hourOf(Number(exact[1]), exact[3]) * 60 + Number(exact[2]);
  const round = text.match(/\b(?:to|at|about|for|try|by|until|it) (\d{1,2})(?: ?(am|pm|a m|p m|o'clock))?\b(?! ?(?:min|hour))/);
  if (round && Number(round[1]) <= 23) return hourOf(Number(round[1]), round[2]) * 60;
  const bare = text.match(/^(\d{1,2}) ?(am|pm|o'clock)?$/);
  return bare && Number(bare[1]) <= 23 ? hourOf(Number(bare[1]), bare[2]) * 60 : null;
}

function durationIn(text: string): number | null {
  if (/\bhour and a half\b/.test(text)) return 90;
  if (/\bhalf (an )?hour\b/.test(text)) return 30;
  if (/\bquarter of an hour\b/.test(text)) return 15;
  const hours = text.match(/\b(\d+|an?) hours?\b/);
  const minutes = text.match(/\b(\d+|a) ?min(?:ute)?s?\b/);
  const count = (match: RegExpMatchArray | null) => (match ? Number(match[1]) || 1 : 0);
  const total = count(hours) * 60 + count(minutes);
  return total > 0 ? total : null;
}

const eventIn = (text: string, events: Event[]) =>
  events.find((event) => event.keys.some((key) => text.includes(key)));

/* --------------------------------------------------------------- Thinking */

const s = (text: string): Say => ({ text });
const about = (event: Event, text: string): Say => ({ text, light: { kind: "event", id: event.id } });
const sorted = (events: Event[]) => [...events].sort((a, b) => a.start - b.start);
const find = (day: Day, id: string) => day.events.find((event) => event.id === id);

/** Free time of half an hour or more between now and six. */
export function gaps(day: Day, now: number) {
  const found: { start: number; end: number }[] = [];
  let from = Math.max(540, Math.ceil(now / 15) * 15);
  for (const event of sorted(day.events)) {
    if (event.start >= 1080) break;
    if (event.start - from >= 30) found.push({ start: from, end: event.start });
    from = Math.max(from, event.end);
  }
  if (1080 - from >= 30) found.push({ start: from, end: 1080 });
  return found;
}

const overlap = (day: Day, event: Event) =>
  sorted(day.events).find((other) => other.id !== event.id && other.start < event.end && event.start < other.end);

/** The next thing that has a walk, when a move leaves too little time for it. */
function tight(day: Day, event: Event) {
  const next = sorted(day.events).find((other) => other.id !== event.id && other.start >= event.end);
  return next?.walk && next.start - event.end < next.walk ? next : undefined;
}

function moved(day: Day, id: string, start: number): Day {
  return {
    ...day,
    events: day.events.map((event) =>
      event.id === id ? { ...event, start, end: start + event.end - event.start } : event,
    ),
  };
}

function doMove(day: Day, event: Event, start: number): Reply {
  const next = moved(day, event.id, start);
  const after = find(next, event.id)!;
  const close = tight(next, after);
  const gap = close ? close.start - after.end : 0;
  return {
    say: [
      s("Done."),
      about(event, `${upper(event.spoken)} is now at ${sayAt(start)}.`),
      ...(close
        ? [
            s(gap === 0 ? "It ends just as" : `That leaves ${sayDuration(gap)} before`),
            about(close, gap === 0 ? `${close.spoken} starts,` : `${close.spoken},`),
            s(`and it’s a ${close.walk}-minute walk.`),
          ]
        : []),
    ],
    day: next,
    undo: `moving ${event.spoken}`,
    did: `${event.title} moved from ${showTime(event.start)} to ${showTime(start)}`,
    card: { kind: "change", id: event.id, from: { start: event.start, end: event.end } },
    chips: ["Undo that", "What’s next?", "When am I free?"],
  };
}

function tryMove(day: Day, event: Event, start: number, now: number): Reply {
  const length = event.end - event.start;
  if (start < DAY_START || start + length > DAY_END)
    return { say: [s("I can only plan between 8 in the morning and 8 at night.")], chips: OPENERS.slice(0, 3) };
  if (start < now) return { say: [s(`It’s already ${sayTime(now)}, so that’s too early.`)], chips: OPENERS.slice(0, 3) };
  if (start === event.start)
    return { say: [about(event, `${upper(event.spoken)} is already at ${sayAt(start)}.`)], chips: OPENERS.slice(0, 3) };
  const hit = overlap(day, { ...event, start, end: start + length });
  if (!hit) return doMove(day, event, start);
  const free = gaps({ ...day, events: day.events.filter((other) => other.id !== event.id) }, 540)
    .filter((gap) => gap.end - gap.start >= length)
    .map((gap) => {
      // A suggestion also leaves time for the walk to whatever comes next.
      const walk = day.events.find((other) => other.id !== event.id && other.start === gap.end)?.walk ?? 0;
      return { from: gap.start, to: gap.end - walk - length };
    })
    .filter(({ from, to }) => to >= from)
    .map(({ from, to }) => Math.max(from, Math.min(start, Math.floor(to / 15) * 15)))
    .sort((a, b) => Math.abs(a - start) - Math.abs(b - start))
    .find((time) => time !== event.start);
  return {
    say: [
      s("That runs into"),
      about(hit, `${hit.spoken} at ${sayAt(hit.start)}.`),
      s("Should I move it anyway?"),
    ],
    asking: { kind: "move", id: event.id, start },
    chips: ["Yes, move it", "No, leave it", ...(free ? [`What about ${sayAt(free)}?`] : [])],
  };
}

function ask(to: string, text: string): Reply {
  return {
    say: [s(`Here’s what I’ll send ${to}.`), s("Shall I send it?")],
    asking: { kind: "send", to, text },
    card: { kind: "draft", to, text, status: "draft" },
    chips: ["Yes, send it", "No, don’t", ...(/\b(?:ten|10) min/i.test(text) ? ["Make it fifteen"] : [])],
  };
}

function remind(day: Day, text: string, at: number): Reply {
  const id = `r${day.reminders.length + 1}-${at}`;
  return {
    say: [
      s("Okay."),
      { text: `I’ll remind you at ${sayAt(at)} to ${text.charAt(0).toLowerCase() + text.slice(1)}.`, light: { kind: "reminder", id } },
    ],
    day: { ...day, reminders: [...day.reminders, { id, text: upper(text), at, done: false }] },
    undo: "that reminder",
    did: `Reminder added for ${showTime(at)}`,
    chips: ["Undo that", "What’s next?", "When am I free?"],
  };
}

const sentence = (text: string) => {
  const trimmed = upper(text.trim()).replace(/'/g, "’");
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
};

/** Reads one thing the person said and decides what to say and change. */
export function respond(spoken: string, world: World): Reply {
  const raw = spoken
    .trim()
    .replace(/^(?:(?:hey|hi|ok|okay)?,?\s*linnet,?\s+)/i, "")
    .replace(/^(?:please|can you|could you|would you|will you)\s+(?:please\s+)?/i, "");
  const text = normalize(raw);
  const { day, now, asking, last } = world;
  const yes = /^(yes|yeah|yep|sure|ok|okay|please|do it|go ahead|send it|move it|cancel it)\b/.test(text);
  const no = /^(no|nope|don't|do not|leave it|never mind|nevermind|stop|keep it)\b/.test(text);

  if (asking?.kind === "send") {
    if (yes)
      return {
        say: [s(`Sent to ${asking.to}.`)],
        card: { kind: "draft", to: asking.to, text: asking.text, status: "sent" },
        did: `Sent “${asking.text}”`,
        chips: ["What’s next?", "When am I free?"],
      };
    if (no)
      return {
        say: [s("Okay, I won’t send it.")],
        card: { kind: "draft", to: asking.to, text: asking.text, status: "dropped" },
        chips: OPENERS.slice(0, 3),
      };
    const said = raw.match(/^(?:say|change it to say|make it say)\s+(.+)$/i);
    if (said) return ask(asking.to, sentence(said[1]));
    const number = raw.match(/(?:make it|change it to|change that to)\s+([a-z]+|\d+)/i);
    const spot = new RegExp(`\\b(\\d+|${[...ONES.slice(1), ...Object.keys(TENS)].join("|")})\\b`, "i");
    if (number && spot.test(asking.text)) return ask(asking.to, asking.text.replace(spot, number[1].toLowerCase()));
  }

  if (asking?.kind === "move") {
    const event = find(day, asking.id);
    const time = timeIn(text);
    if (event && time !== null && !eventIn(text, day.events)) return tryMove(day, event, time, now);
    if (event && yes) return doMove(day, event, asking.start);
    if (event && no)
      return {
        say: [about(event, `Okay. ${upper(event.spoken)} stays at ${sayAt(event.start)}.`)],
        chips: OPENERS.slice(0, 3),
      };
  }

  if (asking?.kind === "cancel") {
    const event = find(day, asking.id);
    if (event && yes)
      return {
        say: [s(`Done. ${upper(event.spoken)} is off your day.`)],
        day: { ...day, events: day.events.filter((other) => other.id !== event.id) },
        undo: `cancelling ${event.spoken}`,
        did: `${event.title} cancelled`,
        chips: ["Undo that", "When am I free?"],
      };
    if (event && no) return { say: [about(event, `Okay, ${event.spoken} stays.`)], chips: OPENERS.slice(0, 3) };
  }

  if (asking?.kind === "when") {
    const time = timeIn(text);
    if (time !== null) return remind(day, asking.text, time);
    if (no) return { say: [s("Okay, no reminder.")], chips: OPENERS.slice(0, 3) };
  }

  const message = raw.match(/^(?:text|message|tell)\s+(\w+)\s+(?:that\s+|to say\s+)?(.+)$/i);
  if (message) {
    const to = CONTACTS.find((name) => name.toLowerCase() === message[1].toLowerCase());
    if (!to)
      return {
        say: [s(`I don’t have ${upper(message[1])} in your contacts.`)],
        chips: ["Text Marcus I’m running ten minutes late", "What’s next?"],
      };
    return ask(to, sentence(message[2]));
  }

  if (/\bundo\b|\btake (that|it) back\b/.test(text)) {
    if (!last)
      return {
        say: [s(world.sent ? `That message has already gone to ${world.sent}, so I can’t take it back.` : "There’s nothing to undo.")],
        chips: OPENERS.slice(0, 3),
      };
    return {
      say: [s(`Okay, I’ve undone ${last.label}.`)],
      // Timers that ran on and reminders ticked since are left as they are.
      day: {
        events: last.day.events,
        reminders: last.day.reminders.map((other) => day.reminders.find(({ id }) => id === other.id) ?? other),
        timers: last.label === "that timer" ? day.timers.filter(({ id }) => last.day.timers.some((other) => other.id === id)) : day.timers,
      },
      undone: true,
      chips: OPENERS.slice(0, 3),
    };
  }

  if (/\b(tomorrow|next week|monday|tuesday|wednesday|friday|saturday|sunday)\b/.test(text))
    return { say: [s("I can only see today, so I can’t plan another day yet.")], chips: OPENERS.slice(0, 3) };

  if (/\btimer\b/.test(text)) {
    if (/\b(stop|cancel|clear)\b/.test(text))
      return day.timers.length > 0
        ? {
            say: [s("I’ve stopped the timer.")],
            day: { ...day, timers: [] },
            did: "Timer stopped",
            chips: OPENERS.slice(0, 3),
          }
        : { say: [s("No timer is running.")], chips: ["Set a timer for four minutes", "What’s next?"] };
    const minutes = durationIn(text);
    if (!minutes) return { say: [s("For how long?")], chips: ["Set a timer for four minutes", "Set a timer for half an hour"] };
    return {
      say: [s(`${upper(sayDuration(minutes))}, starting now.`)],
      day: {
        ...day,
        timers: [...day.timers, { id: `t${world.clock}`, minutes, endsAt: world.clock + minutes * 60_000 }],
      },
      undo: "that timer",
      did: "Timer started",
      chips: ["Stop the timer", "What’s next?", "When am I free?"],
    };
  }

  const reminder = raw.match(/remind me to\s+(.+?)(?:\s+(?:at|by)\s+(.+))?[.?!]?$/i);
  if (reminder) {
    const time = reminder[2] ? timeIn(`at ${normalize(reminder[2])}`) : null;
    if (time === null)
      return {
        say: [s("When should I remind you?")],
        asking: { kind: "when", text: reminder[1] },
        chips: ["At noon", "At half past five", "Never mind"],
      };
    return remind(day, reminder[1], time);
  }

  const event = eventIn(text, day.events);
  const duration = durationIn(text);
  if (event) {
    if (/\b(cancel|delete|remove|drop)\b/.test(text))
      return {
        say: [s("Cancel"), about(event, `${event.spoken} at ${sayAt(event.start)}?`)],
        asking: { kind: "cancel", id: event.id },
        chips: ["Yes, cancel it", "No, keep it"],
      };
    if (/\b(push|move|shift|bring|change|reschedule|start|delay|make)\b/.test(text)) {
      if (duration && /\b(back|later|delay|push)\b/.test(text)) return tryMove(day, event, event.start + duration, now);
      if (duration && /\b(forward|earlier|up)\b/.test(text)) return tryMove(day, event, event.start - duration, now);
      const time = timeIn(text);
      if (time !== null) return tryMove(day, event, time, now);
      return {
        say: [about(event, `${upper(event.spoken)} is at ${sayAt(event.start)}.`), s("When should it be?")],
        asking: { kind: "move", id: event.id, start: event.start },
        chips: gaps({ ...day, events: day.events.filter((other) => other.id !== event.id) }, now)
          .filter((gap) => gap.end - gap.start >= event.end - event.start && gap.start !== event.start)
          .slice(0, 3)
          .map((gap) => `At ${sayAt(gap.start)}`),
      };
    }
    return {
      say: [
        about(event, `${upper(event.spoken)} is from ${sayTime(event.start)} to ${sayTime(event.end)}.`),
        ...(/\buntil\b|\btill\b/.test(text) && event.start > now ? [s(`That’s ${sayDuration(event.start - now)} from now.`)] : []),
        ...(event.walk ? [s(`Leave by ${sayTime(event.start - event.walk)} to walk there.`)] : []),
      ],
      chips: [
        `Push ${event.spoken} back half an hour`,
        `Cancel ${event.spoken}`,
        "What’s next?",
      ],
    };
  }

  if (/\b(next|coming up)\b/.test(text)) {
    const next = sorted(day.events).find((other) => other.start >= now);
    return next
      ? {
          say: [
            about(next, `${upper(next.spoken)} at ${sayAt(next.start)}.`),
            s(next.start - now > 0 ? `That’s ${sayDuration(next.start - now)} from now.` : "That’s now."),
            ...(next.walk ? [s(`Leave by ${sayTime(next.start - next.walk)} to walk there.`)] : []),
          ],
          chips: ["What does my day look like?", `Push ${next.spoken} back half an hour`, "When am I free?"],
        }
      : { say: [s("Nothing else today.")], chips: OPENERS.slice(0, 3) };
  }

  if (/\b(free|gap|gaps|open|space)\b/.test(text)) {
    const free = gaps(day, now);
    if (free.length === 0) return { say: [s("Not before 6 today.")], chips: OPENERS.slice(0, 3) };
    const longest = free.reduce((best, gap) => (gap.end - gap.start > best.end - best.start ? gap : best));
    return {
      say: [
        s("You’re free"),
        ...free.flatMap((gap, index): Say[] => [
          {
            text: `${index === free.length - 1 && index > 0 ? "and " : ""}from ${sayTime(gap.start)} to ${sayTime(gap.end)}${index === free.length - 1 ? "." : ","}`,
            light: { kind: "gap", ...gap },
          },
        ]),
        ...(free.length > 1
          ? [{ text: `The longest is ${sayDuration(longest.end - longest.start)}, at ${sayAt(longest.start)}.`, light: { kind: "gap" as const, ...longest } }]
          : []),
      ],
      chips: ["Remind me to call the plumber", "Move lunch to half past one", "What’s next?"],
    };
  }

  if (/\b(day|today|schedule|calendar|plans?|morning|afternoon|agenda)\b/.test(text)) {
    const rest = sorted(day.events).filter((other) => other.end > now);
    if (rest.length === 0) return { say: [s("Nothing else today.")], chips: OPENERS.slice(0, 3) };
    return {
      say: [
        s(rest.length === 1 ? "One thing left today:" : `You have ${sayCount(rest.length).toLowerCase()} things today:`),
        ...rest.map((other, index) =>
          about(
            other,
            `${index > 0 && index === rest.length - 1 ? "and " : ""}${other.spoken} at ${sayTime(other.start)}${index === rest.length - 1 ? "." : ","}`,
          ),
        ),
      ],
      chips: ["When am I free?", "Move lunch to half past one", "Push the design review back half an hour"],
    };
  }

  if (/\b(thanks|thank you|cheers)\b/.test(text)) return { say: [s("You’re welcome.")], chips: OPENERS.slice(0, 3) };
  if (/^(hi|hello|hey|good morning|morning)\b/.test(text))
    return { say: [s("Good morning. What do you need?")], chips: OPENERS.slice(0, 4) };
  if (no) return { say: [s("Okay.")], chips: OPENERS.slice(0, 3) };

  return {
    say: [s("I can’t do that one. I can move things in your day, set timers and reminders, and send texts.")],
    chips: OPENERS.slice(0, 4),
  };
}
