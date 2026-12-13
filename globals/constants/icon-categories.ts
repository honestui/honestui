export interface IconCategorySummary {
  sourceKey: string;
  slug: string;
  name: string;
  count: number;
}

export type AssetCollection = "icons" | "logos" | "vectors";

export const ICON_CATEGORIES: IconCategorySummary[] = [
  { sourceKey: "align", slug: "align", name: "Align", count: 220 },
  { sourceKey: "animal", slug: "animal", name: "Animal", count: 170 },
  { sourceKey: "app", slug: "app", name: "App", count: 735 },
  { sourceKey: "arrows", slug: "arrows", name: "Arrows", count: 1581 },
  { sourceKey: "badge", slug: "badge", name: "Badge", count: 180 },
  { sourceKey: "book", slug: "book", name: "Book", count: 396 },
  { sourceKey: "brand", slug: "brand", name: "Brand", count: 1048 },
  { sourceKey: "building", slug: "building", name: "Building", count: 258 },
  { sourceKey: "business", slug: "business", name: "Business", count: 189 },
  { sourceKey: "calendar", slug: "calendar", name: "Calendar", count: 323 },
  { sourceKey: "chart", slug: "chart", name: "Chart", count: 230 },
  { sourceKey: "circle", slug: "circle", name: "Circle", count: 460 },
  { sourceKey: "clipboard", slug: "clipboard", name: "Clipboard", count: 175 },
  { sourceKey: "clock", slug: "clock", name: "Clock", count: 187 },
  { sourceKey: "cloud", slug: "cloud", name: "Cloud", count: 199 },
  { sourceKey: "code", slug: "code", name: "Code", count: 451 },
  { sourceKey: "commerce", slug: "commerce", name: "Commerce", count: 411 },
  {
    sourceKey: "communiccation",
    slug: "communication",
    name: "Communication",
    count: 158,
  },
  { sourceKey: "cursor", slug: "cursor", name: "Cursor", count: 108 },
  { sourceKey: "design", slug: "design", name: "Design", count: 1016 },
  { sourceKey: "device", slug: "device", name: "Device", count: 610 },
  { sourceKey: "document", slug: "document", name: "Document", count: 332 },
  { sourceKey: "education", slug: "education", name: "Education", count: 84 },
  { sourceKey: "emoji", slug: "emoji", name: "Emoji", count: 190 },
  { sourceKey: "file", slug: "file", name: "File", count: 750 },
  { sourceKey: "finance", slug: "finance", name: "Finance", count: 1065 },
  { sourceKey: "folder", slug: "folder", name: "Folder", count: 358 },
  { sourceKey: "food", slug: "food", name: "Food", count: 363 },
  { sourceKey: "gender", slug: "gender", name: "Gender", count: 171 },
  { sourceKey: "hand", slug: "hand", name: "Hand", count: 398 },
  { sourceKey: "health", slug: "health", name: "Health", count: 312 },
  { sourceKey: "home", slug: "home", name: "Home", count: 787 },
  { sourceKey: "interface", slug: "interface", name: "Interface", count: 843 },
  { sourceKey: "layout", slug: "layout", name: "Layout", count: 769 },
  { sourceKey: "list", slug: "list", name: "List", count: 209 },
  { sourceKey: "mail", slug: "mail", name: "Mail", count: 108 },
  { sourceKey: "math", slug: "math", name: "Math", count: 195 },
  { sourceKey: "message", slug: "message", name: "Message", count: 638 },
  { sourceKey: "misc", slug: "misc", name: "Misc", count: 68 },
  { sourceKey: "monitor", slug: "monitor", name: "Monitor", count: 158 },
  { sourceKey: "multimedia", slug: "multimedia", name: "Multimedia", count: 1092 },
  { sourceKey: "nature", slug: "nature", name: "Nature", count: 120 },
  { sourceKey: "navigation", slug: "navigation", name: "Navigation", count: 467 },
  { sourceKey: "network", slug: "network", name: "Network", count: 167 },
  { sourceKey: "notification", slug: "notification", name: "Notification", count: 169 },
  { sourceKey: "others", slug: "others", name: "Others", count: 5527 },
  { sourceKey: "panel", slug: "panel", name: "Panel", count: 210 },
  { sourceKey: "scan", slug: "scan", name: "Scan", count: 85 },
  { sourceKey: "security", slug: "security", name: "Security", count: 267 },
  { sourceKey: "shapes", slug: "shapes", name: "Shapes", count: 38 },
  { sourceKey: "shield", slug: "shield", name: "Shield", count: 118 },
  { sourceKey: "square", slug: "square", name: "Square", count: 747 },
  { sourceKey: "support", slug: "support", name: "Support", count: 236 },
  { sourceKey: "table", slug: "table", name: "Table", count: 80 },
  { sourceKey: "text", slug: "text", name: "Text", count: 686 },
  { sourceKey: "time", slug: "time", name: "Time", count: 50 },
  { sourceKey: "transport", slug: "transport", name: "Transport", count: 277 },
  { sourceKey: "user", slug: "user", name: "User", count: 427 },
  { sourceKey: "weather", slug: "weather", name: "Weather", count: 294 },
  { sourceKey: "zodiac", slug: "zodiac", name: "Zodiac", count: 130 },
];

