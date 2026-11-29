export type ProjectId = "tea" | "book" | "record" | "oil" | "matches" | "soap";
export type Trade = "Packaging" | "Books" | "Records" | "Identity";

export type Variant = {
  name: string;
  /** The inks, or glazes, or bodies, this one is made with. The art is drawn from these. */
  inks: { name: string; hex: string }[];
  /** The page takes this color while the piece is in view. */
  backdrop: { light: string; dark: string };
};

export type Project = {
  id: ProjectId;
  client: string;
  /** What we made. */
  made: string;
  trade: Trade;
  year: number;
  weeks: number;
  line: string;
  story: string[];
  /** What the variants are called, such as "Tea" or "Title". */
  kind: string;
  variants: Variant[];
  /** The control that opens the piece. */
  open: string;
  close: string;
  flat: string;
  specs: { name: string; value: string }[];
  team: string;
};

export const PROJECTS: Project[] = [
  {
    id: "tea",
    client: "Tansy",
    made: "Tea tins",
    trade: "Packaging",
    year: 2026,
    weeks: 11,
    line: "Three teas, told apart by the height of the sun.",
    story: [
      "Tansy blends one tea for each part of the day. Their old tins had the name of the leaf on the front, which most people could not tell apart.",
      "We took the words off the front and put the sky on it. The hills run all the way round, so a row of tins on a shelf makes one landscape.",
    ],
    kind: "Tea",
    variants: [
      {
        name: "Morning",
        inks: [
          { name: "First light", hex: "#f2c14e" },
          { name: "Ember", hex: "#e4572e" },
          { name: "Hedge", hex: "#1f4a38" },
          { name: "Milk", hex: "#fbf3e0" },
        ],
        backdrop: { light: "#dfe5d3", dark: "#141c16" },
      },
      {
        name: "Noon",
        inks: [
          { name: "Clear", hex: "#9cc9d6" },
          { name: "Yolk", hex: "#f6b73c" },
          { name: "Meadow", hex: "#2c6e4f" },
          { name: "Milk", hex: "#fbf3e0" },
        ],
        backdrop: { light: "#efe6cf", dark: "#1c1911" },
      },
      {
        name: "Night",
        inks: [
          { name: "Dusk", hex: "#2b3a67" },
          { name: "Moon", hex: "#f4e6c3" },
          { name: "Shade", hex: "#131b33" },
          { name: "Milk", hex: "#fbf3e0" },
        ],
        backdrop: { light: "#d9dced", dark: "#12141f" },
      },
    ],
    open: "Lift the lid",
    close: "Close the tin",
    flat: "The wrap, laid flat",
    specs: [
      { name: "Body", value: "Tinplate, 0.23 mm" },
      { name: "Print", value: "Four spot inks, matte varnish" },
      { name: "Size", value: "84 mm across, 118 mm tall" },
      { name: "Made in", value: "Aalst, 14 km from the studio" },
    ],
    team: "Noor, Wout, and Ilse",
  },
  {
    id: "book",
    client: "Night Ferry Press",
    made: "A series of novels",
    trade: "Books",
    year: 2025,
    weeks: 14,
    line: "Every cover is the same sea at a different hour.",
    story: [
      "Night Ferry translates novels set on coasts. They publish three a year, and wanted readers to know one from across a shop.",
      "Each cover is built from the same horizon and the same nine bars of light. Only the hour changes, so the next book is already half designed.",
    ],
    kind: "Title",
    variants: [
      {
        name: "The Salt Road",
        inks: [
          { name: "Deep water", hex: "#12355b" },
          { name: "Lamp", hex: "#f6c667" },
          { name: "Swell", hex: "#2f6690" },
          { name: "Foam", hex: "#f5efe1" },
        ],
        backdrop: { light: "#f0dcc8", dark: "#1d1611" },
      },
      {
        name: "A Winter Crossing",
        inks: [
          { name: "Slate", hex: "#b9c6cf" },
          { name: "Low sun", hex: "#e2542d" },
          { name: "Ice", hex: "#8aa0ad" },
          { name: "Ink", hex: "#17232b" },
        ],
        backdrop: { light: "#e6e2dc", dark: "#171717" },
      },
      {
        name: "Harbour Lights",
        inks: [
          { name: "Wine", hex: "#5b1a35" },
          { name: "Blush", hex: "#f2a7a0" },
          { name: "Plum", hex: "#86304f" },
          { name: "Foam", hex: "#f8ebe2" },
        ],
        backdrop: { light: "#e9d8db", dark: "#1d1216" },
      },
    ],
    open: "Open the cover",
    close: "Close the cover",
    flat: "The cover, laid flat",
    specs: [
      { name: "Cover", value: "Uncoated board, 300 g" },
      { name: "Text", value: "Munken cream, 90 g, sewn" },
      { name: "Size", value: "129 × 198 mm" },
      { name: "Made in", value: "Bruges" },
    ],
    team: "Ilse and Marek",
  },
  {
    id: "record",
    client: "Low Tide",
    made: "Record sleeves",
    trade: "Records",
    year: 2026,
    weeks: 6,
    line: "Two sets of rings that only meet on paper.",
    story: [
      "Low Tide record the same piece in two rooms and press both takes on one side. We drew each room as a set of rings and printed one over the other.",
      "Where they cross, the eye makes a third pattern that nobody drew. The distance between the centers is the distance between the microphones.",
    ],
    kind: "Record",
    variants: [
      {
        name: "Two Rooms",
        inks: [
          { name: "Paper", hex: "#f3efe6" },
          { name: "Blue", hex: "#1f3fd6" },
          { name: "Coral", hex: "#ff5a3c" },
          { name: "Black", hex: "#141414" },
        ],
        backdrop: { light: "#d6dde9", dark: "#12151c" },
      },
      {
        name: "Stairwell",
        inks: [
          { name: "Moss", hex: "#20362b" },
          { name: "Mint", hex: "#a6e3bf" },
          { name: "Lime", hex: "#e3f26b" },
          { name: "Mint", hex: "#e9f7ee" },
        ],
        backdrop: { light: "#dde6dc", dark: "#111914" },
      },
      {
        name: "Far Wall",
        inks: [
          { name: "Apricot", hex: "#f6b48a" },
          { name: "Oxblood", hex: "#7a1f2b" },
          { name: "Ink", hex: "#2a1f52" },
          { name: "Oxblood", hex: "#4a121b" },
        ],
        backdrop: { light: "#f0dfd3", dark: "#1d1512" },
      },
    ],
    open: "Slide out the record",
    close: "Put the record back",
    flat: "The sleeve, laid flat",
    specs: [
      { name: "Sleeve", value: "Reverse board, 350 g" },
      { name: "Print", value: "Two spot inks, overprinted" },
      { name: "Size", value: "315 mm square" },
      { name: "Made in", value: "Ghent" },
    ],
    team: "Marek and Noor",
  },
  {
    id: "oil",
    client: "Monte Lido",
    made: "Olive oil bottles",
    trade: "Packaging",
    year: 2025,
    weeks: 16,
    line: "A bottle meant to be refilled, so it carries no date.",
    story: [
      "Monte Lido press three times in a season and sell the oil by the liter. The bottle is kept for years, and the oil in it is not.",
      "The glaze says which harvest the bottle is for. Everything that changes is on a paper tag at the neck, which comes off with the first pour.",
    ],
    kind: "Harvest",
    variants: [
      {
        name: "Early",
        inks: [
          { name: "Chalk glaze", hex: "#f1eee4" },
          { name: "Leaf", hex: "#4d6b3c" },
          { name: "Green olive", hex: "#a3b14b" },
          { name: "Bark", hex: "#2d3326" },
        ],
        backdrop: { light: "#d3dcc4", dark: "#151a10" },
      },
      {
        name: "Middle",
        inks: [
          { name: "Sage glaze", hex: "#7f9a7a" },
          { name: "Chalk", hex: "#f1eee4" },
          { name: "Turning olive", hex: "#d7c26a" },
          { name: "Chalk", hex: "#f6f3ea" },
        ],
        backdrop: { light: "#efe7d4", dark: "#1a1812" },
      },
      {
        name: "Late",
        inks: [
          { name: "Night glaze", hex: "#2c2a3a" },
          { name: "Lilac", hex: "#c9bfe0" },
          { name: "Black olive", hex: "#8a6fb0" },
          { name: "Lilac", hex: "#e6dff2" },
        ],
        backdrop: { light: "#dfd9e6", dark: "#16141c" },
      },
    ],
    open: "Lift the stopper",
    close: "Put the stopper back",
    flat: "The transfer, laid flat",
    specs: [
      { name: "Body", value: "Stoneware, glazed inside and out" },
      { name: "Print", value: "Fired transfer, three colors" },
      { name: "Holds", value: "500 ml" },
      { name: "Made in", value: "Caldas da Rainha" },
    ],
    team: "Wout and Saar",
  },
  {
    id: "matches",
    client: "Hotel Merel",
    made: "Matchboxes",
    trade: "Identity",
    year: 2026,
    weeks: 8,
    line: "One blackbird, at home in every room.",
    story: [
      "Merel is Flemish for blackbird, and the hotel had used nine different drawings of one. We made a tenth, from two circles and a square, that anybody on the staff can draw.",
      "It sits on the matchbox, the key tag, and the bill. Each room has its color, so a box left in a coat says where the night was spent.",
    ],
    kind: "Room",
    variants: [
      {
        name: "Bar",
        inks: [
          { name: "Signal", hex: "#d93a24" },
          { name: "Blackbird", hex: "#141313" },
          { name: "Beak", hex: "#f7b718" },
          { name: "Paper", hex: "#f6eddd" },
        ],
        backdrop: { light: "#ecd9ce", dark: "#1e1411" },
      },
      {
        name: "Terrace",
        inks: [
          { name: "Afternoon", hex: "#8ec5dd" },
          { name: "Blackbird", hex: "#16202b" },
          { name: "Beak", hex: "#f2812c" },
          { name: "Paper", hex: "#fdf6e8" },
        ],
        backdrop: { light: "#f1e3cd", dark: "#1b1711" },
      },
      {
        name: "Library",
        inks: [
          { name: "Baize", hex: "#1d5a46" },
          { name: "Blackbird", hex: "#0c1a16" },
          { name: "Beak", hex: "#f0c24b" },
          { name: "Paper", hex: "#f2ebd9" },
        ],
        backdrop: { light: "#dae4da", dark: "#111a16" },
      },
    ],
    open: "Slide it open",
    close: "Slide it shut",
    flat: "The sleeve, laid flat",
    specs: [
      { name: "Board", value: "Solid bleached, 280 g" },
      { name: "Print", value: "Three spot inks" },
      { name: "Holds", value: "18 long matches" },
      { name: "Made in", value: "Geraardsbergen" },
    ],
    team: "Saar, Noor, and Marek",
  },
  {
    id: "soap",
    client: "Pumice",
    made: "Soap and its wrapper",
    trade: "Packaging",
    year: 2024,
    weeks: 9,
    line: "A wrapper with nothing to peel, tear, or throw.",
    story: [
      "Pumice sold soap in a box, inside a film, inside another box. We asked what each layer was for, and kept the one that had an answer.",
      "The band holds the price and slides off in one piece. Its dots are the recipe: each ring is one ingredient, sized by its share of the bar.",
    ],
    kind: "Bar",
    variants: [
      {
        name: "Salt",
        inks: [
          { name: "Salt bar", hex: "#efebe3" },
          { name: "Tide", hex: "#2b5f75" },
          { name: "Paper", hex: "#f9f7f1" },
        ],
        backdrop: { light: "#c9d8dc", dark: "#10181b" },
      },
      {
        name: "Clay",
        inks: [
          { name: "Clay bar", hex: "#c98467" },
          { name: "Rust", hex: "#8c3b22" },
          { name: "Paper", hex: "#fbf1e7" },
        ],
        backdrop: { light: "#e4d6c9", dark: "#1c1511" },
      },
      {
        name: "Charcoal",
        inks: [
          { name: "Charcoal bar", hex: "#3b3c3f" },
          { name: "Soot", hex: "#1c1d1f" },
          { name: "Paper", hex: "#ecebe8" },
        ],
        backdrop: { light: "#dcdad6", dark: "#171717" },
      },
    ],
    open: "Slide off the band",
    close: "Put the band back",
    flat: "The band, laid flat",
    specs: [
      { name: "Bar", value: "Cold process, cured six weeks" },
      { name: "Band", value: "Recycled board, 240 g, no glue" },
      { name: "Size", value: "62 × 92 × 28 mm" },
      { name: "Made in", value: "Ostend" },
    ],
    team: "Wout and Ilse",
  },
];

export const INDEX = new Map(PROJECTS.map((project, index) => [project.id as string, index]));
