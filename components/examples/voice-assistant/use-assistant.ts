"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { DAY, OPENERS, START, sayDuration, type Day } from "./data";
import { respond, type Asking, type Card, type Light, type Reply, type Say } from "./mind";
import { MIC_PROBLEMS, useMic, type MicProblem } from "./use-mic";

export type Phase = "idle" | "listening" | "thinking" | "speaking";
export type Word = { text: string; light?: Light };
export type Turn = {
  id: number;
  at: number;
  you?: string;
  reply: string;
  /** How much of the reply was said before it was interrupted. */
  cut?: string;
  did?: string;
  undone?: boolean;
};

const toWords = (say: Say[]): Word[] =>
  say.flatMap(({ text, light }) => text.split(" ").map((word) => ({ text: word, light })));
const join = (words: Word[]) => words.map((word) => word.text).join(" ");

/** About how long a word takes to say, with a breath after a stop. */
const pace = (word: string) => 150 + word.length * 26 + (/[.?!:]$/.test(word) ? 240 : /,$/.test(word) ? 120 : 0);

class Stopped extends Error {}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new Stopped());
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      window.clearTimeout(timer);
      reject(new Stopped());
    });
  });

/** Says the words aloud and reports each one as it is said. Resolves false when it can't. */
function speak(words: Word[], onWord: (index: number) => void, signal: AbortSignal) {
  return new Promise<boolean>((resolve, reject) => {
    const synth = window.speechSynthesis;
    if (!synth) return resolve(false);
    const starts: number[] = [];
    let offset = 0;
    for (const word of words) {
      starts.push(offset);
      offset += word.text.length + 1;
    }
    const utterance = new SpeechSynthesisUtterance(join(words));
    const voices = synth.getVoices().filter((voice) => voice.lang.startsWith("en"));
    utterance.voice = voices.find((voice) => voice.localService && voice.lang === "en-GB") ?? voices[0] ?? null;
    let begun = false;
    // Some browsers have no voices and never start. The words still appear.
    const patience = window.setTimeout(() => !begun && (synth.cancel(), resolve(false)), 1200);
    utterance.onstart = () => {
      begun = true;
      onWord(0);
    };
    utterance.onboundary = (event) => {
      let index = starts.findIndex((start) => start > event.charIndex);
      index = index < 0 ? words.length - 1 : index - 1;
      onWord(index);
    };
    utterance.onend = () => {
      window.clearTimeout(patience);
      onWord(words.length - 1);
      resolve(true);
    };
    utterance.onerror = () => {
      window.clearTimeout(patience);
      resolve(false);
    };
    signal.addEventListener("abort", () => {
      window.clearTimeout(patience);
      synth.cancel();
      reject(new Stopped());
    });
    synth.cancel();
    synth.speak(utterance);
  });
}

