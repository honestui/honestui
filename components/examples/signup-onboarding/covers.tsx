import Image from "next/image";

import type { KindId } from "./data";

export function Cover({ kind }: { kind: KindId }) {
  return (
    <Image
      alt=""
      className="block size-full object-cover"
      height={450}
      src={`/examples/signup-onboarding/${kind}.webp`}
      unoptimized
      width={960}
    />
  );
}
