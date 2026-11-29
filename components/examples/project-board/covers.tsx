import Image from "next/image";

import { cn } from "@/lib/utils";

export type CoverId = "poster" | "plan" | "light" | "paint" | "invite";

export function Cover({ id, className }: { id: CoverId; className?: string }) {
  return (
    <Image
      alt=""
      className={cn("block w-full object-cover", className)}
      draggable={false}
      height={450}
      src={`/examples/project-board/${id}.webp`}
      unoptimized
      width={960}
    />
  );
}
