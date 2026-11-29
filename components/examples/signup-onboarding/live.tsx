"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OnboardingChecklist } from "@/registry/default/product/onboarding-checklist/onboarding-checklist";

import { DAYS } from "./data";
import { NEXT, clock } from "./model";
import { change, startAgain, type Setup } from "./store";
import { FOCUS, Title } from "./ui";

export function Live({ setup, onShowPage }: { setup: Setup; onShowPage: () => void }) {
  const { draft, slug } = setup;
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const address = `ajar.page/${slug}`;
  const { booking } = draft;
  const service = draft.services?.find((candidate) => candidate.id === booking?.service);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const finish = (id: string) => change({ done: draft.done.includes(id) ? draft.done : [...draft.done, id] });
  const copy = () => {
    void navigator.clipboard?.writeText(`https://${address}`).catch(() => undefined);
    setCopied(true);
    finish("share");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const done = [...draft.done.filter((id) => id !== "book"), ...(booking ? ["book"] : [])];
  return (
    <div className="flex flex-col gap-8">
      <Title line="Anybody with the address can book a time.">{draft.name} is open</Title>
      <div className="flex items-center gap-3 rounded-[14px] bg-[var(--wash)] py-2 ps-4 pe-2">
        <p className="min-w-0 flex-1 truncate text-[16px] leading-6">{address}</p>
        <Button onClick={copy} size="sm" variant="outline">
          {copied ? "Copied" : "Copy"}
        </Button>
        <span aria-live="polite" className="sr-only">
          {copied ? "Address copied" : ""}
        </span>
      </div>
      <OnboardingChecklist
        className="rounded-[18px] bg-[var(--sheet)] [&_h2]:text-[16px]! [&_h2]:leading-6! [&_h2]:font-medium! [&_h2]:tracking-[-0.015em]! [&_h3]:text-[15px]!"
        completed={done}
        labels={{ completeTitle: "That is everything", completeDescription: "The rest is customers." }}
        onCompletedChange={(next) => change({ done: next })}
        steps={[
          { id: "page", title: "Open the page", completion: "auto" },
          {
            id: "book",
            title: booking && service ? `You booked ${service.name}, ${DAYS[NEXT[booking.ahead].day]} at ${clock(booking.start)}` : "Be your own first customer",
            description: "Book a time on your page, and see what a customer sees. You can cancel it.",
            completion: "auto",
            action: { label: "Go to the page", onClick: onShowPage },
          },
          {
            id: "share",
            title: "Share the address",
            description: "Copy it into your profile, or send it to somebody who keeps asking when you are free.",
            completion: "auto",
            action: { label: "Copy the address", onClick: copy },
          },
          {
            id: "calendar",
            title: "Connect your calendar",
            description: "So nobody can book the hour you are at the dentist.",
            optional: true,
            action: { label: "Connect", onClick: () => finish("calendar") },
          },
        ]}
        title="Before the first customer"
      />
      <button
        className={cn("min-h-8 cursor-pointer self-start rounded-sm text-[14px] underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-current", FOCUS)}
        onClick={startAgain}
        type="button"
      >
        Start this example again
      </button>
    </div>
  );
}
