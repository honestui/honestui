"use client";

import { ChoroplethMap, type ChartConfig } from "@/registry/default/charts/choropleth-map";

// Scenario: Bike access by district
const data = [
  { name: "N", value: 27 },
  { name: "W", value: 56 },
  { name: "C", value: 78 },
  { name: "E", value: 43 },
  { name: "S", value: 62 },
];

const chartConfig = {
  value: {
    label: "Within a five-minute walk",
    colors: {
      light: ["#dbeafe", "#93c5fd", "#3b82f6", "#1d4ed8", "#1e3a8a"],
      dark: ["#172554", "#1e40af", "#2563eb", "#60a5fa", "#bfdbfe"],
    },
  },
} satisfies ChartConfig;

const districts = {
  name: "bike-access",
  geoJSON: {
    type: "FeatureCollection" as const,
    features: [
      {
        type: "Feature" as const,
        properties: { name: "West", code: "W" },
        geometry: {
          type: "Polygon" as const,
          coordinates: [
            [
              [0, 1],
              [0.5, 3],
              [1.5, 3.5],
              [2.4, 2.7],
              [2, 1.3],
              [1, 1],
              [0, 1],
            ],
          ],
        },
      },
      {
        type: "Feature" as const,
        properties: { name: "North", code: "N" },
        geometry: {
          type: "Polygon" as const,
          coordinates: [
            [
              [1.5, 3.5],
              [2, 4.4],
              [4, 4],
              [4.3, 3.2],
              [3.8, 2.6],
              [2.4, 2.7],
              [1.5, 3.5],
            ],
          ],
        },
      },
      {
        type: "Feature" as const,
        properties: { name: "Central", code: "C" },
        geometry: {
          type: "Polygon" as const,
          coordinates: [
            [
              [2.4, 2.7],
              [3.8, 2.6],
              [4, 1.4],
              [3.3, 1],
              [2, 1.3],
              [2.4, 2.7],
            ],
          ],
        },
      },
      {
        type: "Feature" as const,
        properties: { name: "South", code: "S" },
        geometry: {
          type: "Polygon" as const,
          coordinates: [
            [
              [1, 1],
              [2, 1.3],
              [3.3, 1],
              [4, 1.4],
              [4.8, 0.7],
              [4.4, 0.2],
              [2.4, 0],
              [1, 1],
            ],
          ],
        },
      },
      {
        type: "Feature" as const,
        properties: { name: "East", code: "E" },
        geometry: {
          type: "Polygon" as const,
          coordinates: [
            [
              [4, 1.4],
              [3.8, 2.6],
              [4.3, 3.2],
              [5.2, 3.8],
              [6.1, 2.6],
              [5.7, 1.4],
              [4.8, 0.7],
              [4, 1.4],
            ],
          ],
        },
      },
    ],
  },
};

export function DistrictsChoroplethMap() {
  return (
    <ChoroplethMap
      data={data}
      config={chartConfig}
      map={districts}
      min={0}
      max={100}
      className="h-full w-full p-4"
    >
      <ChoroplethMap.Legend />
      <ChoroplethMap.Tooltip valueFormatter={(value) => `${value}%`} />
      <ChoroplethMap.Regions showLabels borderWidth={2} />
    </ChoroplethMap>
  );
}
