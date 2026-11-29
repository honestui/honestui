import { PROJECTS, type ProjectId } from "./data";
import { FACE } from "./fonts";

type Pen = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** The flat artwork for each piece, at the proportions it is printed. */
export const SHEET: Record<ProjectId, { width: number; height: number }> = {
  tea: { width: 2600, height: 1000 },
  book: { width: 1860, height: 1300 },
  record: { width: 1400, height: 1400 },
  oil: { width: 2048, height: 1200 },
  matches: { width: 1920, height: 1100 },
  soap: { width: 1600, height: 620 },
};

/** Where one face of the printed sheet sits, as shares of it. */
export type Face = { x: number; y: number; w: number; h: number };
export const BOOK_FACES: Record<"back" | "spine" | "front", Face> = {
  back: { x: 0, y: 0, w: 0.46, h: 1 },
  spine: { x: 0.46, y: 0, w: 0.08, h: 1 },
  front: { x: 0.54, y: 0, w: 0.46, h: 1 },
};
export const MATCH_FACES: Record<"back" | "left" | "front" | "right", Face> = {
  back: { x: 0, y: 0, w: 0.37, h: 1 },
  left: { x: 0.37, y: 0, w: 0.13, h: 1 },
  front: { x: 0.5, y: 0, w: 0.37, h: 1 },
  right: { x: 0.87, y: 0, w: 0.13, h: 1 },
};

function inksOf(id: ProjectId, variant: number) {
  return PROJECTS.find((project) => project.id === id)!.variants[variant].inks.map((ink) => ink.hex);
}
const nameOf = (id: ProjectId, variant: number) => PROJECTS.find((project) => project.id === id)!.variants[variant].name;

function text(pen: Pen, value: string, x: number, y: number, font: string, spacing = 0) {
  pen.font = font;
  pen.letterSpacing = `${spacing}px`;
  pen.fillText(value, x, y);
}
function disc(pen: Pen, x: number, y: number, radius: number) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, TAU);
  pen.fill();
}

/* ------------------------------------------------------------------- Tea */

function tea(pen: Pen, w: number, h: number, variant: number) {
  const [sky, sun, hill, milk] = inksOf("tea", variant);
  pen.fillStyle = sky;
  pen.fillRect(0, 0, w, h);
  const middle = w / 2;
  const y = [0.58, 0.31, 0.33][variant] * h;
  const radius = 0.215 * h;

  pen.save();
  pen.strokeStyle = sun;
  for (let ring = 1; ring <= 5; ring++) {
    pen.lineWidth = h * (0.0095 - ring * 0.0012);
    pen.beginPath();
    pen.arc(middle, y, radius + ring * h * 0.052, 0, TAU);
    pen.stroke();
  }
  pen.restore();
  pen.fillStyle = sun;
  disc(pen, middle, y, radius);
  if (variant === 2) {
    pen.fillStyle = sky;
    disc(pen, middle + radius * 0.42, y - radius * 0.16, radius * 0.86);
    pen.fillStyle = sun;
    for (let star = 0; star < 46; star++)
      disc(pen, ((star * 0.6180339) % 1) * w, (((star * 0.7548776) % 1) * 0.5 + 0.06) * h, h * (0.003 + (star % 3) * 0.0016));
  }

  // The hills meet themselves at the seam, and the next tin's beside it.
  const ridge = (base: number, swell: number, phase: number, color: string, alpha: number) => {
    pen.globalAlpha = alpha;
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(0, h);
    for (let step = 0; step <= 240; step++) {
      const turn = (step / 240) * TAU;
      pen.lineTo((step / 240) * w, h * (base + swell * Math.sin(turn * 2 + phase) + swell * 0.5 * Math.sin(turn * 3 + phase * 2.1)));
    }
    pen.lineTo(w, h);
    pen.fill();
    pen.globalAlpha = 1;
  };
  ridge(0.63, 0.05, 2.6, hill, 0.55);
  ridge(0.73, 0.035, 0.7, hill, 1);

  pen.fillStyle = milk;
  pen.textAlign = "center";
  text(pen, "Tansy", middle, h * 0.895, `400 ${h * 0.155}px ${FACE.young}`, -h * 0.003);
  const back = ["Black tea with orange peel", "Green tea with lemon thyme", "Camomile with honeybush"][variant];
  for (const x of [0, w]) {
    text(pen, nameOf("tea", variant), x, h * 0.86, `400 ${h * 0.075}px ${FACE.young}`);
    text(pen, back, x, h * 0.93, `400 ${h * 0.042}px ${FACE.young}`);
  }
}

