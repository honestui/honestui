"use client";

import {
  CodeXml,
  Download,
  Grid3x3,
  RotateCcw,
  Search,
  Upload,
  X,
} from "honestui/icons";
import { Redo2 } from "@/package/honestui/src/assets/icons/arrows/redo-2";
import { Undo2 } from "@/package/honestui/src/assets/icons/arrows/undo-2";
import { AssetCodePanel, formatSvg } from "@/components/docs/icons/asset-code-panel";
import { AssetGlyph } from "@/components/docs/icons/asset-glyph";
import { IsolatedSvg } from "@/components/docs/icons/isolated-svg";
import type { AssetCollection } from "@/globals/constants/icon-categories";
import {
  ALL_VARIANTS,
  ASSET_COLLECTION_LABELS,
  formatVariant,
  listVariants,
  searchAssets,
  type AssetGroup,
  type AssetMatch,
} from "@/lib/asset-catalog";
import {
  retryFailedAssetModules,
  useAssetModules,
  type AssetComponent,
} from "@/lib/asset-modules";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { Dialog, DialogPopup } from "@/components/ui/dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider, SliderValue } from "@/components/ui/slider";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { useSearchParams } from "next/navigation";
import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import type * as React from "react";
import styles from "./icon-studio.module.css";

/** What each collection opens on, and what it can edit. */
const collectionSetup: Record<
  AssetCollection,
  {
    starter?: string;
    /** Stroke width and corners apply to line icons only. */
    strokes: boolean;
    /** Logos keep their brand colors. */
    recolor: boolean;
    tile: number;
    sizes: number[];
  }
> = {
  icons: {
    starter: "Funnel",
    strokes: true,
    recolor: true,
    tile: 22,
    sizes: [16, 20, 24, 32, 48],
  },
  logos: {
    starter: "Figma",
    strokes: false,
    recolor: false,
    tile: 26,
    sizes: [16, 24, 32, 48, 64],
  },
  vectors: {
    strokes: false,
    recolor: true,
    tile: 34,
    sizes: [24, 32, 48, 64, 80],
  },
};
const featuredIcons = [
  "Wind",
  "Apple",
  "Globe",
  "Puzzle",
  "Wifi",
  "Zap",
  "Camera",
  "Clapperboard",
  "Film",
  "Image",
  "Images",
  "MicOff",
  "Mic",
  "Pause",
  "Play",
  "Video",
  "Volume1",
  "Volume2",
  "AlarmClock",
  "Calendar",
  "Clock",
  "History",
  "RefreshCw",
  "Repeat2",
  "Ear",
  "EyeOff",
  "Eye",
  "Hand",
  "ThumbsUp",
  "ThumbsDown",
  "BellOff",
  "Bookmark",
  "Flag",
  "Funnel",
  "Heart",
  "House",
  "ListFilter",
  "MapPin",
  "Map",
  "Pencil",
  "Scissors",
  "Search",
  "SlidersHorizontal",
  "Settings",
  "Share2",
  "Sparkles",
  "Star",
  "Trash2",
  "Download",
  "Upload",
];
const backdrops = [
  { value: "light", label: "Light background" },
  { value: "dark", label: "Dark background" },
  { value: "sea", label: "Blue background" },
];
const colorPresets = [
  { name: "Auto", value: "" },
  { name: "Ink", value: "#111318" },
  { name: "Cobalt", value: "#2563FF" },
  { name: "Forest", value: "#2E7D5B" },
  { name: "Rust", value: "#C2410C" },
  { name: "Plum", value: "#86198F" },
];
const exportSizes = [16, 20, 24, 32, 48, 64, 128, 256, 512];
const batchSize = 100;

const defaults = {
  /** Empty follows the page's ink, and exports as currentColor. */
  color: "",
  stroke: 2,
  rotation: 0,
  opacity: 100,
  blur: 0,
  round: true,
  flipX: false,
  flipY: false,
};

