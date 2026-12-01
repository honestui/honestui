"use client";

import { useState } from "react";

import { CardStack } from "@/registry/default/animated/card-stack";

const steps = [
  { title: "Name your workspace", body: "Your team sees this name in invites and email." },
  { title: "Invite teammates", body: "Add people by email. You can set their role later." },
  { title: "Connect a repository", body: "Every push to main starts a deploy." },
];

export default function CardStackSteps() {
  const [step, setStep] = useState(0);

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4">
      <p className="text-[13px] text-muted-foreground">
        {step === steps.length - 1 ? "Last step" : `${steps.length - 1 - step} more to go`}
      </p>
      <CardStack
        label="Setup steps"
        index={step}
        onIndexChange={setStep}
        loop={false}
        depth={1}
        fan={false}
        cardClassName="min-h-40"
      >
        {steps.map((item, index) => (
          <div key={item.title}>
            <p className="text-xs font-medium text-muted-foreground">Step {index + 1}</p>
            <p className="mt-3 text-base font-semibold tracking-tight text-foreground">{item.title}</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.body}</p>
          </div>
        ))}
      </CardStack>
    </div>
  );
}
