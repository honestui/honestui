"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "honestui/icons";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { PROJECTS, type Trade } from "./data";
import { Choices, FOCUS, GUTTER, Heading, SOFT } from "./ui";
import { hrefFor, type Site } from "./use-site";

export function Hero({ site }: { site: Site }) {
  const { front, step } = site;
  const project = PROJECTS[front];
  return (
    <div className={cn("pointer-events-none relative flex h-full flex-col justify-between pt-20 pb-7 md:pt-24 lg:pb-9", GUTTER)}>
      <h1
        className="text-[clamp(2.75rem,7.15vw,7rem)] leading-[0.98] font-medium tracking-[-0.052em] outline-none [text-wrap:initial]!"
        data-slot="page-heading"
        tabIndex={-1}
      >
        We design things people hold.
      </h1>
      <div className="flex items-end justify-between gap-6">
        <div aria-live="polite" className="min-w-0">
          <a
            className={cn(
              "pointer-events-auto inline-flex min-h-8 items-center gap-1.5 rounded-sm text-[22px] leading-7 font-medium tracking-[-0.022em]",
              FOCUS,
            )}
            href={hrefFor(project.id)}
          >
            {project.client}
            <ArrowUpRight aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </a>
          <p className={cn("max-w-[420px] text-[15px] leading-6 text-pretty", SOFT)}>{project.line}</p>
        </div>
        <div className="pointer-events-auto -me-2.5 flex shrink-0 items-center">
          <RoundButton label="Previous piece" onClick={() => step(-1)}>
            <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.6} />
          </RoundButton>
          <RoundButton label="Next piece" onClick={() => step(1)}>
            <ArrowRight aria-hidden="true" className="size-5" strokeWidth={1.6} />
          </RoundButton>
        </div>
      </div>
    </div>
  );
}

function RoundButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      aria-label={label}
      className="flex size-11 cursor-pointer items-center justify-center rounded-full outline-none transition-colors duration-150 hover:bg-[var(--pill)] focus-visible:[outline:2px_solid_currentColor] focus-visible:-outline-offset-2"
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

export function Sections({ site }: { site: Site }) {
  return (
    <>
      <Work site={site} />
      <Studio />
      <Contact site={site} />
    </>
  );
}

