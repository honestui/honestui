import { ProgressiveBlur } from "@/registry/default/animated/progressive-blur";

export default function ProgressiveBlurCaption() {
  return (
    <figure className="relative m-0 w-full max-w-sm overflow-hidden rounded-xl">
      {/* eslint-disable-next-line @next/next/no-img-element -- a plain image keeps the example portable */}
      <img
        src="/ohio-stadium.jpg"
        alt="Ohio Stadium seen from the upper deck"
        className="block aspect-[4/5] w-full object-cover"
      />
      <ProgressiveBlur direction="bottom" intensity={24} className="absolute inset-x-0 bottom-0 h-2/5 rounded-b-xl" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 rounded-b-xl bg-linear-to-t from-black/70 to-transparent" />
      <figcaption className="absolute inset-x-0 bottom-0 p-5 text-white">
        <span className="block text-lg font-semibold tracking-tight">Ohio Stadium</span>
        <span className="block text-sm text-white/80">Columbus, Ohio</span>
      </figcaption>
    </figure>
  );
}
