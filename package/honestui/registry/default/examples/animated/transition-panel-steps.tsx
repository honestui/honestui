"use client";

import { useState } from "react";
import type { Variants } from "motion/react";

import { TransitionPanel } from "@/registry/default/animated/transition-panel";

const questions = [
  { title: "What are you building?", options: ["A website", "A mobile app", "An internal tool"] },
  { title: "How many people will use it?", options: ["Just my team", "Up to 1,000", "More than 1,000"] },
  { title: "When do you want to launch?", options: ["This month", "This quarter", "No date yet"] },
];

// Panels move up and down instead of sideways.
const vertical: Variants = {
  enter: (direction: 1 | -1) => ({ opacity: 0, y: direction * 32 }),
  center: { opacity: 1, y: 0 },
  exit: (direction: 1 | -1) => ({ opacity: 0, y: direction * -32 }),
};

const buttonClass =
  "h-8 cursor-pointer rounded-lg border border-border px-3 text-[13px] font-semibold text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40";

export default function TransitionPanelSteps() {
  const [step, setStep] = useState(0);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <p aria-live="polite" className="text-[13px] text-muted-foreground">
        Question {step + 1} of {questions.length}
      </p>
      <TransitionPanel activeIndex={step} variants={vertical} transition={{ duration: 0.25 }}>
        {questions.map(({ title, options }) => (
          <fieldset key={title} className="m-0 border-0 p-0.5">
            <legend className="text-base font-semibold tracking-tight text-foreground">{title}</legend>
            <div className="mt-3 flex flex-col gap-2">
              {options.map((option, index) => (
                <label
                  key={option}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm text-foreground has-checked:bg-muted"
                >
                  <input type="radio" name={title} defaultChecked={index === 0} className="accent-foreground" />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </TransitionPanel>
      <div className="flex justify-between">
        <button type="button" className={buttonClass} disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </button>
        <button
          type="button"
          className={buttonClass}
          disabled={step === questions.length - 1}
          onClick={() => setStep(step + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
