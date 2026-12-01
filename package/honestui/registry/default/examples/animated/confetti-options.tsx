"use client";

import { ConfettiButton, type ConfettiOptions } from "@/registry/default/animated/confetti";

const bursts: { name: string; options: ConfettiOptions }[] = [
  {
    name: "Brand colors",
    options: { colors: ["#3b82f6", "#93c5fd", "#1e3a8a"], shapes: ["circle"] },
  },
  {
    name: "Small and quiet",
    options: { particleCount: 24, spread: 50, startVelocity: 8, scalar: 0.7 },
  },
  {
    name: "Big ribbons",
    options: { particleCount: 140, spread: 110, startVelocity: 15, shapes: ["strip"], scalar: 1.5 },
  },
  {
    name: "Drifting down",
    options: { angle: 270, spread: 120, startVelocity: 5, gravity: 0.12, drift: 0.1, ticks: 260 },
  },
];

export default function ConfettiOptionsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {bursts.map(({ name, options }) => (
        <ConfettiButton key={name} options={options}>
          {name}
        </ConfettiButton>
      ))}
    </div>
  );
}
