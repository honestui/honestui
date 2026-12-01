"use client";

import {
  ArrowRight, Bell, BookOpen, Calendar, CircleCheck, CreditCard, Database, Download, FileText, Globe, Heart, House,
  Inbox, Layers, Lock, Mail, MessageSquare, Mic, Monitor, Package, Palette, Paperclip, Pencil, Play, Rocket, Search,
  Settings, ShieldCheck, Smartphone, Sparkles, Star, Sun, Terminal, TrendingUp, Trophy, Truck, User, Users, Wrench, Zap,
} from "honestui/icons";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import styles from "@/components/docs/start/start.module.css";
import { Choice, Stage } from "@/components/docs/theme/stage";
import { useConfig } from "@/hooks/use-config";

type Tile = { name: string; href: string; image: string };

const title = (slug: string) => slug.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");
const tiles = (section: string, slugs: string) =>
  slugs.split(" ").map((slug): Tile => ({
    name: title(slug),
    href: `/docs/${section}/${slug}${section === "charts" ? "/static" : ""}`,
    image: `/docs-previews/${section}-${slug}`,
  }));
const block = (name: string, page: string, file: string): Tile => ({
  name,
  href: `/docs/marketing/${page}`,
  image: `/marketing/previews/${file}`,
});

type Collection = { value: string; label: string; href: string; more: string; react?: boolean; text: string; tiles?: Tile[] };

const MIX = "shaders-liquid-metal components-calendar charts-sankey-chart ai-voice-orb animated-card-stack product-schedule-builder charts-area-chart components-color-picker shaders-mesh-gradient shaders-fluted-glass charts-treemap components-kanban-list";

const COLLECTIONS: Collection[] = [
  {
    value: "all", label: "All", href: "/docs/component-guide", more: "Browse components",
    text: "Parts for websites and apps.",
    tiles: MIX.split(" ").map((item) => {
      const at = item.indexOf("-");
      return tiles(item.slice(0, at), item.slice(at + 1))[0];
    }),
  },
  {
    value: "components", label: "Components", href: "/docs/component-guide", more: "All components",
    text: "Buttons, forms, menus, and dialogs.",
    tiles: tiles("components", "calendar button select slider kanban-list tabs color-picker command switch"),
  },
  {
    value: "charts", label: "Charts", href: "/docs/charts", more: "All charts",
    text: "Data, including what is missing from it.",
    tiles: tiles("charts", "area-chart bar-chart sankey-chart pie-chart radar-chart heatmap gauge-chart line-chart treemap"),
  },
  {
    value: "ai", label: "AI", href: "/docs/ai", more: "All AI components", react: true,
    text: "Chat, agent activity, approvals, and voice.",
    tiles: tiles("ai", "chat-thread approval-card voice-orb plan prompt-bar tool-chips trace-waterfall flowchart insight-cards"),
  },
  {
    value: "product", label: "Product", href: "/docs/product", more: "All product components", react: true,
    text: "Whole features, such as tables and uploads.",
    tiles: tiles("product", "data-table file-upload filter-bar permission-matrix onboarding-checklist query-builder audit-log schedule-builder secret-row"),
  },
  {
    value: "marketing", label: "Marketing", href: "/docs/marketing", more: "All sections", react: true,
    text: "Sections for a website.",
    tiles: [
      block("Heroes", "heroes", "hero-split-product"),
      block("Pricing", "pricing", "pricing-three-plans"),
      block("Features", "features", "features-asymmetric-grid"),
      block("Testimonials", "testimonials", "testimonials-editorial-grid"),
      block("Footers", "footers", "footer-directory"),
      block("FAQs", "faqs", "faq-split"),
      block("Calls to action", "ctas", "cta-contained-panel"),
      block("Contact", "contact", "contact-split-form"),
      block("Logos", "logos", "logos-divided-grid"),
    ],
  },
  {
    value: "animated", label: "Animated", href: "/docs/animated", more: "All animated components", react: true,
    text: "Motion that shows what changed.",
    tiles: tiles("animated", "card-stack dock tilt-card orbiting-circles magnetic confetti marquee status-pill number-ticker"),
  },
  {
    value: "shaders", label: "Shaders", href: "/docs/shaders", more: "All shaders",
    text: "Moving backgrounds and visual effects.",
    tiles: tiles("shaders", "liquid-metal mesh-gradient dotted-globe fluted-glass halftone silk metaballs aurora dither-wave"),
  },
  { value: "icons", label: "Icons", href: "/docs/icons", more: "All icons", text: "Symbols, brand marks, and illustrations." },
];

const ICONS = [
  House, Search, Bell, Calendar, Mail, User, Settings, Star, Heart, Globe, Lock, Zap, Inbox, Layers, Package, Palette,
  Rocket, Sparkles, Terminal, Truck, Trophy, Wrench, Sun, Mic, Play, Pencil, Paperclip, Monitor, Smartphone,
  ShieldCheck, CreditCard, CircleCheck, Database, Download, FileText, BookOpen, MessageSquare, TrendingUp, Users, ArrowRight,
];

/** Everything in the library, a collection at a time. Every picture is its page. */
export function CollectionWall() {
  const react = useConfig((state) => state.docsFramework === "react");
  const [value, setValue] = useState("all");
  const shown = COLLECTIONS.filter((item) => react || !item.react);
  const collection = shown.find((item) => item.value === value) ?? shown[0];

  return (
    <Stage
      controls={<div className={styles.tight}><Choice label="Collection" onChange={setValue} options={shown} value={collection.value} /></div>}
      label="What is included"
    >
      {collection.tiles ? (
        <ul className={styles.wall} key={collection.value}>
          {collection.tiles.filter(({ href }) => react || !/\/(ai|product|animated)\//.test(href)).slice(0, 9).map((tile, index) => (
            <li key={tile.href + tile.image} style={{ "--i": index } as React.CSSProperties}>
              <Link href={tile.href}>
                <Image alt="" className="dark:hidden" height={300} loading="eager" src={`${tile.image}${collection.value === "marketing" ? "-light" : ""}.webp`} unoptimized width={480} />
                <Image alt="" className="hidden dark:block" height={300} src={`${tile.image}-dark.webp`} unoptimized width={480} />
                <span>{tile.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div aria-hidden="true" className={styles.glyphs} key={collection.value}>
          {ICONS.map((Icon, index) => (
            <span key={index} style={{ "--i": index } as React.CSSProperties}>
              <Icon size={24} />
            </span>
          ))}
        </div>
      )}
      <div className={styles.bar}>
        <p aria-live="polite">{collection.text}</p>
        <Link className={styles.go} href={collection.href}>
          {collection.more}
          <ArrowRight aria-hidden="true" size={15} />
        </Link>
      </div>
    </Stage>
  );
}