type Settings = typeof defaults;
type History = {
  past: Settings[];
  current: Settings;
  future: Settings[];
  editing?: keyof Settings;
};
type HistoryAction =
  | { type: "update"; change: Partial<Settings>; field?: keyof Settings }
  | { type: "undo" | "redo" | "reset" | "commit" };

function editHistory(history: History, action: HistoryAction): History {
  const { past, current, future } = history;
  switch (action.type) {
    case "commit":
      return { ...history, editing: undefined };
    case "undo":
      return past.length
        ? {
            past: past.slice(0, -1),
            current: past[past.length - 1],
            future: [current, ...future],
          }
        : history;
    case "redo":
      return future.length
        ? {
            past: [...past, current],
            current: future[0],
            future: future.slice(1),
          }
        : history;
    case "reset":
      return { past: [...past, current], current: defaults, future: [] };
    case "update":
      return {
        past:
          action.field && action.field === history.editing
            ? past
            : [...past, current],
        current: { ...current, ...action.change },
        future: [],
        editing: action.field,
      };
  }
}

const rangeFields = [
  { field: "stroke", label: "Stroke width", min: 0.5, max: 4, step: 0.25 },
  { field: "rotation", label: "Rotation", min: -180, max: 180, unit: "°" },
  { field: "opacity", label: "Opacity", min: 0, max: 100, unit: "%" },
  { field: "blur", label: "Blur", min: 0, max: 12 },
] as const;

interface UploadImage {
  name: string;
  url: string;
}

