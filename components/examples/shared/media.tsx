"use client";

import Image from "next/image";
import * as React from "react";
import { ArrowLeft, ArrowRight, Download } from "honestui/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { download, Modal, Tool } from "./ui";

export type Picture = {
  src: string;
  name: string;
  alt: string;
  width: number;
  height: number;
  bytes: number;
};

function picture(
  src: string,
  name: string,
  alt: string,
  width: number,
  height: number,
  bytes: number,
): Picture {
  return { src, name: name + ".webp", alt, width, height, bytes };
}

// The same studio work appears in the conversations, proofs and file browser.
export const art = {
  arches: picture(
    "/marketing/arcade.webp",
    "Arcades",
    "Pale plaster arches beside a stairway",
    1400,
    1750,
    105060,
  ),
  cover: picture(
    "/marketing/casa.webp",
    "Casa da Vila",
    "A red clothbound book with a gold title",
    960,
    1200,
    302506,
  ),
  courtyard: picture(
    "/marketing/courtyard.webp",
    "Courtyard",
    "A white courtyard and a clear sky",
    2400,
    1200,
    55250,
  ),
  parcel: picture(
    "/marketing/dispatch.webp",
    "Dispatch",
    "A blue ceramic bowl in its shipping box",
    1120,
    1120,
    144518,
  ),
  prism: picture(
    "/marketing/fathom.webp",
    "Refraction",
    "Amber and blue glass casting colored shadows",
    1120,
    1120,
    108206,
  ),
  folds: picture(
    "/marketing/folds.webp",
    "Cobalt",
    "Cobalt folds against a blue sky",
    1774,
    887,
    124924,
  ),
  glass: picture(
    "/marketing/glass.webp",
    "Glass studies",
    "Transparent glass samples on a table",
    1800,
    1350,
    28298,
  ),
  night: picture(
    "/marketing/highlands.webp",
    "Moonrise",
    "Crescent moon over a dark mountain range",
    1942,
    809,
    168860,
  ),
  cabin: picture(
    "/marketing/hotel.webp",
    "After dusk",
    "A lit cabin at the edge of a still lake",
    1774,
    887,
    230140,
  ),
  kiln: picture(
    "/marketing/kiln.webp",
    "In the workshop",
    "A potter in her workshop",
    1254,
    1254,
    126662,
  ),
  concrete: picture(
    "/marketing/museum.webp",
    "South entrance",
    "A visitor walking toward a red museum door",
    1774,
    887,
    195306,
  ),
  rail: picture(
    "/marketing/osprey.webp",
    "Alpine line",
    "A red train winding through a pine forest",
    1400,
    700,
    216036,
  ),
  ink: picture(
    "/marketing/sumi.webp",
    "Daybreak",
    "An ink landscape with a red sun",
    1774,
    887,
    194602,
  ),
  sea: picture(
    "/marketing/tidewater.webp",
    "Open water",
    "White surf on dark blue water",
    1400,
    700,
    194702,
  ),
  forms: picture(
    "/marketing/vessels.webp",
    "Vessel studies",
    "A still life of three ceramic vases",
    1800,
    1350,
    26654,
  ),
};

export function sizeText(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return Math.round(bytes / 1024) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

export function Photo({
  image,
  className,
  eager = false,
  onLoad,
}: {
  image: Picture;
  className?: string;
  eager?: boolean;
  onLoad?: React.ReactEventHandler<HTMLImageElement>;
}) {
  return (
    <Image
      src={image.src}
      onLoad={onLoad}
      loading={eager ? "eager" : "lazy"}
      unoptimized
      alt={image.alt}
      width={image.width}
      height={image.height}
      className={cn("block size-full object-cover", className)}
    />
  );
}

export function Lightbox({
  images,
  start,
  close,
}: {
  images: Picture[];
  start: number;
  close: () => void;
}) {
  const [index, setIndex] = React.useState(start);
  const image = images[index];
  const step = React.useCallback(
    (delta: number) => setIndex((i) => (i + delta + images.length) % images.length),
    [images.length],
  );
  React.useEffect(() => {
    const navigate = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", navigate, true);
    return () => document.removeEventListener("keydown", navigate, true);
  }, [step]);
  return (
    <Modal title={image.name} close={close} className="w-[58rem]">
      <Photo image={image} className="h-auto max-h-[56dvh] rounded-[12px] bg-(--wash) object-contain" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {images.length > 1 && (
            <>
              <Tool label="Previous image" onClick={() => step(-1)}>
                <ArrowLeft />
              </Tool>
              <span aria-live="polite" className="tabular-nums">
                {index + 1} / {images.length}
              </span>
              <Tool label="Next image" onClick={() => step(1)}>
                <ArrowRight />
              </Tool>
            </>
          )}
          <span className="text-[13px] text-(--quiet) max-sm:hidden">
            {image.width} × {image.height} · {sizeText(image.bytes)}
          </span>
        </div>
        <Button variant="outline" onClick={() => download(image.src, image.name)}>
          <Download aria-hidden />
          Download
        </Button>
      </div>
    </Modal>
  );
}