/* ------------------------------------------------------------------ Book */

const AUTHORS = ["Elin Sørby", "Tomas Veld", "Ana Quintal"];
const TITLES = [
  ["The Salt", "Road"],
  ["A Winter", "Crossing"],
  ["Harbour", "Lights"],
];

function book(pen: Pen, w: number, h: number, variant: number) {
  const [ground, light, swell, paper] = inksOf("book", variant);
  pen.fillStyle = ground;
  pen.fillRect(0, 0, w, h);
  const front = { x: BOOK_FACES.front.x * w, w: BOOK_FACES.front.w * w };
  const spine = { x: BOOK_FACES.spine.x * w, w: BOOK_FACES.spine.w * w };
  const back = { x: BOOK_FACES.back.x * w, w: BOOK_FACES.back.w * w };
  const horizon = h * 0.56;
  const at = front.x + front.w * [0.5, 0.66, 0.36][variant];
  const radius = front.w * [0.25, 0.2, 0.29][variant];

  // The sea runs round the spine and on to the back.
  pen.fillStyle = swell;
  for (let bar = 0; bar < 11; bar++) pen.fillRect(0, horizon + bar * h * 0.04, w, h * (0.007 + bar * 0.0019));

  pen.save();
  pen.beginPath();
  pen.rect(front.x, 0, front.w, horizon);
  pen.clip();
  pen.fillStyle = light;
  disc(pen, at, horizon - radius * [0.12, 0.02, 0.5][variant], radius);
  pen.restore();

  pen.fillStyle = light;
  for (let bar = 0; bar < 9; bar++) {
    const reach = radius * (1 - bar * 0.068) * (bar % 2 ? 0.86 : 1.06);
    pen.fillRect(at - reach + Math.sin(bar * 1.9) * radius * 0.12, horizon + bar * h * 0.04, reach * 2, h * (0.007 + bar * 0.0019));
  }

  pen.fillStyle = paper;
  pen.textAlign = "left";
  const margin = front.w * 0.085;
  const size = front.w * 0.168;
  TITLES[variant].forEach((line, index) =>
    text(pen, line, front.x + margin - size * 0.03, h * 0.032 + size * (0.98 + index * 0.98), `italic 500 ${size}px ${FACE.bodoni}`, -size * 0.015),
  );
  text(pen, AUTHORS[variant], front.x + margin, h * 0.955, `500 ${front.w * 0.06}px ${FACE.bodoni}`);
  pen.textAlign = "right";
  text(pen, "Night Ferry", front.x + front.w - margin, h * 0.955, `italic 500 ${front.w * 0.06}px ${FACE.bodoni}`);

  pen.save();
  pen.translate(spine.x + spine.w / 2, h * 0.045);
  pen.rotate(Math.PI / 2);
  pen.textAlign = "left";
  pen.textBaseline = "middle";
  text(pen, TITLES[variant].join(" "), 0, 0, `italic 500 ${spine.w * 0.46}px ${FACE.bodoni}`);
  pen.restore();

  pen.textAlign = "left";
  const blurb = ["A woman walks the old salt road", "between two harbours, and the", "letters she carries get shorter."];
  blurb.forEach((line, index) =>
    text(pen, line, back.x + back.w * 0.1, h * (0.1 + index * 0.042), `500 ${back.w * 0.055}px ${FACE.bodoni}`),
  );
}

/* ---------------------------------------------------------------- Record */

function record(pen: Pen, w: number, h: number, variant: number) {
  const [ground, one, two, ink] = inksOf("record", variant);
  pen.fillStyle = ground;
  pen.fillRect(0, 0, w, h);
  const apart = [0.2, 0.08, 0.34][variant] * w;
  const tilt = [0, Math.PI / 2, Math.PI / 5][variant];
  pen.save();
  pen.globalCompositeOperation = variant === 1 ? "screen" : "multiply";
  [one, two].forEach((color, side) => {
    const x = w / 2 + (side ? 1 : -1) * (apart / 2) * Math.cos(tilt);
    const y = h * 0.51 + (side ? 1 : -1) * (apart / 2) * Math.sin(tilt);
    pen.strokeStyle = color;
    pen.lineWidth = w * 0.0078;
    for (let ring = 0; ring < 26; ring++) {
      pen.beginPath();
      pen.arc(x, y, w * (0.012 + ring * 0.0142), 0, TAU);
      pen.stroke();
    }
  });
  pen.restore();
  pen.fillStyle = ink;
  pen.textAlign = "left";
  text(pen, "Low Tide", w * 0.052, h * 0.088, `500 ${w * 0.041}px ${FACE.unbounded}`, -w * 0.0012);
  pen.textAlign = "right";
  text(pen, nameOf("record", variant), w * 0.948, h * 0.955, `500 ${w * 0.041}px ${FACE.unbounded}`, -w * 0.0012);
}

