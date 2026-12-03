"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import landing from "@/components/landing/landing.module.css";

/**
 * Made-up brands, to show the same rebuilt screen in someone else's colors,
 * corners and type. Honest's color is the page's own accent; `hex` is what the
 * code beside the headline prints for it.
 */
export const BRANDS = [
  {
    value: "honest",
    label: "Honest",
    name: "Honest Outfitters",
    mark: "H",
    brand: "var(--sea)",
    hex: "#2563ff",
    on: "var(--on-sea)",
    radius: "10px",
    type: "sans",
  },
  {
    value: "fern",
    label: "Fern",
    name: "Fern Supply",
    mark: "F",
    brand: "#1d6b45",
    hex: "#1d6b45",
    on: "#fff",
    radius: "18px",
    type: "sans",
  },
  {
    value: "kiln",
    label: "Kiln",
    name: "Kiln & Co.",
    mark: "K",
    brand: "#b4400e",
    hex: "#b4400e",
    on: "#fff",
    radius: "2px",
    type: "sans",
  },
  {
    value: "atlas",
    label: "Atlas",
    name: "ATLAS/GEAR",
    mark: "A",
    brand: "#a21caf",
    hex: "#a21caf",
    on: "#fff",
    radius: "6px",
    type: "mono",
  },
] as const;

export type BrandValue = (typeof BRANDS)[number]["value"];
export type BrandInfo = (typeof BRANDS)[number];

const Context = createContext<{
  brand: BrandInfo;
  next: BrandInfo;
  setBrand: (value: BrandValue) => void;
} | null>(null);

export function useBrand() {
  const value = useContext(Context);
  if (!value) throw new Error("useBrand must be used inside <BrandScope>");
  return value;
}

/** Holds the example brand for the whole page and exposes it as custom properties. */
export function BrandScope({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const [value, setValue] = useState<BrandValue>("honest");
  const context = useMemo(() => {
    const index = Math.max(
      BRANDS.findIndex((item) => item.value === value),
      0,
    );
    return {
      brand: BRANDS[index],
      next: BRANDS[(index + 1) % BRANDS.length],
      setBrand: setValue,
    };
  }, [value]);
  const { brand } = context;

  return (
    <Context.Provider value={context}>
      <div
        className={className}
        data-brand={brand.value}
        data-brand-type={brand.type}
        style={
          {
            "--brand": brand.brand,
            "--brand-on": brand.on,
            "--brand-radius": brand.radius,
          } as CSSProperties
        }
      >
        {children}
      </div>
    </Context.Provider>
  );
}

/** The same choice as the landing page's theme chips, under the screens. */
export function BrandChips({ name }: { name: string }) {
  const { brand, setBrand } = useBrand();

  return (
    <fieldset className={landing.choice}>
      <legend>Rebuild it as</legend>
      <div>
        {BRANDS.map((item) => (
          <label
            data-checked={brand.value === item.value || undefined}
            key={item.value}
          >
            <input
              checked={brand.value === item.value}
              className="sr-only"
              name={name}
              onChange={() => setBrand(item.value)}
              type="radio"
              value={item.value}
            />
            <span
              aria-hidden="true"
              className={landing.swatch}
              style={{ background: item.brand }}
            />
            {item.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
