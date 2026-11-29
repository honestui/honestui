import { Bodoni_Moda, Bowlby_One, DM_Mono, Marcellus, Unbounded, Young_Serif } from "next/font/google";

/** The typefaces on the work itself. The site is set in its own face, so these only load for the labels. */
const young = Young_Serif({ subsets: ["latin"], weight: "400", preload: false });
const bodoni = Bodoni_Moda({ subsets: ["latin"], weight: "500", style: ["normal", "italic"], preload: false });
const unbounded = Unbounded({ subsets: ["latin"], weight: "500", preload: false });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", preload: false });
const bowlby = Bowlby_One({ subsets: ["latin"], weight: "400", preload: false });
const mono = DM_Mono({ subsets: ["latin"], weight: "400", preload: false });

export const FACE = {
  young: young.style.fontFamily,
  bodoni: bodoni.style.fontFamily,
  unbounded: unbounded.style.fontFamily,
  marcellus: marcellus.style.fontFamily,
  bowlby: bowlby.style.fontFamily,
  mono: mono.style.fontFamily,
};

/** Text drawn on a canvas needs its typeface in place first. */
export async function loadFaces() {
  const wanted = [
    `400 40px ${FACE.young}`,
    `500 40px ${FACE.bodoni}`,
    `italic 500 40px ${FACE.bodoni}`,
    `500 40px ${FACE.unbounded}`,
    `400 40px ${FACE.marcellus}`,
    `400 40px ${FACE.bowlby}`,
    `400 40px ${FACE.mono}`,
  ];
  await Promise.allSettled(wanted.map((font) => document.fonts.load(font)));
}
