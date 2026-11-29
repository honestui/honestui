"use client";

import { Plus, X } from "honestui/icons";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { Cover } from "./covers";
import { DAYS, KINDS, KIND_IDS, PALETTES, PALETTE_IDS, type Service } from "./data";
import { WeekEditor } from "./hours";
import { fits, isTaken, others, plural, serviceProblem, slugOf, span, weekMinutes } from "./model";
import { change, chooseKind, newId, type Setup } from "./store";
import { FOCUS, SECONDARY, TOKENS, Tick, Title } from "./ui";

export function NameStep({ setup, tried }: { setup: Setup; tried: boolean }) {
  const { draft } = setup;
  return (
    <>
      <Title line="The name goes on the page. What you do fills in the rest, and you can change all of it.">What is it called?</Title>
      <Field invalid={tried && !draft.name.trim()}>
        <FieldLabel>Name</FieldLabel>
        <Input
          autoComplete="organization"
          maxLength={40}
          onChange={(event) => change({ name: event.target.value })}
          size="lg"
          value={draft.name}
        />
        {tried && !draft.name.trim() && <p className="text-[13px] leading-5 text-[var(--problem)]">Give it a name</p>}
      </Field>
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="pb-2.5 text-[14px] leading-5 font-medium">What do you do?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {KIND_IDS.map((id) => (
            <label
              className={cn(
                "group relative flex cursor-pointer flex-col overflow-hidden rounded-[14px] text-[14px] leading-5 transition-shadow duration-200 has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-2",
                draft.kind === id
                  ? "shadow-[inset_0_0_0_2px_var(--hui-color-foreground-base-primary)]"
                  : "shadow-[inset_0_0_0_1px_var(--rule)] hover:shadow-[inset_0_0_0_1px_var(--rule-strong)]",
              )}
              key={id}
            >
              <input checked={draft.kind === id} className="absolute inset-0 z-1 size-full cursor-pointer appearance-none opacity-0" name="kind" onChange={() => chooseKind(id)} type="radio" />
              <span className="m-1.5 mb-0 block h-[68px] overflow-hidden rounded-[9px]">
                <Cover kind={id} />
              </span>
              <span className="px-3 py-2">{KINDS[id].label}</span>
            </label>
          ))}
        </div>
        {tried && !draft.kind && <p className="pt-2 text-[13px] leading-5 text-[var(--problem)]">Choose the closest one</p>}
      </fieldset>
    </>
  );
}

export function HoursStep({ setup, tried }: { setup: Setup; tried: boolean }) {
  const { draft } = setup;
  const week = draft.week!;
  const total = weekMinutes(week);
  const first = week.findIndex((ranges) => ranges.length > 0);
  const weekdays = week.slice(0, 5);
  const alike = first >= 0 && weekdays.every((ranges) => JSON.stringify(ranges) === JSON.stringify(week[first]));
  return (
    <>
      <Title line="Drag the ends, or draw on an empty part to add hours. Leave a gap for lunch.">When are you open?</Title>
      <WeekEditor onChange={(next) => change({ week: next })} week={week} />
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p aria-live="polite" className={cn("tabular-nums", SECONDARY, tried && total === 0 && "text-[var(--problem)]")}>
          {total === 0 ? "Open at least one day" : `${span(total)} a week, over ${plural(week.filter((ranges) => ranges.length > 0).length, "day")}`}
        </p>
        {first >= 0 && first < 5 && !alike && (
          <button
            className={cn("min-h-8 cursor-pointer rounded-sm text-[14px] underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-current", FOCUS)}
            onClick={() => change({ week: week.map((ranges, day) => (day < 5 ? week[first] : ranges)) })}
            type="button"
          >
            Make weekdays like {DAYS[first]}
          </button>
        )}
      </div>
    </>
  );
}

const LENGTHS = [15, 30, 45, 60, 75, 90, 120, 180, 240];

