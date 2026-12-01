import { Silk } from "honestui/shaders";

export default function SilkCard() {
  return (
    <Silk
      className="w-full max-w-sm rounded-xl bg-[#efe4da]"
      angle={24}
      color="#efe4da"
      depth={0.2}
      secondaryColor="#e6d3dc"
      sheen={0.25}
      speed={0.6}
    >
      <div className="px-7 py-10 text-neutral-900">
        <p className="text-sm text-neutral-700">Gift card</p>
        <p className="mt-10 text-3xl font-semibold tracking-tight">€50</p>
        <p className="mt-1 text-sm text-neutral-700">Valid in every Maison Alder store</p>
      </div>
    </Silk>
  );
}
