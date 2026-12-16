import * as React from "react";
import { ChevronLeft, ChevronRight, Download, FileText, Star } from "honestui/icons";
import { Button } from "@/components/ui/button";
import { Photo, sizeText } from "../shared/media";
import { focusRing, Modal, Tool, useColorCopy } from "../shared/ui";
import { excerptLimit } from "../shared/uploads";
import { modified, type Asset } from "./drive";

// Quantize a small sample, then keep the most common distinct colors.
// Neither the original nor the thumbnail needs to be uploaded.
function swatches(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 48;
  const context = canvas.getContext("2d");
  if (!context) return [];
  context.drawImage(image, 0, 0, 48, 48);
  const { data } = context.getImageData(0, 0, 48, 48);
  const bins = new Map<number, { rgb: number[]; count: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 180) continue;
    const key = (data[i] >> 5) * 64 + (data[i + 1] >> 5) * 8 + (data[i + 2] >> 5);
    const bin = bins.get(key) ?? { rgb: [0, 0, 0], count: 0 };
    bin.count++;
    for (let c = 0; c < 3; c++) bin.rgb[c] += data[i + c];
    bins.set(key, bin);
  }
  const colors: number[][] = [];
  for (const bin of [...bins.values()].sort((a, b) => b.count - a.count)) {
    const rgb = bin.rgb.map((n) => Math.round(n / bin.count));
    if (colors.every((other) => Math.hypot(...rgb.map((v, c) => v - other[c])) > 44)) colors.push(rgb);
    if (colors.length === 5) break;
  }
  return colors
    .sort((a, b) => b.reduce((s, c) => s + c, 0) - a.reduce((s, c) => s + c, 0))
    .map(
      (color) =>
        "#" +
        color
          .map((n) => n.toString(16).padStart(2, "0"))
          .join("")
          .toUpperCase(),
    );
}

function Colors({ values }: { values: string[] }) {
  const { copied, copy, fallback } = useColorCopy();
  if (!values.length) return null;
  return (
    <div className="mt-3 md:mt-5">
      <h3 data-slot="section-title" className="mb-2 text-sm font-[550] tracking-[-.01em]">
        Image colors
      </h3>
      <div className="flex gap-2">
        {values.map((color) => (
          <button
            key={color}
            title={color}
            aria-label={`Copy ${color}`}
            style={{ backgroundColor: color }}
            className={
              focusRing +
              " h-9 flex-1 cursor-pointer rounded-[8px] ring-1 ring-(--line) motion-safe:transition-transform hover:-translate-y-0.5"
            }
            onClick={() => copy(color)}
          />
        ))}
      </div>
      {fallback || (
        <p className="mt-2 text-xs leading-4 text-(--quiet)" role="status">
          {copied ? `Copied ${copied}` : "Select a color to copy its hex value."}
        </p>
      )}
    </div>
  );
}

export function Preview({
  asset,
  location,
  position,
  total,
  step,
  close,
  download,
  star,
}: {
  asset: Asset;
  location: string;
  position: number;
  total: number;
  step: (delta: number) => void;
  close: () => void;
  download: () => void;
  star: () => void;
}) {
  const { file } = asset;
  const [palette, setPalette] = React.useState<{ id: string; values: string[] }>();

  // Sample the decoded preview. A separate image can fire load in WebKit
  // before its pixels are ready to draw on the canvas.
  function sample(event: React.SyntheticEvent<HTMLImageElement>) {
    try {
      setPalette({ id: asset.id, values: swatches(event.currentTarget) });
    } catch {
      /* Cross-origin assets can still be previewed. */
    }
  }

  React.useEffect(() => {
    function navigate(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    }
    document.addEventListener("keydown", navigate, true);
    return () => document.removeEventListener("keydown", navigate, true);
  }, [step]);
  return (
    <Modal title={asset.name} close={close} className="w-[65rem]">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_14rem] md:gap-6">
        <div className="flex h-[min(44vw,23dvh)] items-center justify-center overflow-hidden rounded-[12px] bg-(--wash) md:h-[min(52dvh,29rem)]">
          {file.excerpt !== undefined ? (
            <div
              role="region"
              aria-label="Text preview"
              tabIndex={0}
              className={focusRing + " h-full w-full overflow-y-auto rounded-[12px] p-4 sm:p-6"}
            >
              <p className="text-sm leading-relaxed font-normal whitespace-pre-wrap [overflow-wrap:anywhere]">
                {file.excerpt || "Empty file"}
              </p>
              {file.bytes > excerptLimit && (
                <p className="mt-4 text-xs text-(--quiet)">
                  Showing the first 32 KB. Download to read the rest.
                </p>
              )}
            </div>
          ) : file.document ? (
            <div className="flex flex-col items-center gap-3 text-sm text-(--quiet)">
              <FileText aria-hidden className="size-12" />
              Preview unavailable
            </div>
          ) : (
            <Photo key={asset.id} image={file} eager onLoad={sample} className="object-contain" />
          )}
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="mb-2 flex md:mb-4 items-center gap-1">
            <Tool label="Previous file" onClick={() => step(-1)} disabled={total < 2}>
              <ChevronLeft />
            </Tool>
            <span aria-live="polite" className="text-[13px] text-(--quiet) tabular-nums">
              {position + 1} of {total}
            </span>
            <Tool label="Next file" onClick={() => step(1)} disabled={total < 2}>
              <ChevronRight />
            </Tool>
            {!asset.trashed && (
              <Tool
                label={asset.starred ? "Remove star" : "Add star"}
                aria-pressed={!!asset.starred}
                className="ms-auto"
                onClick={star}
              >
                <Star
                  className={asset.starred ? "text-amber-500" : undefined}
                  fill={asset.starred ? "currentColor" : "none"}
                />
              </Tool>
            )}
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1.5 border-y border-(--line) py-3 text-[13px] md:gap-y-3 md:py-4 [&_dt]:text-(--quiet) [&_dd]:text-end [&_dd]:font-medium">
            <dt>Location</dt>
            <dd className="truncate" title={location}>
              {location}
            </dd>
            <dt>Modified</dt>
            <dd>{modified(asset)}</dd>
            <dt>File size</dt>
            <dd>{sizeText(file.bytes)}</dd>
            {!file.document && (
              <>
                <dt>Dimensions</dt>
                <dd>
                  {file.width} × {file.height}
                </dd>
              </>
            )}
          </dl>
          {palette?.id === asset.id && <Colors key={asset.id} values={palette.values} />}
          <div className="mt-auto pt-3 md:pt-5">
            <Button className="w-full" onClick={download}>
              <Download aria-hidden />
              Download
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
