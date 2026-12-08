import { IconStudio } from "@/components/docs/icons/icon-studio";
import { getAssetCollectionMetadata } from "@/lib/asset-collection-metadata";
import { getAssetGroups } from "@/lib/icon-library";
import type { Metadata } from "next";
import { Suspense } from "react";

export const revalidate = false;

export function generateMetadata(): Metadata {
  return getAssetCollectionMetadata("vectors");
}

export default function VectorsPage() {
  return (
    <Suspense
      fallback={
        <p className="p-6" role="status">
          Loading vectors…
        </p>
      }
    >
      <IconStudio collection="vectors" groups={getAssetGroups("vectors")} />
    </Suspense>
  );
}
