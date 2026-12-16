import { art, type Picture } from "../shared/media";

export type Board = {
  title: string;
  images: Picture[];
  palette: string[];
  note: string;
  short: string;
  headline: string;
};

export const boards = {
  casa: {
    title: "Casa da Vila",
    images: [art.cover, art.arches, art.forms],
    palette: ["#EDE3CD", "#CFBA9A", "#B35D39", "#8E3422", "#36423E"],
    note: "I’d echo the courtyard arches in the lettering. For print, pair terracotta book cloth with gold foil and warm, uncoated paper.",
    short: "Pair an arched wordmark with terracotta cloth and warm ivory paper.",
    headline: "A house for slow mornings.",
  },
  passage: {
    title: "Passage",
    images: [art.rail, art.cabin, art.night],
    palette: ["#D4D7BD", "#96AA73", "#325A49", "#102E2B", "#B63424"],
    note: "Let the train’s red stripe carry through the whole issue. Repeat it on route maps and chapter dividers, with deep forest greens in the photography.",
    short: "Use a red route line to connect the forest photographs and maps.",
    headline: "Through the Alps, the long way.",
  },
  lumen: {
    title: "Lumen",
    images: [art.glass, art.prism, art.folds],
    palette: ["#E8EAF0", "#93C2D4", "#3558CE", "#172C6B", "#D88225"],
    note: "Shoot the glass in direct light and let its shadow become the graphic element. Keep the backgrounds cool so a single amber detail catches the eye.",
    short: "Use the shadows of the glass as graphics against a cool blue background.",
    headline: "Light takes shape.",
  },
  coast: {
    title: "West coast",
    images: [art.sea, art.ink, art.concrete],
    palette: ["#E0DBD0", "#96ADBB", "#315970", "#122732", "#A43B17"],
    note: "Open the series with the water in close-up. Pull back to a quiet horizon, then close on a single figure to give the coastline a sense of scale.",
    short: "Move from a close-up of water to a wide view with a single figure.",
    headline: "At the water’s edge.",
  },
} satisfies Record<string, Board>;

export type Project = keyof typeof boards;
export type Reply = { text: string; board?: Project; palette?: Project; stopped?: boolean };
export type Exchange = {
  question: string;
  files?: File[];
  reply: Reply;
  feedback?: "up" | "down" | null;
};
export type Conversation = {
  id: string;
  name: string;
  project: Project;
  pinned: boolean;
  earlier: boolean;
  responding?: boolean;
  exchanges: Exchange[];
};

function seed(
  id: string,
  name: string,
  project: Project,
  question: string,
  reply: Reply,
  pinned = false,
  earlier = false,
): Conversation {
  return { id, name, project, pinned, earlier, exchanges: [{ question, reply }] };
}

export const history = [
  seed(
    "casa",
    "Casa da Vila identity",
    "casa",
    "Any ideas for the Casa da Vila cover?",
    { text: boards.casa.note, board: "casa", palette: "casa" },
    true,
  ),
  seed(
    "passage",
    "Passage magazine",
    "passage",
    "Can we tie the travel photos together?",
    { text: boards.passage.note, board: "passage", palette: "passage" },
    true,
  ),
  seed("glass", "Lumen art direction", "lumen", "Sketch a direction for the glass collection.", {
    text: boards.lumen.note,
    board: "lumen",
  }),
  seed("palette", "Coastal color palette", "coast", "Pull five colors for the coastal series.", {
    text: "Start with slate blue and chalk. Reserve the rust for small details, like page numbers and the spine.",
    palette: "coast",
  }),
  seed("letter", "A note to the printers", "casa", "Write a short note asking for a cloth sample.", {
    text: "Hi Jo,\n\nCould you send a swatch of the terracotta linen and a test of the gold foil on it? We’d like to see how the fine lines hold up before we confirm the cover.\n\nThanks,\nLena",
  }),
  seed(
    "route",
    "Winter issue headlines",
    "passage",
    "Give me a headline for the train story.",
    { text: boards.passage.headline },
    false,
    true,
  ),
  seed(
    "shoot",
    "Studio shot list",
    "lumen",
    "How should we photograph the new pieces?",
    {
      text: "1. Photograph each piece alone, with light from the side.\n2. Place the amber and blue glass together so the shadows overlap.\n3. Finish with a close detail of the polished rim.",
    },
    false,
    true,
  ),
  seed(
    "coast",
    "Exhibition sequence",
    "coast",
    "Choose the order of the exhibition prints.",
    { text: boards.coast.note, board: "coast" },
    false,
    true,
  ),
  seed(
    "type",
    "Lettering references",
    "casa",
    "Which details should inform the lettering?",
    {
      text: "Start with the arches. Draw the shoulders of the lowercase letters to match that curve, then test a small foil stamp on the book cloth.",
    },
    false,
    true,
  ),
];

