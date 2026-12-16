"use client";
// Loaded only when a reply contains a map, so MapLibre's code and styles stay
// off every other page.
import * as React from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useTheme } from "next-themes";
import { MapPin, Scan } from "honestui/icons";
import { Button } from "../../../components/ui/button.js";
import { cn } from "../../../lib/utils.js";
import type { MapServices } from "./map";

type Point = { lat: number; lon: number; mark?: string };
export type MapControls = { locate: (lat: number, lon: number) => void };
type View = "satellite" | "map";
type Visibility = "visible" | "none";

// Close enough to show a town; a single place is never shown at street level.
const SINGLE_PLACE_ZOOM = 11;
// Near places, such as buildings on one campus, can be told apart at this zoom.
const MAX_FIT_ZOOM = 16;
const IMAGERY = "imagery";

/**
 * Adds the imagery just above the style's background. Changing the style drops
 * added layers, so this runs on every style load.
 */
function addImagery(instance: maplibregl.Map, imagery: NonNullable<MapServices["imagery"]>) {
  if (!instance.getSource(IMAGERY)) {
    instance.addSource(IMAGERY, {
      type: "raster",
      tiles: imagery.tiles,
      tileSize: 256,
      maxzoom: imagery.maxzoom,
      attribution: imagery.attribution,
    });
  }
  if (!instance.getLayer(IMAGERY)) {
    const aboveBackground = instance.getStyle().layers.find((layer) => layer.type !== "background")?.id;
    instance.addLayer({ id: IMAGERY, type: "raster", source: IMAGERY }, aboveBackground);
  }
}

/**
 * Satellite shows the imagery and the style's labels only: drawn buildings,
 * roads and land would hide the photo. Map restores each layer as the style
 * set it. Where the imagery has no tile, the background shows through.
 */
function applyView(instance: maplibregl.Map, satellite: boolean, original: Map<string, Visibility>) {
  for (const layer of instance.getStyle().layers) {
    if (layer.id === IMAGERY) {
      instance.setLayoutProperty(IMAGERY, "visibility", satellite ? "visible" : "none");
      continue;
    }
    if (layer.type === "symbol" || layer.type === "background") continue;
    if (!original.has(layer.id))
      original.set(
        layer.id,
        instance.getLayoutProperty(layer.id, "visibility") === "none" ? "none" : "visible",
      );
    instance.setLayoutProperty(layer.id, "visibility", satellite ? "none" : original.get(layer.id));
  }
}

function fitPlaces(map: maplibregl.Map, points: Point[]) {
  if (!points.length) return;
  if (points.length === 1) {
    map.jumpTo({ center: [points[0].lon, points[0].lat], zoom: SINGLE_PLACE_ZOOM });
    return;
  }
  const bounds = new maplibregl.LngLatBounds();
  for (const point of points) bounds.extend([point.lon, point.lat]);
  // Leave room for the navigation and attribution even in a phone preview.
  const narrow = map.getContainer().clientWidth < 520;
  map.fitBounds(bounds, {
    padding: { top: 64, right: 72, bottom: narrow ? 82 : 54, left: 44 },
    maxZoom: MAX_FIT_ZOOM,
    duration: 0,
  });
}

// HTML markers sit above every basemap style. Group in screen space so
// pin sizes stay constant and the original stop numbers survive zooms.
function groupPlaces(map: maplibregl.Map, points: Point[]) {
  const groups: { x: number; y: number; members: Point[] }[] = [];
  for (const point of points) {
    const { x, y } = map.project([point.lon, point.lat]);
    const near = groups.find((group) => Math.abs(group.x - x) < 50 && Math.abs(group.y - y) < 46);
    if (near) near.members.push(point);
    else groups.push({ x, y, members: [point] });
  }
  return groups;
}

// Keep the number above the place label. A short leader ends at the
// coordinate, including for the first stop in a cluster.
const pinClass =
  "flex items-center justify-center rounded-full border-2 border-white bg-[var(--hui-color-background-accent-emphasis)] text-[13px] font-semibold tabular-nums text-[var(--hui-color-foreground-accent-emphasis)] shadow-[var(--hui-shadow-soft)] before:pointer-events-none before:absolute before:top-[calc(100%+2px)] before:h-3 before:w-px before:bg-[var(--hui-color-background-accent-emphasis)] after:pointer-events-none after:absolute after:top-[calc(100%+13px)] after:size-1.5 after:rounded-full after:border after:border-white after:bg-[var(--hui-color-background-accent-emphasis)]";