export const ICON_COUNT = ICON_CATEGORIES.reduce((total, category) => total + category.count, 0);

export const LOGO_CATEGORIES: IconCategorySummary[] = [
  { sourceKey: "adobe", slug: "adobe", name: "Adobe", count: 12 },
  { sourceKey: "ai", slug: "ai", name: "AI", count: 26 },
  { sourceKey: "browser", slug: "browser", name: "Browser", count: 12 },
  { sourceKey: "cards", slug: "cards", name: "Cards", count: 25 },
  { sourceKey: "cms", slug: "cms", name: "CMS", count: 10 },
  { sourceKey: "crypto", slug: "crypto", name: "Crypto", count: 15 },
  { sourceKey: "database", slug: "database", name: "Database", count: 14 },
  { sourceKey: "design", slug: "design", name: "Design", count: 10 },
  { sourceKey: "devtool", slug: "devtool", name: "Developer Tools", count: 10 },
  { sourceKey: "flags", slug: "flags", name: "Flags", count: 227 },
  { sourceKey: "framework", slug: "framework", name: "Frameworks", count: 36 },
  { sourceKey: "google", slug: "google", name: "Google", count: 39 },
  { sourceKey: "language", slug: "language", name: "Languages", count: 25 },
  { sourceKey: "library", slug: "library", name: "Libraries", count: 45 },
  { sourceKey: "music", slug: "music", name: "Music", count: 3 },
  { sourceKey: "payment", slug: "payment", name: "Payment", count: 5 },
  { sourceKey: "social", slug: "social", name: "Social", count: 18 },
  { sourceKey: "software", slug: "software", name: "Software", count: 31 },
  { sourceKey: "sports", slug: "sports", name: "Sports", count: 1 },
  { sourceKey: "stickers", slug: "stickers", name: "Stickers", count: 1 },
];

export const VECTOR_CATEGORIES: IconCategorySummary[] = [
  { sourceKey: "abstract", slug: "abstract", name: "Abstract", count: 229 },
  { sourceKey: "arrows", slug: "arrows", name: "Arrows", count: 74 },
  { sourceKey: "busts", slug: "busts", name: "Busts", count: 105 },
  { sourceKey: "ellipse", slug: "ellipse", name: "Ellipse", count: 12 },
  { sourceKey: "flower", slug: "flower", name: "Flowers", count: 16 },
  { sourceKey: "geometric", slug: "geometric", name: "Geometric", count: 96 },
  { sourceKey: "misc", slug: "misc", name: "Misc", count: 11 },
  { sourceKey: "moon", slug: "moon", name: "Moon", count: 15 },
  { sourceKey: "number", slug: "number", name: "Numbers", count: 10 },
  { sourceKey: "organic", slug: "organic", name: "Organic", count: 97 },
  { sourceKey: "polygon", slug: "polygon", name: "Polygons", count: 8 },
  { sourceKey: "rectangle", slug: "rectangle", name: "Rectangles", count: 9 },
  { sourceKey: "scribble", slug: "scribble", name: "Scribbles", count: 150 },
  { sourceKey: "sitting", slug: "sitting", name: "Sitting People", count: 18 },
  { sourceKey: "standing", slug: "standing", name: "Standing People", count: 30 },
  { sourceKey: "stars", slug: "stars", name: "Stars", count: 13 },
  { sourceKey: "triangle", slug: "triangle", name: "Triangles", count: 14 },
  { sourceKey: "wheel", slug: "wheel", name: "Wheels", count: 7 },
];

export const ASSET_CATEGORIES: Record<AssetCollection, IconCategorySummary[]> = {
  icons: ICON_CATEGORIES,
  logos: LOGO_CATEGORIES,
  vectors: VECTOR_CATEGORIES,
};

export const ASSET_COUNTS: Record<AssetCollection, number> = {
  icons: ICON_COUNT,
  logos: LOGO_CATEGORIES.reduce((total, category) => total + category.count, 0),
  vectors: VECTOR_CATEGORIES.reduce((total, category) => total + category.count, 0),
};

export function getIconCategorySummary(slug: string) {
  return ICON_CATEGORIES.find((category) => category.slug === slug);
}

export function getAssetCategorySummary(collection: AssetCollection, slug: string) {
  return ASSET_CATEGORIES[collection].find((category) => category.slug === slug);
}
