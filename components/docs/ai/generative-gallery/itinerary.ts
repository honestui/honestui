import type { GeocodedPlace, MapServices } from "@/registry/honest-ai/generative";
import { playgroundMapServices } from "@/components/docs/ai/playground/maps";

// The gallery always shows the same itinerary. Reuse its sample places so
// neither browsing the docs nor typing a draft issues live address searches.
const stops = new Map<string, GeocodedPlace>([
  ["Denver, Colorado, USA", { lat: 39.7392, lon: -104.9903, label: "Denver, Colorado" }],
  ["Arches National Park, Utah, USA", { lat: 38.73, lon: -109.59, label: "Arches National Park, Utah" }],
  ["Moab, Utah, USA", { lat: 38.5733, lon: -109.5498, label: "Moab, Utah" }],
]);

export const itinerary: MapServices = {
  ...playgroundMapServices,
  geocode: async (query) => stops.get(query) ?? null,
  placeAttribution: "Locations are approximate.",
};