export function useAssistant() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [heard, setHeard] = useState("");
  const [words, setWords] = useState<Word[]>([]);
  const [spoken, setSpoken] = useState(0);
  const [card, setCard] = useState<Card | null>(null);
  const [chips, setChips] = useState<string[]>(OPENERS);
  const [day, setDay] = useState<Day>(DAY);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [aloud, setAloud] = useState(false);
  const [now, setNow] = useState(START);
  const { listen: hear, readLevel, stop: stopMic } = useMic();

  // What a turn needs while it runs, read without starting it again.
  const live = useRef<{
    day: Day;
    now: number;
    aloud: boolean;
    asking?: Asking;
    last?: { day: Day; label: string; turn: number };
    sent?: string;
    run: AbortController | null;
    began: number;
    turn: number;
  }>({ day: DAY, now: START, aloud: false, run: null, began: 0, turn: 0 });
  const pulse = useRef({ at: 0, size: 0 });

  useEffect(() => {
    live.current.began = Date.now();
    const timer = window.setInterval(() => {
      live.current.now = START + Math.floor((Date.now() - live.current.began) / 60_000);
      setNow(live.current.now);
    }, 5000);
    const state = live.current;
    return () => {
      window.clearInterval(timer);
      state.run?.abort();
    };
  }, []);

  const changeDay = useCallback((next: Day) => {
    live.current.day = next;
    setDay(next);
  }, []);

  /** Stops whatever is being said or heard. */
  const halt = useCallback(() => {
    live.current.run?.abort();
    live.current.run = null;
    stopMic(false);
  }, [stopMic]);

  const say = useCallback(
    async (reply: Reply, you: string | undefined, signal: AbortSignal) => {
      const state = live.current;
      const said = toWords(reply.say);
      const id = ++state.turn;
      const before = state.day;
      state.asking = reply.asking;
      if (reply.day) changeDay(reply.day);
      if (reply.undone && state.last) {
        const undone = state.last.turn;
        setTurns((all) => all.map((turn) => (turn.id === undone ? { ...turn, undone: true } : turn)));
        state.last = undefined;
      }
      if (reply.undo) {
        state.last = { day: before, label: reply.undo, turn: id };
        state.sent = undefined;
      }
      if (reply.card?.kind === "draft" && reply.card.status === "sent") {
        // A sent message is the last thing that happened, so "undo that" means the message.
        state.last = undefined;
        state.sent = reply.card.to;
      }
      setWords(said);
      setSpoken(0);
      // A question stays open, with its draft and answers, when a timer speaks over it.
      setCard((current) => reply.card ?? (reply.asking?.kind === "send" ? current : null));
      if (reply.chips.length > 0) setChips(reply.chips);
      setPhase("speaking");
      setTurns((all) => [
        ...all,
        { id, at: state.now, you, reply: join(said), did: reply.did },
      ]);

      let count = 0;
      const onWord = (index: number) => {
        if (index + 1 <= count) return;
        count = index + 1;
        pulse.current = { at: performance.now(), size: Math.min(1, 0.45 + said[index].text.length * 0.06) };
        setSpoken(count);
      };
      try {
        if (!state.aloud || !(await speak(said, onWord, signal))) {
          for (let index = count; index < said.length; index += 1) {
            onWord(index);
            await wait(pace(said[index].text), signal);
          }
        }
        setSpoken(said.length);
      } catch (error) {
        if (!(error instanceof Stopped)) throw error;
        // What was not said is kept as not said.
        const cut = join(said.slice(0, count));
        if (count < said.length) setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, cut } : turn)));
        throw error;
      }
      setPhase("idle");
      state.run = null;
    },
    [changeDay],
  );

  const answer = useCallback(
    async (text: string, spokenAs: "tapped" | "typed" | "heard") => {
      halt();
      const run = new AbortController();
      live.current.run = run;
      setProblem(null);
      setCard((current) => (live.current.asking?.kind === "send" ? current : null));
      try {
        if (spokenAs === "tapped") {
          // A tapped phrase is said word by word, so it reads like a voice.
          setPhase("listening");
          setWords([]);
          const parts = text.split(" ");
          for (let index = 0; index < parts.length; index += 1) {
            pulse.current = { at: performance.now(), size: Math.min(1, 0.5 + parts[index].length * 0.06) };
            setHeard(parts.slice(0, index + 1).join(" "));
            await wait(90 + parts[index].length * 16, run.signal);
          }
          await wait(260, run.signal);
        }
        setHeard(text);
        setWords([]);
        setPhase("thinking");
        await wait(760, run.signal);
        const state = live.current;
        const reply = respond(text, {
          day: state.day,
          now: state.now,
          clock: Date.now(),
          asking: state.asking,
          last: state.last,
          sent: state.sent,
        });
        await say(reply, text, run.signal);
      } catch (error) {
        if (!(error instanceof Stopped)) throw error;
      }
    },
    [halt, say],
  );

  const stop = useCallback(() => {
    halt();
    setPhase("idle");
  }, [halt]);

  const listen = useCallback(() => {
    halt();
    setProblem(null);
    setHeard("");
    setWords([]);
    setCard((current) => (live.current.asking?.kind === "send" ? current : null));
    setPhase("listening");
    const fail = (kind: MicProblem) => {
      setPhase("idle");
      setProblem(MIC_PROBLEMS[kind]);
    };
    void hear({ hear: setHeard, done: (text) => void answer(text, "heard"), fail });
  }, [answer, halt, hear]);

  // A finished timer speaks up once nothing else is being said.
  useEffect(() => {
    if (day.timers.length === 0 || phase !== "idle") return;
    const first = day.timers.reduce((a, b) => (a.endsAt < b.endsAt ? a : b));
    const timer = window.setTimeout(
      () => {
        const run = new AbortController();
        live.current.run = run;
        live.current.last = undefined;
        setHeard("");
        const current = live.current.day;
        changeDay({ ...current, timers: current.timers.filter((other) => other.id !== first.id) });
        say(
          {
            say: [{ text: `Your timer for ${sayDuration(first.minutes)} is done.` }],
            chips: live.current.asking ? [] : ["What’s next?", "When am I free?"],
            asking: live.current.asking,
          },
          undefined,
          run.signal,
        ).catch((error) => {
          if (!(error instanceof Stopped)) throw error;
        });
      },
      Math.max(0, first.endsAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [day.timers, phase, say, changeDay]);

  const pulseLevel = useCallback(() => {
    const since = performance.now() - pulse.current.at;
    return pulse.current.size * Math.exp(-since / 220) * (0.75 + 0.25 * Math.sin(since / 24));
  }, []);

  return {
    phase,
    heard,
    words,
    spoken,
    card,
    chips,
    day,
    now,
    turns,
    problem,
    aloud,
    light: phase === "speaking" && spoken > 0 ? words[spoken - 1]?.light : undefined,
    inputLevel: useCallback(() => Math.max(readLevel(), pulseLevel()), [readLevel, pulseLevel]),
    outputLevel: pulseLevel,
    tap: useCallback((text: string) => void answer(text, "tapped"), [answer]),
    type: useCallback((text: string) => void answer(text, "typed"), [answer]),
    listen,
    /** Ends listening and answers what was heard so far. */
    finish: useCallback(() => stopMic(true), [stopMic]),
    stop,
    setAloud: (on: boolean) => {
      live.current.aloud = on;
      setAloud(on);
    },
    stopTimer: (id: string) =>
      changeDay({ ...live.current.day, timers: live.current.day.timers.filter((timer) => timer.id !== id) }),
    setDone: (id: string, done: boolean) =>
      changeDay({
        ...live.current.day,
        reminders: live.current.day.reminders.map((other) => (other.id === id ? { ...other, done } : other)),
      }),
    clear: () => setTurns([]),
  };
}

export type AssistantState = ReturnType<typeof useAssistant>;
