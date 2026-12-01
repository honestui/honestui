import { LiquidMetal } from "honestui/shaders";

const finishes = [
  { name: "Gold", colorTint: "#f2c66d", softness: 0.3, repetition: 4 },
  { name: "Brushed copper", colorTint: "#e09a72", softness: 0.8, repetition: 3 },
];

export default function LiquidMetalMark() {
  return (
    <ul className="grid w-full max-w-lg gap-4 sm:grid-cols-2">
      {finishes.map(({ name, ...finish }) => (
        <li key={name} className="rounded-xl bg-neutral-950 p-4 text-center">
          <div className="h-36">
            <LiquidMetal className="size-full" shape="rounded-rect" shapeScale={0.8} {...finish} />
          </div>
          <p className="mt-2 text-[13px] text-neutral-300">{name}</p>
        </li>
      ))}
    </ul>
  );
}