function Work({ site }: { site: Site }) {
  return (
    <section aria-label="Work" className={cn("scroll-mt-6 pt-24 lg:pt-32", GUTTER)} id="work">
      <ul className="border-t border-[var(--rule)]">
        {PROJECTS.map((project, index) => (
          <li className="border-b border-[var(--rule)]" key={project.id}>
            <a
              className={cn(
                "group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_auto_64px] lg:py-6",
                "outline-none focus-visible:[outline:2px_solid_currentColor] focus-visible:outline-offset-2",
              )}
              href={hrefFor(project.id)}
              onFocus={() => site.step(near(index, site.front))}
              onPointerEnter={(event) => event.pointerType === "mouse" && site.step(near(index, site.front))}
            >
              <span className="text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.1] font-medium tracking-[-0.04em] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:group-hover:translate-x-3">
                {project.client}
              </span>
              <span className={cn("text-[15px] leading-6 max-md:row-start-2", SOFT)}>{project.made}</span>
              <span aria-hidden="true" className="flex items-center gap-1 max-md:row-span-2">
                {project.variants.map((variant) => (
                  <span
                    className="size-5 rounded-full shadow-[inset_0_0_0_1px_var(--rule)]"
                    key={variant.name}
                    style={{ background: variant.inks[0].hex }}
                  />
                ))}
              </span>
              <span className={cn("text-end text-[15px] leading-6 tabular-nums max-md:hidden", SOFT)}>{project.year}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function near(index: number, front: number) {
  const count = PROJECTS.length;
  const around = (index - front + count) % count;
  return around > count / 2 ? around - count : around;
}

const PEOPLE = [
  { name: "Noor Haddad", role: "Founder, identities" },
  { name: "Wout Claes", role: "Founder, materials" },
  { name: "Ilse Maes", role: "Type and books" },
  { name: "Marek Dolny", role: "Drawing and print" },
  { name: "Saar Peeters", role: "Production" },
];

const STEPS = [
  { name: "We come to you", text: "A day where it is made and a day where it is sold, before anybody draws." },
  { name: "We make ten, badly", text: "Cardboard and tape, at full size. You keep the two you keep picking up." },
  { name: "We draw one", text: "One design, taken all the way. We do not show three and ask you to choose." },
  { name: "We stand at the press", text: "Somebody from here signs the first sheet, whichever night that is." },
];

function Studio() {
  return (
    <section aria-label="Studio" className={cn("scroll-mt-6 pt-28 lg:pt-40", GUTTER)} id="studio">
      <p className="max-w-[26ch] text-[clamp(1.75rem,3.9vw,3.5rem)] leading-[1.1] font-medium tracking-[-0.04em] text-balance">
        Kelder is five people in an old brewery cellar in Ghent. We take on four projects at a time.
      </p>
      <div className="grid gap-x-16 gap-y-16 pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] lg:pt-24">
        <div>
          <Heading>How it goes</Heading>
          <ol className="grid gap-x-10 gap-y-8 pt-6 sm:grid-cols-2">
            {STEPS.map((item) => (
              <li key={item.name}>
                <h3 className="text-[18px] leading-6 font-medium tracking-[-0.014em]" data-slot="section-heading">
                  {item.name}
                </h3>
                <p className={cn("max-w-[34ch] pt-1.5 text-[15px] leading-6 text-pretty", SOFT)}>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <Heading>Who you would work with</Heading>
          <dl className="pt-4">
            {PEOPLE.map((person) => (
              <div className="flex justify-between gap-6 border-b border-[var(--rule)] py-3 text-[15px] leading-6" key={person.name}>
                <dt>{person.name}</dt>
                <dd className={cn("m-0 text-end", SOFT)}>{person.role}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

const STARTS = [
  { value: "2027-01-11", label: "11 January" },
  { value: "2027-02-01", label: "1 February" },
  { value: "2027-03-01", label: "1 March" },
];
const TRADES: Trade[] = ["Packaging", "Books", "Records", "Identity"];

const listed = new Intl.ListFormat("en-US", { type: "conjunction" });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
const after = (start: string, weeks: number) => day.format(new Date(Date.parse(start) + weeks * 7 * 86_400_000));

function Contact({ site }: { site: Site }) {
  const [trade, setTrade] = useState<Trade>("Packaging");
  const [start, setStart] = useState(STARTS[0].value);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const like = PROJECTS.filter((project) => project.trade === trade);
  const weeks = like.map((project) => project.weeks).sort((a, b) => a - b);
  const short = weeks[0];
  const long = weeks[weeks.length - 1];
  const emailProblem = !tried || /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter an email we can answer";
  const messageProblem = !tried || message.trim() ? undefined : "Say what you are making";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    if (!/^\S+@\S+\.\S+$/.test(email)) return event.currentTarget.querySelector<HTMLElement>("input[type=email]")?.focus();
    if (!message.trim()) return event.currentTarget.querySelector<HTMLElement>("textarea")?.focus();
    site.undoable.run({
      message: "Message sent",
      apply: () => {
        setSent(true);
        return () => setSent(false);
      },
      commit: () => new Promise<void>((resolve) => window.setTimeout(resolve, 400)),
    });
  };

  return (
    <section aria-label="Contact" className={cn("scroll-mt-6 pt-28 pb-24 lg:pt-40 lg:pb-32", GUTTER)} id="contact">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
        <div>
          <h2
            className="text-[clamp(2.5rem,6.4vw,6rem)] leading-[0.98] font-medium tracking-[-0.052em]"
            data-slot="section-heading"
          >
            What are you making?
          </h2>
          <div className="flex flex-col gap-7 pt-10">
            <Choices
              legend="It is"
              name="trade"
              onChange={(value) => setTrade(value as Trade)}
              options={TRADES.map((value) => ({ value, label: value }))}
              value={trade}
            />
            <Choices legend="Starting" name="start" onChange={setStart} options={STARTS} value={start} />
          </div>
          <p aria-live="polite" className="max-w-[44ch] pt-9 text-[20px] leading-[30px] tracking-[-0.014em] text-pretty">
            {listed.format(like.map((project) => project.client))} took {short === long ? short : `${short} to ${long}`} weeks.
            Yours would be ready {short === long ? `around ${after(start, long)}` : `between ${after(start, short)} and ${after(start, long)}`}.
          </p>
        </div>
        {sent ? (
          <div className="self-end lg:pb-1" role="status">
            <p className="text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.2] font-medium tracking-[-0.03em]">Thank you.</p>
            <p className={cn("max-w-[38ch] pt-2 text-[15px] leading-6", SOFT)}>
              Noor reads every message and answers within two working days, at {email}.
            </p>
            <Button
              className="mt-6"
              onClick={() => {
                setSent(false);
                setTried(false);
                setMessage("");
              }}
              variant="outline"
            >
              Write another
            </Button>
          </div>
        ) : (
          <form className="flex flex-col gap-5 self-end" noValidate onSubmit={submit}>
            <Field invalid={emailProblem !== undefined}>
              <FieldLabel>Email</FieldLabel>
              <Input autoComplete="email" onChange={(event) => setEmail(event.target.value)} type="email" value={email} />
              {emailProblem && <FieldError className="text-[var(--problem)]!" match>{emailProblem}</FieldError>}
            </Field>
            <Field invalid={messageProblem !== undefined}>
              <FieldLabel htmlFor="studio-message">What it is, and who holds it</FieldLabel>
              <Textarea
                aria-describedby={messageProblem ? "studio-message-problem" : undefined}
                aria-invalid={messageProblem !== undefined}
                className="min-h-36 resize-y"
                id="studio-message"
                onChange={(event) => setMessage(event.target.value)}
                value={message}
              />
              {messageProblem && (
                <FieldError className="text-[var(--problem)]!" id="studio-message-problem" match>
                  {messageProblem}
                </FieldError>
              )}
            </Field>
            <Button className="self-start" type="submit">
              Send
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