/** The paper in the middle of the disc. */
export function drawRecordLabel(pen: Pen, size: number, variant: number) {
  const [ground, one, two] = inksOf("record", variant);
  pen.fillStyle = variant === 1 ? one : two;
  pen.fillRect(0, 0, size, size);
  pen.fillStyle = ground;
  pen.textAlign = "center";
  text(pen, "Low Tide", size / 2, size * 0.28, `500 ${size * 0.085}px ${FACE.unbounded}`);
  text(pen, nameOf("record", variant), size / 2, size * 0.78, `500 ${size * 0.058}px ${FACE.unbounded}`);
}

/* ------------------------------------------------------------------- Oil */

function oil(pen: Pen, w: number, h: number, variant: number) {
  const [glaze, leaf, olive, name] = inksOf("oil", variant);
  pen.fillStyle = glaze;
  pen.fillRect(0, 0, w, h);
  const middle = w / 2;
  const top = h * 0.19;
  const foot = h * 0.69;

  // A sprig, drawn leaf by leaf up one curved stem.
  const stem = (t: number) => ({ x: middle + Math.sin(t * 2.5 - 0.5) * h * 0.04, y: foot + (top - foot) * t });
  pen.strokeStyle = leaf;
  pen.lineWidth = h * 0.007;
  pen.lineCap = "round";
  pen.beginPath();
  for (let step = 0; step <= 40; step++) {
    const point = stem(step / 40);
    if (step === 0) pen.moveTo(point.x, point.y);
    else pen.lineTo(point.x, point.y);
  }
  pen.stroke();
  for (let pair = 0; pair < 8; pair++)
    for (const side of [-1, 1]) {
      const t = 0.1 + pair * 0.118 + (side > 0 ? 0.045 : 0);
      if (t > 1) continue;
      const point = stem(t);
      const length = h * (0.158 - Math.abs(pair - 3) * 0.014);
      pen.save();
      pen.translate(point.x, point.y);
      pen.rotate(side * (0.92 - t * 0.42));
      pen.fillStyle = leaf;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.bezierCurveTo(length * 0.22, -length * 0.3, length * 0.16, -length * 0.8, 0, -length);
      pen.bezierCurveTo(-length * 0.16, -length * 0.8, -length * 0.22, -length * 0.3, 0, 0);
      pen.fill();
      pen.restore();
      if ((pair + (side > 0 ? 1 : 0)) % 3 === 1 && pair < 7) {
        pen.fillStyle = olive;
        pen.beginPath();
        pen.ellipse(point.x + side * h * 0.066, point.y + h * 0.034, h * 0.034, h * 0.044, side * 0.4, 0, TAU);
        pen.fill();
      }
    }

  pen.fillStyle = name;
  pen.textAlign = "center";
  text(pen, "MONTE LIDO", middle + h * 0.003, h * 0.815, `400 ${h * 0.07}px ${FACE.marcellus}`, h * 0.006);
  text(pen, "Olive oil", middle, h * 0.895, `400 ${h * 0.058}px ${FACE.marcellus}`, h * 0.002);
}

/* --------------------------------------------------------------- Matches */

/** Two circles, and a square cut down to wing and tail. */
function bird(pen: Pen, x: number, y: number, size: number, body: string, beak: string, paper: string) {
  pen.save();
  pen.translate(x, y);
  pen.fillStyle = body;
  // Body: a half circle, flat side up, with the head set on its end.
  pen.beginPath();
  pen.arc(0, 0, size, 0, Math.PI);
  pen.fill();
  disc(pen, size * 0.56, -size * 0.2, size * 0.44);
  // Tail: a quarter, rising behind.
  pen.beginPath();
  pen.moveTo(-size, 0);
  pen.lineTo(-size, -size * 0.92);
  pen.arc(-size, 0, size * 0.92, -Math.PI / 2, 0);
  pen.closePath();
  pen.fill();
  pen.fillStyle = beak;
  pen.beginPath();
  pen.moveTo(size * 0.965, -size * 0.36);
  pen.lineTo(size * 1.42, -size * 0.17);
  pen.lineTo(size * 0.985, -size * 0.06);
  pen.closePath();
  pen.fill();
  pen.fillStyle = beak;
  disc(pen, size * 0.62, -size * 0.27, size * 0.12);
  pen.fillStyle = body;
  disc(pen, size * 0.62, -size * 0.27, size * 0.06);
  // Wing.
  pen.fillStyle = paper;
  pen.beginPath();
  pen.arc(-size * 0.08, size * 0.14, size * 0.46, 0, Math.PI);
  pen.closePath();
  pen.fill();
  pen.fillStyle = beak;
  for (const leg of [-0.02, 0.3]) pen.fillRect(size * leg, size * 0.94, size * 0.07, size * 0.5);
  pen.restore();
}