function markerElement(mark: string | undefined) {
  const element = document.createElement("div");
  // The list under the map names every place, so markers are not read twice.
  element.setAttribute("aria-hidden", "true");
  element.className = mark
    ? cn(pinClass, "size-7")
    : "size-4 rounded-full border-2 border-white bg-[var(--hui-color-background-accent-emphasis)] shadow-[var(--hui-shadow-soft)]";
  element.textContent = mark ?? "";
  return element;
}

function clusterElement(map: maplibregl.Map, members: Point[]) {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("data-slot", "map-cluster");
  const stops = members.flatMap((point) => (point.mark ? [point.mark] : []));
  const label = stops.length ? `Zoom to stops ${stops.join(", ")}` : `Zoom to ${members.length} places`;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.textContent = stops.length === 2 && stops[1].length === 1 ? stops.join(" · ") : `×${members.length}`;
  button.className = cn(
    pinClass,
    "h-8 min-w-10 cursor-pointer px-2 outline-none focus-visible:[outline:var(--hui-focus-ring)]",
  );
  button.onclick = (event) => {
    event.stopPropagation();
    map.getCanvas().focus({ preventScroll: true });
    fitPlaces(map, members);
  };
  return button;
}

export default function MapCanvas({
  services,
  controls,
  points,
  label,
  imageryCovers,
  onFail,
}: {
  services: MapServices;
  controls: React.Ref<MapControls>;
  /** Whether the imagery has tiles at every place; without them, satellite would be blank. */
  imageryCovers: boolean;
  points: Point[];
  label: string;
  onFail: () => void;
}) {
  const container = React.useRef<HTMLDivElement>(null);
  const map = React.useRef<maplibregl.Map | null>(null);
  const { resolvedTheme } = useTheme();
  const imagery = imageryCovers ? services.imagery : undefined;
  // Satellite first when the app provides imagery; the reader can switch.
  const [view, setView] = React.useState<View>(imagery ? "satellite" : "map");
  const satellite = view === "satellite" && !!imagery;
  // Over imagery, the dark style's light labels with dark halos read best.
  const style = satellite || resolvedTheme === "dark" ? services.styles.dark : services.styles.light;
  const satelliteRef = React.useRef(satellite);
  const originalVisibility = React.useRef(new Map<string, Visibility>());
  const currentStyle = React.useRef(style);
  React.useEffect(() => {
    satelliteRef.current = satellite;
  });
  const failRef = React.useRef(onFail);
  React.useEffect(() => {
    failRef.current = onFail;
  });

  // One map for the component's life; markers and style follow below.
  React.useEffect(() => {
    if (!container.current) return;
    maplibregl.setWorkerUrl(services.workerUrl);
    let instance: maplibregl.Map;
    try {
      instance = new maplibregl.Map({
        container: container.current,
        style,
        center: [0, 20],
        zoom: 1,
        attributionControl: { compact: false },
        // Scrolling the conversation should scroll it, not zoom the map.
        cooperativeGestures: true,
        fadeDuration: 0,
      });
    } catch {
      // WebGL is unavailable or failed to start.
      failRef.current();
      return;
    }
    currentStyle.current = style;
    instance.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    if (imagery)
      instance.on("style.load", () => {
        // A new style has its own layers, so their original visibility is read afresh.
        originalVisibility.current.clear();
        addImagery(instance, imagery);
        applyView(instance, satelliteRef.current, originalVisibility.current);
      });
    instance.on("error", (event: maplibregl.ErrorEvent) => {
      // A failed style or WebGL context leaves nothing to look at; a single
      // missing tile does not, so only those failures replace the map.
      const message = String(event.error?.message ?? "");
      if (!instance.isStyleLoaded() && /style|webgl|context/i.test(message)) failRef.current();
    });
    map.current = instance;
    return () => {
      instance.remove();
      map.current = null;
    };
    // The style is applied by the effect below; recreating the map would lose the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [services.workerUrl]);

  React.useEffect(() => {
    if (currentStyle.current === style) return;
    currentStyle.current = style;
    map.current?.setStyle(style);
  }, [style]);

  React.useEffect(() => {
    const instance = map.current;
    if (instance?.getLayer(IMAGERY)) applyView(instance, satellite, originalVisibility.current);
  }, [satellite]);

  React.useImperativeHandle(
    controls,
    () => ({
      locate(lat, lon) {
        map.current?.jumpTo({ center: [lon, lat], zoom: SINGLE_PLACE_ZOOM });
        container.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
      },
    }),
    [],
  );

  const key = JSON.stringify(points);
  React.useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    const list = JSON.parse(key) as Point[];
    fitPlaces(instance, list);
    let markers: maplibregl.Marker[] = [];
    let previous = "";
    const update = () => {
      const groups = groupPlaces(instance, list);
      // MapLibre repositions existing markers. Only rebuild them when the
      // membership changes, preserving focus while the map moves.
      const next = JSON.stringify(groups.map((group) => group.members));
      if (previous === next) return;
      previous = next;
      markers.forEach((marker) => marker.remove());
      markers = groups.map(({ members }) => {
        const point = members[0];
        const element = members.length === 1 ? markerElement(point.mark) : clusterElement(instance, members);
        const pin = point.mark || members.length > 1;
        return new maplibregl.Marker({
          element,
          anchor: pin ? "bottom" : "center",
          offset: [0, pin ? -15 : 0],
        })
          .setLngLat([point.lon, point.lat])
          .addTo(instance);
      });
    };
    update();
    instance.on("moveend", update);
    return () => {
      instance.off("moveend", update);
      markers.forEach((marker) => marker.remove());
    };
  }, [key, services.workerUrl]);

  return (
    <div className="@container/map">
      {(imagery || points.length > 1) && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--hui-color-border-base-primary)] p-2.5">
          {imagery ? (
            <div
              role="group"
              aria-label="Map view"
              className="flex max-w-full flex-wrap gap-0.5 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)] p-0.5"
            >
              {(["satellite", "map"] as const).map((option) => (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-pressed={view === option}
                  onClick={() => setView(option)}
                  className="h-8 max-w-full px-2 text-[13px] text-[var(--hui-color-foreground-base-secondary)] aria-pressed:bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] aria-pressed:text-[var(--hui-color-foreground-base-primary)] aria-pressed:shadow-[var(--hui-shadow-feather)]"
                >
                  <span className="truncate">{option === "satellite" ? imagery.label : "Map"}</span>
                </Button>
              ))}
            </div>
          ) : (
            <span className="inline-flex items-center gap-2 ps-1.5 text-sm font-medium">
              <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
              {points.length} {points[0]?.mark ? "stops" : "places"}
            </span>
          )}
          {points.length > 1 && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="ms-auto h-8 gap-1.5 px-2 text-[13px] text-muted-foreground hover:text-foreground"
              aria-label="Show all places"
              title="Show all places"
              onClick={() => {
                if (map.current) fitPlaces(map.current, points);
              }}
            >
              <Scan className="size-4" aria-hidden="true" />
              <span className="@max-[17rem]/map:sr-only">Show all</span>
            </Button>
          )}
        </div>
      )}
      <div
        ref={container}
        role="region"
        aria-label={label}
        className="aspect-[4/3] min-h-64 max-h-96 w-full bg-[var(--hui-color-background-base-secondary)] [font-family:var(--hui-font-body)]! sm:aspect-[16/9] [&_.maplibregl-ctrl-attrib]:bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))]! [&_.maplibregl-ctrl-attrib]:text-[var(--hui-color-foreground-base-secondary)]! [&_.maplibregl-ctrl-attrib]:px-2! [&_.maplibregl-ctrl-attrib]:py-1! [&_.maplibregl-ctrl-attrib]:text-[11px]! [&_.maplibregl-ctrl-attrib]:leading-4! [&_.maplibregl-ctrl-attrib_a]:text-inherit! [&_.maplibregl-ctrl-attrib_a]:underline!"
      />
    </div>
  );
}
