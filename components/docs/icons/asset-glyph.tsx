"use client";

import { IsolatedSvg } from "@/components/docs/icons/isolated-svg";
import type { AssetCollection } from "@/globals/constants/icon-categories";
import type { AssetComponent } from "@/lib/asset-modules";
import { cn } from "@/lib/utils";

export function AssetGlyph({
  Component,
  collection,
  exportName,
  size,
  className,
}: {
  Component: AssetComponent | undefined;
  collection: AssetCollection;
  exportName: string;
  size: number;
  className?: string;
}) {
  if (!Component) {
    return (
      <span
        aria-hidden="true"
        className={cn("bg-muted rounded motion-safe:animate-pulse", className)}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <IsolatedSvg contentKey={exportName} className={className}>
      {collection === "icons" ? (
        <Component aria-hidden="true" size={size} strokeWidth={1.5} />
      ) : (
        <Component aria-hidden="true" size={size} />
      )}
    </IsolatedSvg>
  );
}