function matches(pen: Pen, w: number, h: number, variant: number) {
  const [ground, body, beak, paper] = inksOf("matches", variant);
  pen.fillStyle = ground;
  pen.fillRect(0, 0, w, h);
  for (const face of [MATCH_FACES.front, MATCH_FACES.back]) {
    const x = face.x * w;
    const width = face.w * w;
    pen.fillStyle = paper;
    pen.fillRect(x, h * 0.735, width, h * 0.265);
    bird(pen, x + width * 0.45, h * 0.435, width * 0.27, body, beak, ground);
    pen.fillStyle = body;
    pen.textAlign = "center";
    if (face === MATCH_FACES.front) text(pen, "MEREL", x + width / 2, h * 0.872, `400 ${width * 0.168}px ${FACE.bowlby}`, width * 0.004);
    else text(pen, nameOf("matches", variant).toUpperCase(), x + width / 2, h * 0.872, `400 ${width * 0.12}px ${FACE.bowlby}`, width * 0.004);
    text(pen, face === MATCH_FACES.front ? "HOTEL" : "18 MATCHES", x + width / 2, h * 0.945, `400 ${width * 0.06}px ${FACE.bowlby}`, width * 0.016);
  }
  // The strip the matches are struck on.
  for (const face of [MATCH_FACES.left, MATCH_FACES.right]) {
    pen.fillStyle = "#3a2420";
    pen.fillRect(face.x * w, 0, face.w * w, h);
    pen.fillStyle = "#5c3a33";
    for (let row = 0; row < 46; row++)
      for (let column = 0; column < 10; column++)
        disc(pen, (face.x + face.w * ((column + (row % 2 ? 0.75 : 0.25)) / 10)) * w, ((row + 0.5) / 46) * h, w * 0.0032);
  }
}

/* ------------------------------------------------------------------ Soap */

function soap(pen: Pen, w: number, h: number, variant: number) {
  const [, ink, paper] = inksOf("soap", variant);
  pen.fillStyle = paper;
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = ink;
  const rings = [7, 6, 8][variant];
  const spread = [0.9, 1.25, 0.7][variant];
  // The front is the middle third. The dots carry on round the sides.
  for (let ring = 0; ring <= rings + 6; ring++) {
    const dots = ring === 0 ? 1 : ring * 6;
    for (let index = 0; index < dots; index++) {
      const turn = (index / dots) * TAU + ring * 0.14;
      const reach = ring * h * 0.062;
      const size = h * 0.026 * (0.28 + 0.72 * Math.abs(Math.cos(ring * spread)));
      disc(pen, w / 2 + Math.cos(turn) * reach, h * 0.4 + Math.sin(turn) * reach, size);
    }
  }
  pen.fillStyle = paper;
  pen.fillRect(0, h * 0.735, w, h);
  pen.fillStyle = ink;
  pen.fillRect(0, h * 0.735, w, h * 0.006);
  pen.textAlign = "left";
  text(pen, "Pumice", w / 2 - h * 0.36, h * 0.895, `400 ${h * 0.12}px ${FACE.mono}`, -h * 0.004);
  pen.textAlign = "right";
  text(pen, nameOf("soap", variant), w / 2 + h * 0.36, h * 0.895, `400 ${h * 0.064}px ${FACE.mono}`);
}

const DRAW: Record<ProjectId, (pen: Pen, w: number, h: number, variant: number) => void> = {
  tea,
  book,
  record,
  oil,
  matches,
  soap,
};

const drawn = new Map<string, HTMLCanvasElement>();

/** One printed sheet. Drawn once, then used by the object and by the flat artwork. */
export function sheet(id: ProjectId, variant: number) {
  const key = `${id}-${variant}`;
  const known = drawn.get(key);
  if (known) return known;
  const canvas = document.createElement("canvas");
  canvas.width = SHEET[id].width;
  canvas.height = SHEET[id].height;
  DRAW[id](canvas.getContext("2d")!, canvas.width, canvas.height, variant);
  drawn.set(key, canvas);
  return canvas;
}