export function projectFor(text: string, fallback: Project): Project {
  if (/lumen|glass|prism|cobalt/i.test(text)) return "lumen";
  if (/passage|train|rail|alps|magazine|mountain/i.test(text)) return "passage";
  if (/coast|sea\b|ocean|water/i.test(text)) return "coast";
  if (/casa|terracotta|villa|house/i.test(text)) return "casa";
  return fallback;
}

// Local sample responses keep the example usable offline. Uploaded text never leaves the tab.
export async function respond(
  question: string,
  files: File[],
  project: Project,
  brief: boolean,
  alternate: boolean,
): Promise<Reply> {
  const board = boards[project];
  if (files.length) {
    const lines = await Promise.all(
      files.map(async (file) => {
        const content = (await file.slice(0, 64_000).text()).trim();
        const firstLine = content.split(/\n+/).find((line) => line.trim()) ?? "";
        return content
          ? `${file.name} — “${firstLine.slice(0, brief ? 80 : 220)}${firstLine.length > (brief ? 80 : 220) ? "…" : ""}”`
          : `${file.name} is empty.`;
      }),
    );
    return {
      text: `Opening lines from your ${files.length === 1 ? "file" : "files"}\n\n${lines.join("\n\n")}`,
    };
  }
  if (/^(hi|hey|hello|test|help)\b|what can you/i.test(question))
    return {
      text: "I’m Mira, a sample studio assistant. Try asking for a moodboard, a headline or a color palette for Casa da Vila, Lumen, Passage or West Coast.",
    };
  if (/palette|colo[u]?r|hex/i.test(question))
    return {
      text: brief
        ? board.title + " colors"
        : `For ${board.title}, I’d use ${board.palette[0]} for the background and ${board.palette[3]} for the strongest accent. Select any swatch to copy its hex value.`,
      palette: project,
    };
  if (/title|headline|tagline|caption|copy/i.test(question))
    return {
      text:
        board.headline +
        (brief
          ? ""
          : `\n\nI’d use this as the opening line for ${board.title}, with a single full-page photograph opposite.`),
    };
  if (/email|note|client/i.test(question))
    return {
      text: `Hi,\n\nHere’s the direction I’d like to try for ${board.title}. ${board.short} Could we review the first proof together on Friday?\n\nLena`,
    };
  if (/short|condense|summari[sz]e/i.test(question)) return { text: board.short };
  if (/plan|next|checklist|tasks|steps/i.test(question))
    return {
      text: `1. Confirm the direction for ${board.title}.\n2. ${board.short}\n3. Print a small proof to check the colors in daylight.`,
    };
  if (
    /mood|direction|visual|image|photo|board|design|reference|casa|lumen|passage|coast|show|style/i.test(
      question,
    )
  )
    return { text: brief || alternate ? board.short : board.note, board: project, palette: project };
  return {
    text: `This demo has sample briefs for four studio projects. Try “Show the ${board.title} moodboard” or “Write a headline for Lumen.” You can also attach a text file to preview its opening line.`,
  };
}