export function ServicesStep({ setup, tried }: { setup: Setup; tried: boolean }) {
  const { draft } = setup;
  const services = draft.services!;
  const list = useRef<HTMLUListElement>(null);
  const update = (id: string, patch: Partial<Service>) =>
    change({ services: services.map((service) => (service.id === id ? { ...service, ...patch } : service)) });

  return (
    <>
      <Title line="These are common for what you do. Change them until they are yours.">What can people book?</Title>
      <div className="flex flex-col gap-3">
        <ul className="flex flex-col border-t border-[var(--rule)]" ref={list}>
          {services.map((service) => {
            const problem = serviceProblem(service, draft.week!);
            const loud = problem && (tried || service.name.trim());
            return (
              <li
                className="grid grid-cols-[minmax(0,1fr)_auto_32px] items-center gap-x-1 border-b border-[var(--rule)] py-2 sm:grid-cols-[minmax(0,1fr)_124px_76px_32px]"
                key={service.id}
              >
                <Input
                  aria-invalid={Boolean(problem && tried)}
                  aria-label="Name"
                  className="-ms-3 w-[calc(100%+12px)] border-transparent! bg-transparent! shadow-none! max-sm:col-span-2"
                  onChange={(event) => update(service.id, { name: event.target.value })}
                  placeholder="Name"
                  value={service.name}
                />
                <Select onValueChange={(value) => update(service.id, { minutes: Number(value) })} value={String(service.minutes)}>
                  <SelectTrigger aria-label={`How long ${service.name || "it"} takes`} className="h-8 border-transparent! bg-transparent! px-2 shadow-none! max-sm:col-start-1 max-sm:row-start-2 max-sm:-ms-2 max-sm:w-28">
                    <SelectValue>{span(service.minutes)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className={TOKENS}>
                    {LENGTHS.map((minutes) => (
                      <SelectItem key={minutes} value={String(minutes)}>
                        {span(minutes)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <InputGroup className="border-transparent! bg-transparent! shadow-none! max-sm:col-start-2 max-sm:row-start-2 max-sm:w-20">
                  <InputGroupAddon>
                    <InputGroupText>$</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    aria-label={`Price of ${service.name || "it"}`}
                    inputMode="numeric"
                    onChange={(event) => update(service.id, { price: Math.min(9999, Number(event.target.value.replace(/\D/g, "")) || 0) })}
                    value={String(service.price)}
                  />
                </InputGroup>
                <button
                  aria-label={`Remove ${service.name || "this"}`}
                  className={cn(
                    "flex size-8 cursor-pointer items-center justify-center rounded-[9px] text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--wash)] hover:text-[var(--hui-color-foreground-base-primary)] max-sm:col-start-3 max-sm:row-start-1",
                    FOCUS,
                  )}
                  onClick={() => {
                    change({ services: services.filter((other) => other.id !== service.id) });
                    list.current?.parentElement?.querySelector<HTMLElement>("[data-add]")?.focus();
                  }}
                  type="button"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
                <p className={cn("col-span-full pb-1 text-[13px] leading-5 tabular-nums", loud ? "text-[var(--problem)]" : "text-[var(--hui-color-foreground-base-secondary)]")}>
                  {loud ? problem : `Up to ${fits(draft.week!, service.minutes)} on your longest day`}
                </p>
              </li>
            );
          })}
        </ul>
        {tried && services.length === 0 && <p className="text-[13px] leading-5 text-[var(--problem)]">Add one thing people can book</p>}
        {services.length < 4 && (
          <Button
            className="self-start"
            data-add
            onClick={() => {
              change({ services: [...services, { id: newId(), name: "", minutes: 30, price: 25 }] });
              window.requestAnimationFrame(() => list.current?.querySelector<HTMLElement>("li:last-child input")?.focus());
            }}
            size="sm"
            variant="outline"
          >
            <Plus aria-hidden="true" />
            Add another
          </Button>
        )}
      </div>
    </>
  );
}

export function LookStep({ setup, tried }: { setup: Setup; tried: boolean }) {
  const { draft, slug } = setup;
  const [checked, setChecked] = useState("");
  const settled = checked === slug;
  const free = settled && slug !== "" && !isTaken(slug);

  useEffect(() => {
    const timer = window.setTimeout(() => setChecked(slug), 450);
    return () => window.clearTimeout(timer);
  }, [slug]);

  return (
    <>
      <Title line="One color, for the door and everything behind it.">Make it yours</Title>
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="pb-2.5 text-[14px] leading-5 font-medium">Color</legend>
        <div className="grid grid-cols-6 gap-2">
          {PALETTE_IDS.map((id) => (
            <label
              className="relative flex cursor-pointer flex-col items-center gap-1.5 rounded-[10px] text-[13px] leading-5 has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-4"
              key={id}
            >
              <input checked={draft.palette === id} className="absolute inset-0 z-1 size-full cursor-pointer appearance-none opacity-0" name="palette" onChange={() => change({ palette: id })} type="radio" />
              {/* Each one is a small door. */}
              <span
                aria-hidden="true"
                className={cn(
                  "relative block h-[76px] w-full max-w-[60px] rounded-t-[8px] rounded-b-[2px] transition-shadow duration-200",
                  draft.palette === id && "shadow-[0_0_0_2.5px_var(--page),0_0_0_4.5px_var(--hui-color-foreground-base-primary)]",
                )}
                style={{ background: PALETTES[id].door }}
              >
                <span className="absolute top-1/2 right-2 size-[7px] rounded-full bg-[#e8d8a4]" />
              </span>
              <span className={cn(draft.palette !== id && "text-[var(--hui-color-foreground-base-secondary)]")}>{PALETTES[id].label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field invalid={settled && !free && (tried || slug !== "")}>
        <FieldLabel>Address</FieldLabel>
        <InputGroup className="h-10">
          <InputGroupAddon>
            <InputGroupText>ajar.page/</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            aria-describedby="slug-state"
            className="ps-0!"
            onBlur={() => change({ slug: slugOf(slug) || null })}
            onChange={(event) => change({ slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, 40) })}
            spellCheck={false}
            value={slug}
          />
        </InputGroup>
        <div aria-live="polite" className="flex min-h-8 flex-wrap items-center gap-x-3 text-[14px] leading-5" id="slug-state">
          {!settled ? (
            <span className="text-[var(--hui-color-foreground-base-secondary)]">Checking</span>
          ) : free ? (
            <span className="flex items-center gap-1.5 text-[var(--good)]">
              <Tick />
              Nobody has it
            </span>
          ) : slug === "" ? (
            <span className="text-[var(--problem)]">Type an address</span>
          ) : (
            <>
              <span className="text-[var(--problem)]">Somebody has it.</span>
              {others(slug).map((option) => (
                <button
                  className={cn("min-h-8 cursor-pointer rounded-sm underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-current", FOCUS)}
                  key={option}
                  onClick={() => change({ slug: option })}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </>
          )}
        </div>
      </Field>
    </>
  );
}
