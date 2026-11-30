/**
 * Highlighted code reaches the browser twice: as markup, and again as props for
 * hydration. Its tags outweigh its text, so the props carry one character per
 * tag, from Unicode's private use area, and the component expands them.
 */
const TAGS = [
  ...Array.from({ length: 7 }, (_, index) => `<span class="k${index}">`),
  '<span data-line="">',
  "</span>",
  "<u>",
  "</u>",
]
const FIRST = 0xe000

/** Fold marks go into the source before highlighting, already packed. */
export const FOLD_START = String.fromCharCode(FIRST + 9)
export const FOLD_END = String.fromCharCode(FIRST + 10)

export const pack = (html: string) =>
  TAGS.reduce((packed, tag, index) => packed.replaceAll(tag, String.fromCharCode(FIRST + index)), html)

export const unpack = (packed: string) =>
  packed.replace(/[\uE000-\uE00A]/g, (character) => TAGS[character.charCodeAt(0) - FIRST])
