"use client";

import { ArrowLeft, ArrowRight } from "honestui/icons";
import type { KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PROJECTS } from "./data";
import { Flat } from "./flat";
import { Choices, FOCUS, GUTTER, Heading, SOFT } from "./ui";
import { hrefFor, type Site } from "./use-site";

/** The first screen of a project: the piece, and what can be done with it. */
export function ProjectHero({ site, index }: { site: Site; index: number }) {
  const { variants, open, turn, setTurn, setOpen, choose } = site;
  const project = PROJECTS[index];
  const degrees = ((Math.round((turn * 180) / Math.PI) % 360) + 360) % 360;

  const onKeyDown = (event: KeyboardEvent) => {
    const by = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15 }[event.key];
    if (event.key === "Home") setTurn(() => 0);
    else if (by) setTurn((amount) => amount + (by * Math.PI) / 180);
    else return;
    event.preventDefault();
  };

  return (
    <div className={cn("pointer-events-none relative flex h-full flex-col justify-between pt-20 pb-7 md:pt-24 lg:pb-9", GUTTER)}>
      <div className="max-w-[460px] lg:max-w-[40vw]">
        <a
          className={cn("pointer-events-auto -ms-0.5 inline-flex min-h-8 items-center gap-1.5 rounded-sm text-[15px] leading-6", SOFT, FOCUS)}
          href="#work"
        >
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />
          Work
        </a>
        <h1
          className="pt-2 text-[clamp(2.75rem,7.15vw,7rem)] leading-[0.98] font-medium tracking-[-0.052em] outline-none"
          data-slot="page-heading"
          tabIndex={-1}
        >
          {project.client}
        </h1>
        <p className="max-w-[30ch] pt-3 text-[18px] leading-[26px] tracking-[-0.012em] text-pretty lg:pt-5 lg:text-[22px] lg:leading-[30px]">
          {project.line}
        </p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <Choices
          className="pointer-events-auto"
          legend={project.kind}
          name="variant"
          onChange={(value) => choose(index, Number(value))}
          options={project.variants.map((variant, at) => ({ value: String(at), label: variant.name }))}
          value={String(variants[index])}
        />
        <div className="pointer-events-auto flex items-center gap-2 lg:gap-4">
          <div
            aria-label="Turn"
            aria-valuemax={360}
            aria-valuemin={0}
            aria-valuenow={degrees}
            aria-valuetext={`${degrees} degrees`}
            className={cn("flex h-9 cursor-default items-center rounded-full px-3 text-[14px] max-md:order-last outline-none focus-visible:[outline:2px_solid_currentColor]", SOFT)}
            onKeyDown={onKeyDown}
            role="slider"
            tabIndex={0}
          >
            Drag to turn
          </div>
          <Button aria-pressed={open} onClick={() => setOpen(!open)}>
            {open ? project.close : project.open}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ProjectBody({ site, index }: { site: Site; index: number }) {
  const project = PROJECTS[index];
  const variant = site.variants[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  return (
    <>
      <section aria-label="The project" className={cn("grid gap-x-16 gap-y-12 pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] lg:pt-32", GUTTER)}>
        <div className="flex max-w-[30em] flex-col gap-[1em] text-[clamp(1.25rem,1.9vw,1.75rem)] leading-[1.36] tracking-[-0.022em] text-pretty">
          {project.story.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <dl className="self-start border-t border-[var(--rule)]">
          {[
            ...project.specs,
            { name: "Took", value: `${project.weeks} weeks` },
            { name: "By", value: project.team },
          ].map((spec) => (
            <div className="flex justify-between gap-6 border-b border-[var(--rule)] py-3 text-[15px] leading-6" key={spec.name}>
              <dt className={SOFT}>{spec.name}</dt>
              <dd className="m-0 text-end">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-label={project.flat} className={cn("pt-24 lg:pt-32", GUTTER)}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-6">
          <Heading>{project.flat}</Heading>
          <p className={cn("text-[15px] leading-6", SOFT)}>{project.variants[variant].name}</p>
        </div>
        <Flat project={project} variant={variant} />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 pt-10 md:grid-cols-4">
          {project.variants[variant].inks
            .filter((ink, at, all) => all.findIndex((other) => other.name === ink.name) === at)
            .map((ink) => (
              <li key={ink.name}>
                <span
                  aria-hidden="true"
                  className="block h-20 rounded-[4px] shadow-[inset_0_0_0_1px_var(--rule)] transition-colors duration-500"
                  style={{ background: ink.hex }}
                />
                <p className="pt-2.5 text-[15px] leading-6">{ink.name}</p>
                <p className={cn("text-[13px] leading-5 uppercase tabular-nums", SOFT)}>{ink.hex}</p>
              </li>
            ))}
        </ul>
      </section>

      <nav aria-label="Next project" className={cn("py-28 lg:py-40", GUTTER)}>
        <a className={cn("group inline-flex flex-col gap-1 rounded-sm", FOCUS)} href={hrefFor(next.id)}>
          <span className={cn("text-[15px] leading-6", SOFT)}>Next</span>
          <span className="flex items-center gap-[0.18em] text-[clamp(2.5rem,6.4vw,6rem)] leading-[0.98] font-medium tracking-[-0.052em]">
            {next.client}
            <ArrowRight
              aria-hidden="true"
              className="size-[0.7em] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:group-hover:translate-x-[0.12em]"
              strokeWidth={1.75}
            />
          </span>
        </a>
      </nav>
    </>
  );
}