export function IconStudio({
  groups,
  collection = "icons",
}: {
  groups: AssetGroup[];
  collection?: AssetCollection;
}) {
  const setup = collectionSetup[collection];
  const labels = ASSET_COLLECTION_LABELS[collection];
  const params = useSearchParams();
  const variants = useMemo(() => listVariants(groups), [groups]);
  const library = useMemo(() => {
    const matches = groups.flatMap((group) =>
      group.assets.map((asset) => ({ asset, group })),
    );
    return {
      matches,
      byName: new Map(matches.map((match) => [match.asset.exportName, match])),
    };
  }, [groups]);
  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [variant, setVariant] = useState(() => {
    const requested = params.get("style") ?? "";
    return variants.includes(requested) ? requested : ALL_VARIANTS;
  });
  const [category, setCategory] = useState(() => {
    const requested = params.get("category") ?? "";
    return groups.some((group) => group.slug === requested) ? requested : "";
  });
  const starterName =
    setup.starter && library.byName.has(setup.starter)
      ? setup.starter
      : library.matches[0].asset.exportName;
  const [selectedName, setSelectedName] = useState(() => {
    const requested = params.get("icon") ?? "";
    return library.byName.has(requested) ? requested : starterName;
  });
  const [history, dispatch] = useReducer(editHistory, {
    past: [],
    current: defaults,
    future: [],
  });
  const [grid, setGrid] = useState(true);
  const [size, setSize] = useState(128);
  const [upload, setUpload] = useState<UploadImage>();
  const [uploadStatus, setUploadStatus] = useState("");
  const [dragging, setDragging] = useState(false);
  const [exportStatus, setExportStatus] = useState("");
  const svgRef = useRef<SVGSVGElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [codeOpen, setCodeOpen] = useState(false);
  const [backdrop, setBackdrop] = useState("");
  const [svgMarkup, setSvgMarkup] = useState("");
  const uploadRequest = useRef(0);
  const blurId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const settings = history.current;
  const activeQuery = useDeferredValue(query.trim());

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const next = new URLSearchParams(window.location.search);
      const values = {
        q: query.trim(),
        style: variant === ALL_VARIANTS ? "" : variant,
        category,
        icon: selectedName === starterName ? "" : selectedName,
      };
      for (const [key, value] of Object.entries(values)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      const search = next.toString();
      const url =
        window.location.pathname +
        (search ? `?${search}` : "") +
        window.location.hash;
      if (
        url !==
        window.location.pathname + window.location.search + window.location.hash
      ) {
        window.history.replaceState(null, "", url);
      }
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [category, query, selectedName, starterName, variant]);

  const matches = useMemo(() => {
    const scope = category
      ? groups.filter((group) => group.slug === category)
      : groups;
    if (activeQuery) return searchAssets(scope, activeQuery, variant);

    const filtered = library.matches.filter(
      ({ asset, group }) =>
        (!category || group.slug === category) &&
        (variant === ALL_VARIANTS || asset.variant === variant),
    );
    if (category || variant !== ALL_VARIANTS) return filtered;

    if (collection !== "icons") return filtered;
    const featured = featuredIcons.flatMap((name) => {
      const match = library.byName.get(name);
      return match ? [match] : [];
    });
    const featuredSet = new Set(featured.map(({ asset }) => asset.exportName));
    return [
      ...featured,
      ...filtered.filter(({ asset }) => !featuredSet.has(asset.exportName)),
    ];
  }, [activeQuery, category, collection, groups, library, variant]);

  const selected = library.byName.get(selectedName) ?? library.matches[0];
  const relatedStyles = useMemo(
    () =>
      library.matches.filter(
        ({ asset }) => asset.baseId === selected.asset.baseId,
      ),
    [library, selected.asset.baseId],
  );
  const { getComponent, failedSourceKeys } = useAssetModules(collection, [
    ...new Set(relatedStyles.map(({ group }) => group.sourceKey)),
  ]);
  const previewIcon = getComponent(
    selected.group.sourceKey,
    selected.asset.exportName,
  );
  const previewName = upload?.name ?? selected.asset.name;
  const hasStroke = setup.strokes && !["pixel", "stencil"].includes(selected.asset.variant);
  const round = selected.asset.variant !== "sharp" && settings.round;
  const previewReady = Boolean(upload || previewIcon);
  const transform = `rotate(${settings.rotation}deg) scale(${settings.flipX ? -1 : 1}, ${settings.flipY ? -1 : 1})`;

  function selectIcon(name: string) {
    uploadRequest.current += 1;
    setUpload(undefined);
    setUploadStatus("");
    setSelectedName(name);
    setExportStatus("");
  }

  function readUpload(file: File | undefined) {
    if (!file) return;
    const request = ++uploadRequest.current;
    if (
      !["image/svg+xml", "image/png", "image/jpeg"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setUploadStatus("Choose an SVG, PNG, or JPG file up to 5 MB.");
      return;
    }

    const reader = new FileReader();
    function failUpload() {
      if (request === uploadRequest.current)
        setUploadStatus("This file could not be opened.");
    }
    reader.onerror = failUpload;
    reader.onload = () => {
      const url = String(reader.result);
      const image = new window.Image();
      image.onerror = failUpload;
      image.onload = () => {
        if (request !== uploadRequest.current) return;
        setUpload({ name: file.name, url });
        setUploadStatus("");
        setExportStatus("");
      };
      image.src = url;
    };
    reader.readAsDataURL(file);
  }

  /** The canvas as a standalone SVG file at the export size. */
  function serializeSvg() {
    if (!svgRef.current || !previewReady) return undefined;
    const svg = svgRef.current.cloneNode(true) as SVGSVGElement;
    svg.removeAttribute("class");
    svg.removeAttribute("role");
    svg.removeAttribute("aria-label");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    return new XMLSerializer().serializeToString(svg);
  }

  // The code view shows the file Export would write, so it follows each edit.
  useEffect(() => {
    if (!codeOpen) return;
    const frame = requestAnimationFrame(() =>
      setSvgMarkup(formatSvg(serializeSvg() ?? "")),
    );
    return () => cancelAnimationFrame(frame);
  });

  function exportSvg() {
    const svgText = serializeSvg();
    if (!svgText) return;
    const url = URL.createObjectURL(
      new Blob([svgText], { type: "image/svg+xml" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${upload ? upload.name.replace(/\.[^.]+$/, "") : selected.asset.id}.svg`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportStatus("SVG downloaded.");
  }

  const categoryItems = [
    { label: "All categories", value: "all" },
    ...groups.map((group) => ({ label: group.name, value: group.slug })),
  ];
  const styleItems = [ALL_VARIANTS, ...variants].map((value) => ({
    label: value === ALL_VARIANTS ? "All styles" : formatVariant(value),
    value,
  }));
  const sizeItems = exportSizes.map((value) => ({
    label: `${value}px`,
    value: String(value),
  }));
  const relatedItems = relatedStyles.map(({ asset }) => ({
    label: formatVariant(asset.variant),
    value: asset.exportName,
  }));

  /** The icon as it is drawn at a real size, with the current properties. */
  function glyph(px: number) {
    return (
      <span
        className={styles.glyph}
        aria-hidden="true"
        style={{
          width: px,
          height: px,
          color: settings.color || undefined,
          opacity: settings.opacity / 100,
          filter: settings.blur
            ? `blur(${(settings.blur / 3) * (px / 100)}px)`
            : undefined,
          transform,
        }}
      >
        {upload ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={upload.url} alt="" />
        ) : previewIcon ? (
          <PreviewGlyph
            Component={previewIcon}
            stroke={hasStroke ? settings.stroke : undefined}
            round={round}
            size={px}
          />
        ) : null}
      </span>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.studio}>
        <aside
          className={styles.library}
          aria-labelledby="icon-library-heading"
        >
          <div className={styles.libraryHeader}>
            <div className={styles.heading}>
              <h2 id="icon-library-heading" className={styles.label}>
                Library
              </h2>
              <span
                role="status"
                aria-label={
                  activeQuery
                    ? `${matches.length} ${labels.plural} match “${activeQuery}”${variant === ALL_VARIANTS ? "" : ` in ${formatVariant(variant)} style`}`
                    : undefined
                }
              >
                {matches.length.toLocaleString()}
              </span>
            </div>
            <InputGroup>
              <InputGroupAddon>
                <Search aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label={`Search ${labels.plural} by name`}
                placeholder={`Search ${library.matches.length.toLocaleString()} ${labels.plural}`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    aria-label="Clear search"
                    size="icon-xs"
                    onClick={() => setQuery("")}
                  >
                    <X aria-hidden="true" />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
            <div className={styles.filters}>
              <Select
                items={categoryItems}
                value={category || "all"}
                onValueChange={(value) =>
                  setCategory(!value || value === "all" ? "" : value)
                }
                autocomplete
              >
                <SelectTrigger aria-label="Filter by category">
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup searchPlaceholder="Find a category">
                  {categoryItems.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
              <Select
                items={styleItems}
                value={variant}
                onValueChange={(value) => setVariant(value ?? ALL_VARIANTS)}
              >
                <SelectTrigger aria-label="Filter by style">
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup>
                  {styleItems.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </div>
          </div>
          <LibraryTiles
            key={`${category}:${variant}:${activeQuery}`}
            collection={collection}
            tile={setup.tile}
            emptyMessage={
              category
                ? `No ${groups.find((group) => group.slug === category)?.name ?? ""} ${labels.plural} match this search.`
                : `No ${labels.plural} match this search.`
            }
            onSearchAll={category ? () => setCategory("") : undefined}
            searchAllLabel={`Search all ${labels.plural}`}
            matches={matches}
            selectedName={upload ? "" : selectedName}
            onSelect={selectIcon}
          />
        </aside>

        <section
          className={styles.workspace}
          aria-labelledby="icon-preview-heading"
        >
          <div className={styles.masthead}>
            <div>
              {upload ? (
                <span className={styles.label}>Local upload</span>
              ) : (
                <button
                  type="button"
                  className={styles.label}
                  title={`Show only ${selected.group.name} ${labels.plural}`}
                  onClick={() => setCategory(selected.group.slug)}
                >
                  {selected.group.name}
                </button>
              )}
              <h1 id="icon-preview-heading">{previewName}</h1>
            </div>
            {!upload && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCodeOpen(true)}
              >
                <CodeXml aria-hidden="true" /> Code
              </Button>
            )}
          </div>

          <div className={styles.frame}>
            <div className={styles.frameBar}>
              <div className={styles.tools} role="group" aria-label="Edit history">
                <ToolButton
                  label="Undo"
                  disabled={!history.past.length}
                  onClick={() => dispatch({ type: "undo" })}
                >
                  <Undo2 />
                </ToolButton>
                <ToolButton
                  label="Redo"
                  disabled={!history.future.length}
                  onClick={() => dispatch({ type: "redo" })}
                >
                  <Redo2 />
                </ToolButton>
                <ToolButton
                  label="Reset properties"
                  onClick={() => dispatch({ type: "reset" })}
                >
                  <RotateCcw />
                </ToolButton>
                <ToolButton
                  label="Show canvas grid"
                  pressed={grid}
                  onClick={() => setGrid(!grid)}
                >
                  <Grid3x3 />
                </ToolButton>
              </div>
              <div className={styles.tools}>
                <Select
                  items={sizeItems}
                  value={String(size)}
                  onValueChange={(value) => value && setSize(Number(value))}
                >
                  <SelectTrigger
                    size="sm"
                    variant="text"
                    className={styles.frameSelect}
                    aria-label="Export size"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectPopup align="end">
                    {sizeItems.map(({ label, value }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
                <Button
                  size="sm"
                  className={styles.export}
                  disabled={!previewReady}
                  onClick={exportSvg}
                >
                  <Download aria-hidden="true" /> Export SVG
                </Button>
                <span className="sr-only" role="status">
                  {exportStatus}
                </span>
              </div>
            </div>

            <div className={styles.stage} data-backdrop={backdrop || undefined}>
              <div className={styles.board}>
                {grid && <KeylineGrid keylines={collection === "icons"} />}
                {previewReady ? (
                  <IsolatedSvg
                    className={styles.artwork}
                    contentKey={upload?.url ?? selectedName}
                  >
                    <svg
                      ref={svgRef}
                      className={styles.preview}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 100 100"
                      role="img"
                      aria-label={`${previewName} preview`}
                      color={settings.color || undefined}
                    >
                      {settings.blur > 0 && (
                        <defs>
                          <filter
                            id={blurId}
                            x="-50%"
                            y="-50%"
                            width="200%"
                            height="200%"
                          >
                            <feGaussianBlur stdDeviation={settings.blur / 3} />
                          </filter>
                        </defs>
                      )}
                      <g
                        opacity={settings.opacity / 100}
                        filter={
                          settings.blur > 0 ? `url(#${blurId})` : undefined
                        }
                      >
                        <g
                          transform={`translate(50 50) rotate(${settings.rotation}) scale(${settings.flipX ? -1 : 1} ${settings.flipY ? -1 : 1}) translate(-50 -50)`}
                        >
                          {upload ? (
                            <image
                              href={upload.url}
                              x={8}
                              y={8}
                              width={84}
                              height={84}
                            />
                          ) : previewIcon ? (
                            <PreviewGlyph
                              Component={previewIcon}
                              stroke={hasStroke ? settings.stroke : undefined}
                              round={round}
                            />
                          ) : null}
                        </g>
                      </g>
                    </svg>
                  </IsolatedSvg>
                ) : failedSourceKeys.includes(selected.group.sourceKey) ? (
                  <div className={styles.artwork}>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        retryFailedAssetModules(collection, failedSourceKeys)
                      }
                    >
                      Retry preview
                    </Button>
                  </div>
                ) : (
                  <p className={styles.empty} role="status">
                    Loading preview…
                  </p>
                )}
              </div>
              {grid && !upload && collection === "icons" && (
                <span className={styles.stageNote} aria-hidden="true">
                  24 × 24
                </span>
              )}
              <ToggleGroup
                className={styles.backdrops}
                size="sm"
                aria-label="Preview background"
                value={backdrop ? [backdrop] : []}
                onValueChange={(value) => setBackdrop(value[0] ?? "")}
              >
                {backdrops.map(({ value, label }) => (
                  <Toggle key={value} value={value} aria-label={label} title={label}>
                    <span className={styles.backdropDot} data-backdrop={value} />
                  </Toggle>
                ))}
              </ToggleGroup>
            </div>
          </div>

          <div className={styles.dock}>
            <div className={styles.dockGroup}>
              <span className={styles.label}>Actual size</span>
              <div
                className={styles.sizeList}
                role="group"
                aria-label="Preview sizes"
              >
                {setup.sizes.map((px) => (
                  <button
                    type="button"
                    key={px}
                    aria-pressed={size === px}
                    aria-label={`Export at ${px}px`}
                    onClick={() => setSize(px)}
                  >
                    {glyph(px)}
                    <span>{px}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.dockGroup} aria-hidden="true" inert>
              <span className={styles.label}>In use</span>
              {collection === "logos" ? (
                <div className={styles.inUse}>
                  <Button variant="outline" size="sm" tabIndex={-1}>
                    {glyph(16)}
                    Continue with {previewName}
                  </Button>
                  <Badge variant="secondary">
                    {glyph(12)}
                    Connected
                  </Badge>
                </div>
              ) : collection === "vectors" ? (
                <div className={styles.inUseCard}>
                  {glyph(40)}
                  <span>
                    <strong>Nothing here yet</strong>
                    <small>Empty states, onboarding, 404s</small>
                  </span>
                </div>
              ) : (
                <div className={styles.inUse}>
                  <Button variant="default" size="sm" tabIndex={-1}>
                    {glyph(16)}
                    {previewName}
                  </Button>
                  <Button variant="outline" size="icon-sm" tabIndex={-1}>
                    {glyph(16)}
                  </Button>
                  <Badge variant="secondary">
                    {glyph(12)}
                    {upload ? "Upload" : selected.group.name}
                  </Badge>
                </div>
              )}
            </div>
          </div>
        </section>

        <aside className={styles.properties} aria-labelledby="icon-properties">
          <h2 id="icon-properties" className="sr-only">
            Properties
          </h2>
          <div className={styles.propertyGroup}>
            <h3 className={styles.label}>Appearance</h3>
            {setup.recolor && (
            <div className={styles.row}>
              <span>Color</span>
              <Popover
                onOpenChange={(open) => {
                  if (!open) dispatch({ type: "commit" });
                }}
              >
                <PopoverTrigger
                  disabled={Boolean(upload)}
                  render={
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label="Icon color"
                      className={styles.colorTrigger}
                    />
                  }
                >
                  <span
                    className={styles.swatchDot}
                    style={{ color: settings.color || undefined }}
                    aria-hidden="true"
                  />
                  <span className={styles.value}>
                    {settings.color ? settings.color.toUpperCase() : "Auto"}
                  </span>
                </PopoverTrigger>
                <PopoverPopup align="end" aria-label="Icon color" className="w-60">
                  <ColorPicker
                    value={settings.color || "#1F1F1F"}
                    onValueChange={(value) =>
                      dispatch({
                        type: "update",
                        field: "color",
                        change: { color: value },
                      })
                    }
                  >
                    <ColorPicker.Area className="aspect-[4/3]" />
                    <ColorPicker.Hue />
                    <ColorPicker.Input copyable />
                  </ColorPicker>
                  <div className={styles.presets}>
                    {colorPresets.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        aria-label={preset.name}
                        title={preset.name}
                        aria-pressed={settings.color === preset.value}
                        data-auto={preset.value ? undefined : ""}
                        style={{ color: preset.value || undefined }}
                        onClick={() =>
                          dispatch({
                            type: "update",
                            change: { color: preset.value },
                          })
                        }
                      />
                    ))}
                  </div>
                </PopoverPopup>
              </Popover>
            </div>
            )}
            {rangeFields
              .filter(({ field }) => hasStroke || field !== "stroke")
              .map((range) => {
              const { field, label, min, max } = range;
              const unit = "unit" in range ? range.unit : "";
              return (
                <Slider
                  key={field}
                  className={styles.slider}
                  size="small"
                  min={min}
                  max={max}
                  step={"step" in range ? range.step : 1}
                  value={settings[field]}
                  disabled={field === "stroke" && Boolean(upload)}
                  getAriaLabel={() => label}
                  onValueChange={(value) =>
                    dispatch({
                      type: "update",
                      field,
                      change: {
                        [field]: Array.isArray(value) ? value[0] : value,
                      },
                    })
                  }
                  onValueCommitted={() => dispatch({ type: "commit" })}
                >
                  <div className={styles.sliderHead}>
                    <span>{label}</span>
                    <SliderValue className={styles.value}>
                      {(formatted) => `${formatted[0]}${unit}`}
                    </SliderValue>
                  </div>
                </Slider>
              );
            })}
          </div>

          <div className={styles.propertyGroup}>
            <h3 className={styles.label}>Geometry</h3>
            {hasStroke && selected.asset.variant !== "sharp" && (
            <div className={styles.row}>
              <span>Corners</span>
              <ToggleGroup
                size="sm"
                aria-label="Stroke corners"
                disabled={Boolean(upload)}
                value={[settings.round ? "round" : "square"]}
                onValueChange={(value) => {
                  if (value[0])
                    dispatch({
                      type: "update",
                      change: { round: value[0] === "round" },
                    });
                }}
              >
                <Toggle value="round">Round</Toggle>
                <Toggle value="square">Square</Toggle>
              </ToggleGroup>
            </div>
            )}
            <div className={styles.row}>
              <span>Flip</span>
              <ToggleGroup
                size="sm"
                multiple
                aria-label="Flip axis"
                value={[
                  ...(settings.flipX ? ["x"] : []),
                  ...(settings.flipY ? ["y"] : []),
                ]}
                onValueChange={(value) =>
                  dispatch({
                    type: "update",
                    change: {
                      flipX: value.includes("x"),
                      flipY: value.includes("y"),
                    },
                  })
                }
              >
                <Toggle value="x">Horizontal</Toggle>
                <Toggle value="y">Vertical</Toggle>
              </ToggleGroup>
            </div>
            {!upload && relatedStyles.length > 1 && (
              <div className={styles.row}>
                <span>Style</span>
                <Select
                  items={relatedItems}
                  value={selectedName}
                  onValueChange={(value) => value && selectIcon(value)}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label="Icon style"
                    className={styles.rowSelect}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectPopup align="end">
                    {relatedItems.map(({ label, value }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              </div>
            )}
          </div>

          <div className={styles.propertyGroup}>
            <h3 className={styles.label}>Upload</h3>
            <input
              ref={fileRef}
              type="file"
              accept="image/svg+xml,image/png,image/jpeg"
              hidden
              onChange={(event) => {
                readUpload(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              className={styles.dropzone}
              data-dragging={dragging}
              onClick={() => fileRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                readUpload(event.dataTransfer.files[0]);
              }}
            >
              <Upload size={18} aria-hidden="true" />
              <span>Drop your own icon</span>
              <small>SVG, PNG or JPG, up to 5 MB</small>
            </button>
            {upload && (
              <Button
                variant="link"
                size="sm"
                className={styles.linkButton}
                onClick={() => selectIcon(selectedName)}
              >
                Remove upload
              </Button>
            )}
            {uploadStatus && (
              <p className={styles.empty} role="alert">
                {uploadStatus}
              </p>
            )}
          </div>
        </aside>
      </div>

      <Dialog open={codeOpen} onOpenChange={setCodeOpen}>
        <DialogPopup className={styles.dialog}>
          <AssetCodePanel
            collection={collection}
            match={selected}
            related={relatedStyles}
            getComponent={getComponent}
            onSelect={selectIcon}
            settings={settings}
            edited={Object.entries(defaults).some(
              ([key, value]) => settings[key as keyof Settings] !== value,
            )}
            strokes={hasStroke}
            size={size}
            svgMarkup={svgMarkup}
            onDownload={exportSvg}
            onReset={() => dispatch({ type: "reset" })}
          />
        </DialogPopup>
      </Dialog>
    </div>
  );
}

function ToolButton({
  label,
  pressed,
  children,
  ...props
}: React.ComponentProps<typeof Button> & {
  label: string;
  pressed?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className={styles.toolButton}
            aria-label={label}
            aria-pressed={pressed}
            {...props}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipPopup>{label}</TooltipPopup>
    </Tooltip>
  );
}


/**
 * The 24-unit grid icons are drawn on, with the standard keylines. Logos and
 * vectors get a plain 12-step artboard grid instead.
 */
function KeylineGrid({ keylines }: { keylines: boolean }) {
  const steps = keylines ? 24 : 12;
  const unit = 84 / steps;
  const at = (i: number) => 8 + i * unit;
  return (
    <svg
      className={styles.grid}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      {Array.from({ length: steps + 1 }, (_, i) => (
        <g key={i} className={i % (steps / 2) === 0 ? styles.major : undefined}>
          <line x1={at(i)} x2={at(i)} y1={8} y2={92} />
          <line y1={at(i)} y2={at(i)} x1={8} x2={92} />
        </g>
      ))}
      {keylines && (
        <>
          <circle className={styles.major} cx={50} cy={50} r={10 * unit} />
          <rect
            className={styles.major}
            x={at(3)}
            y={at(3)}
            width={18 * unit}
            height={18 * unit}
            rx={2 * unit}
          />
        </>
      )}
    </svg>
  );
}


function PreviewGlyph({
  Component,
  stroke,
  round,
  size,
}: {
  Component: AssetComponent;
  /** Omit for logos and vectors, which have no strokes to edit. */
  stroke?: number;
  round: boolean;
  /** Omit to draw into the 100-unit preview board. */
  size?: number;
}) {
  const placement = size ? { size } : { x: 8, y: 8, size: 84 };
  if (stroke === undefined) return <Component {...placement} />;
  return (
    <Component
      {...placement}
      strokeWidth={stroke}
      strokeLinecap={round ? "round" : "square"}
      strokeLinejoin={round ? "round" : "miter"}
    />
  );
}

function LibraryTiles({
  collection,
  tile,
  emptyMessage,
  onSearchAll,
  searchAllLabel,
  matches,
  selectedName,
  onSelect,
}: {
  collection: AssetCollection;
  tile: number;
  emptyMessage: string;
  onSearchAll?: () => void;
  searchAllLabel: string;
  matches: AssetMatch[];
  selectedName: string;
  onSelect: (name: string) => void;
}) {
  const [limit, setLimit] = useState(batchSize);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const visible = matches.slice(0, limit);
  const { getComponent, failedSourceKeys } = useAssetModules(collection, [
    ...new Set(visible.map(({ group }) => group.sourceKey)),
  ]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setLimit((current) => current + batchSize);
      },
      { root: scrollRef.current, rootMargin: "180px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [limit]);

  return (
    <div className={styles.libraryScroll} ref={scrollRef}>
      {failedSourceKeys.length > 0 && (
        <button
          type="button"
          className={styles.link}
          onClick={() => retryFailedAssetModules(collection, failedSourceKeys)}
        >
          Retry missing previews
        </button>
      )}
      {visible.length ? (
        <ul
          className={styles.tiles}
          aria-label="Icon results"
          style={{ "--tile": `${tile * 2}px` } as React.CSSProperties}
        >
          {visible.map(({ asset, group }) => (
            <li key={asset.exportName}>
              <button
                type="button"
                title={asset.exportName}
                aria-label={
                  asset.variant === "default"
                    ? asset.name
                    : `${asset.name}, ${formatVariant(asset.variant)}`
                }
                aria-pressed={selectedName === asset.exportName}
                onClick={() => onSelect(asset.exportName)}
              >
                <AssetGlyph
                  Component={getComponent(group.sourceKey, asset.exportName)}
                  collection={collection}
                  exportName={asset.exportName}
                  size={tile}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.emptyState}>
          <p role="status">{emptyMessage}</p>
          {onSearchAll && (
            <Button variant="secondary" size="sm" onClick={onSearchAll}>
              {searchAllLabel}
            </Button>
          )}
        </div>
      )}
      {limit < matches.length && (
        <div ref={sentinelRef} className={styles.sentinel} />
      )}
    </div>
  );
}
