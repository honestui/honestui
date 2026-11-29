import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

import { BOOK_FACES, MATCH_FACES, drawRecordLabel, sheet, type Face } from "./art";
import { PROJECTS, type ProjectId } from "./data";

export type Piece = {
  group: THREE.Group;
  height: number;
  /** Half the width and depth of what stands on the floor. */
  foot: { x: number; z: number; round: boolean };
  /** The turn it rests at, so its best side shows. */
  rest: number;
  /** Where an open piece turns and moves to, so what is inside shows. */
  shown?: { turn?: number; x?: number; height?: number };
  open: (amount: number) => void;
  dress: (variant: number) => void;
};

const ease = (t: number) => t * t * (3 - 2 * t);
const part = (t: number, from: number, to: number) => ease(Math.max(0, Math.min(1, (t - from) / (to - from))));

function textureOf(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const cache = new Map<string, THREE.Texture>();
function printed(id: ProjectId, variant: number, face?: Face) {
  const key = `${id}-${variant}-${face ? `${face.x}-${face.w}` : ""}`;
  const known = cache.get(key);
  if (known) return known;
  let source = sheet(id, variant);
  if (face) {
    const cut = document.createElement("canvas");
    cut.width = Math.round(source.width * face.w);
    cut.height = Math.round(source.height * face.h);
    cut.getContext("2d")!.drawImage(source, source.width * face.x, source.height * face.y, cut.width, cut.height, 0, 0, cut.width, cut.height);
    source = cut;
  }
  const texture = textureOf(source);
  cache.set(key, texture);
  return texture;
}

const paper = (extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ roughness: 0.72, ...extra });
const steel = () => new THREE.MeshPhysicalMaterial({ color: "#dcdcd8", metalness: 0.95, roughness: 0.28 });

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[]) {
  const result = new THREE.Mesh(geometry, material);
  result.castShadow = true;
  result.receiveShadow = true;
  return result;
}

function lathe(points: [number, number][], segments = 128) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);
}

/** A rounded corner as a run of points, for a lathe profile. */
function corner(cx: number, cy: number, radius: number, from: number, to: number, steps = 8): [number, number][] {
  return Array.from({ length: steps + 1 }, (_, index) => {
    const angle = from + ((to - from) * index) / steps;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  });
}

const colorOf = (id: ProjectId, variant: number, ink: number) =>
  PROJECTS.find((project) => project.id === id)!.variants[variant].inks[ink].hex;

/* ------------------------------------------------------------------- Tea */

function tea(): Piece {
  const group = new THREE.Group();
  const radius = 0.78;
  const wall = 1.9;
  const skin = new THREE.MeshPhysicalMaterial({ roughness: 0.42, metalness: 0.12, clearcoat: 0.35, clearcoatRoughness: 0.45 });
  const body = mesh(new THREE.CylinderGeometry(radius, radius, wall, 128, 1, true), skin);
  body.position.y = wall / 2 + 0.04;
  body.rotation.y = Math.PI;
  const rim = mesh(
    lathe([[0, 0], [radius - 0.05, 0], ...corner(radius - 0.005, 0.03, 0.028, -Math.PI / 2, Math.PI / 2), [radius - 0.02, 0.06]]),
    steel(),
  );
  const neck = mesh(lathe([[radius - 0.06, wall], [radius - 0.06, wall + 0.17], [radius - 0.09, wall + 0.17], [radius - 0.09, wall - 0.3]]), steel());
  (neck.material as THREE.Material).side = THREE.DoubleSide;
  const leaves = mesh(new THREE.CircleGeometry(radius - 0.08, 64), new THREE.MeshStandardMaterial({ color: "#2a1c12", roughness: 1 }));
  leaves.rotation.x = -Math.PI / 2;
  leaves.position.y = wall - 0.06;
  const coat = new THREE.MeshPhysicalMaterial({ roughness: 0.42, metalness: 0.12, clearcoat: 0.35, clearcoatRoughness: 0.45, side: THREE.DoubleSide });
  const lid = new THREE.Group();
  const cap = mesh(
    lathe([
      [0, 0.3], [radius - 0.12, 0.3], [radius - 0.1, 0.275], [radius - 0.075, 0.275],
      ...corner(radius - 0.05, 0.245, 0.06, Math.PI / 2, 0),
      [radius + 0.01, 0.02], ...corner(radius + 0.005, 0.012, 0.012, 0, -Math.PI / 2, 4), [radius - 0.02, 0],
    ]),
    coat,
  );
  lid.add(cap);
  lid.position.y = wall + 0.04;
  group.add(body, rim, neck, leaves, lid);
  return {
    group,
    height: wall + 0.36,
    foot: { x: radius, z: radius, round: true },
    rest: -0.06,
    shown: { height: 3.1 },
    open: (amount) => {
      lid.position.y = wall + 0.04 + part(amount, 0, 0.7) * 0.6;
      lid.position.x = part(amount, 0.25, 1) * 0.26;
      lid.rotation.z = -part(amount, 0.25, 1) * 0.34;
      lid.rotation.x = part(amount, 0.25, 1) * 0.12;
    },
    dress: (variant) => {
      skin.map = printed("tea", variant);
      skin.needsUpdate = true;
      coat.color.set(colorOf("tea", variant, 0));
    },
  };
}

/* ------------------------------------------------------------------ Book */

function pageEdges() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#efe6d2";
  pen.fillRect(0, 0, 64, 64);
  for (let line = 0; line < 64; line += 2) {
    pen.fillStyle = line % 4 ? "#e2d7bf" : "#d8ccb1";
    pen.fillRect(line, 0, 1, 64);
  }
  return textureOf(canvas);
}

function book(): Piece {
  const group = new THREE.Group();
  const w = 1.46;
  const h = 2.24;
  const d = 0.26;
  const board = 0.018;
  const pages = mesh(new THREE.BoxGeometry(w - 0.06, h - 0.05, d - 0.04), []);
  const edge = pageEdges();
  const side = paper({ map: edge, roughness: 0.95 });
  const top = edge.clone();
  top.rotation = Math.PI / 2;
  top.repeat.set(1, 1);
  const flat = paper({ color: "#f3ecdc", roughness: 0.95 });
  pages.material = [side, side, paper({ map: top, roughness: 0.95 }), flat, flat, flat];
  pages.position.set(0.01, h / 2, 0);

  const frontSkin = paper();
  const backSkin = paper();
  const spineSkin = paper();
  const inner = paper({ color: "#f3ecdc" });
  const cover = new THREE.Group();
  const front = mesh(new THREE.BoxGeometry(w, h, board), [inner, inner, inner, inner, frontSkin, inner]);
  front.position.x = w / 2;
  cover.add(front);
  cover.position.set(-w / 2, h / 2, d / 2);
  const back = mesh(new THREE.BoxGeometry(w, h, board), [inner, inner, inner, inner, inner, backSkin]);
  back.position.set(0, h / 2, -d / 2);
  // The spine is bowed a little, as a sewn one is.
  const bow = new THREE.CylinderGeometry(d * 0.82, d * 0.82, h, 24, 1, true, -Math.PI / 2 - 0.67, 1.34);
  const spine = mesh(bow, spineSkin);
  spine.position.set(-w / 2 + d * 0.62, h / 2, 0);
  const plate = paper({ color: "#f3ecdc", roughness: 0.95 });
  const first = mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.05), plate);
  first.position.set(0.01, h / 2, d / 2 - 0.018);
  group.add(pages, cover, back, spine, first);
  return {
    group,
    height: h,
    foot: { x: w / 2, z: d / 2, round: false },
    rest: 0.5,
    shown: { turn: -0.62, x: 0.5 },
    open: (amount) => {
      cover.rotation.y = -part(amount, 0, 1) * 2.25;
    },
    dress: (variant) => {
      frontSkin.map = printed("book", variant, BOOK_FACES.front);
      backSkin.map = printed("book", variant, BOOK_FACES.back);
      spineSkin.map = printed("book", variant, BOOK_FACES.spine);
      for (const skin of [frontSkin, backSkin, spineSkin]) skin.needsUpdate = true;
      plate.map = titleTexture(variant);
      plate.needsUpdate = true;
      plate.color.set("#ffffff");
      inner.color.set(colorOf("book", variant, 2));
    },
  };
}

function titleTexture(variant: number) {
  const key = `title-${variant}`;
  const known = cache.get(key);
  if (known) return known;
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 972;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#f3ecdc";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  const source = sheet("book", variant);
  pen.save();
  pen.globalAlpha = 0.92;
  pen.drawImage(
    source,
    source.width * BOOK_FACES.front.x,
    0,
    source.width * BOOK_FACES.front.w,
    source.height,
    canvas.width * 0.3,
    canvas.height * 0.2,
    canvas.width * 0.4,
    canvas.width * 0.4 * (source.height / (source.width * BOOK_FACES.front.w)),
  );
  pen.restore();
  const texture = textureOf(canvas);
  cache.set(key, texture);
  return texture;
}

/* ---------------------------------------------------------------- Record */

function grooves() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#808080";
  pen.fillRect(0, 0, size, size);
  for (let radius = size * 0.19; radius < size * 0.485; radius += 2.2) {
    const gap = Math.abs(radius - size * 0.3) < 4 || Math.abs(radius - size * 0.4) < 4;
    pen.strokeStyle = gap ? "#808080" : "#4a4a4a";
    pen.lineWidth = 1.1;
    pen.beginPath();
    pen.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
    pen.stroke();
  }
  return new THREE.CanvasTexture(canvas);
}

function gleam() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d")!;
  const fan = pen.createConicGradient(-0.5, size / 2, size / 2);
  const stops: [number, number][] = [[0, 0.02], [0.06, 0.36], [0.12, 0.03], [0.22, 0.01], [0.3, 0.12], [0.38, 0.01], [0.5, 0.02], [0.56, 0.3], [0.63, 0.03], [0.78, 0.1], [0.86, 0.01], [1, 0.02]];
  for (const [at, strength] of stops) fan.addColorStop(at, `rgba(255,255,255,${strength})`);
  pen.fillStyle = fan;
  pen.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function record(): Piece {
  const group = new THREE.Group();
  const size = 2.2;
  const thick = 0.05;
  const inner = new THREE.Group();
  const skin = paper({ roughness: 0.66 });
  const rim = paper({ roughness: 0.8 });
  const sleeve = mesh(new THREE.BoxGeometry(size, size, thick), [rim, rim, rim, rim, skin, skin]);
  const disc = new THREE.Group();
  const bumps = grooves();
  bumps.anisotropy = 8;
  const vinyl = new THREE.MeshPhysicalMaterial({ color: "#131314", roughness: 0.3, bumpMap: bumps, bumpScale: 1.1, clearcoat: 0.7, clearcoatRoughness: 0.22 });
  const plate = mesh(new THREE.CylinderGeometry(1.03, 1.03, 0.014, 160), [
    new THREE.MeshPhysicalMaterial({ color: "#0b0b0c", roughness: 0.4 }),
    vinyl,
    vinyl,
  ]);
  plate.rotation.x = Math.PI / 2;
  const labelSkin = paper({ roughness: 0.6 });
  const label = mesh(new THREE.CircleGeometry(0.35, 96), labelSkin);
  label.position.z = 0.0085;
  const hole = mesh(new THREE.CircleGeometry(0.026, 32), new THREE.MeshBasicMaterial({ color: "#111111" }));
  hole.position.z = 0.0095;
  // The light on a record stays where it is while the record turns.
  const sheen = new THREE.Mesh(
    new THREE.RingGeometry(0.36, 1.02, 128),
    new THREE.MeshBasicMaterial({ map: gleam(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  sheen.position.z = 0.009;
  disc.add(plate, label, hole);
  inner.add(sleeve, disc, sheen);
  inner.position.y = size / 2;
  // It leans back, as a sleeve on a shelf does.
  const lean = new THREE.Group();
  lean.add(inner);
  lean.rotation.x = -0.07;
  group.add(lean);
  return {
    group,
    height: size,
    foot: { x: size / 2, z: 0.06, round: false },
    rest: -0.3,
    shown: { turn: 0.14, x: -0.42 },
    open: (amount) => {
      const out = part(amount, 0, 1);
      disc.position.x = 0.02 + out * 0.98;
      sheen.position.x = disc.position.x;
      disc.rotation.z = -out * 0.9;
    },
    dress: (variant) => {
      skin.map = printed("record", variant);
      skin.needsUpdate = true;
      rim.color.set(colorOf("record", variant, 0));
      const key = `label-${variant}`;
      let texture = cache.get(key);
      if (!texture) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 512;
        drawRecordLabel(canvas.getContext("2d")!, 512, variant);
        texture = textureOf(canvas);
        cache.set(key, texture);
      }
      labelSkin.map = texture;
      labelSkin.needsUpdate = true;
    },
  };
}

/* ------------------------------------------------------------------- Oil */

function oil(): Piece {
  const group = new THREE.Group();
  const radius = 0.66;
  const straight = 1.5;
  const points: [number, number][] = [
    [0, 0],
    ...corner(radius - 0.09, 0.09, 0.09, -Math.PI / 2, 0),
    ...Array.from({ length: 12 }, (_, index): [number, number] => [radius, 0.1 + ((straight - 0.1) * index) / 11]),
  ];
  // The shoulder falls in, then turns up into the neck.
  for (let step = 1; step <= 20; step++) {
    const t = step / 20;
    const blend = ease(t);
    points.push([radius + (0.2 - radius) * blend, straight + 0.5 * Math.sin((t * Math.PI) / 2)]);
  }
  points.push([0.185, 2.16], [0.185, 2.3], ...corner(0.2, 2.345, 0.045, -Math.PI / 2, Math.PI / 2, 8), [0.13, 2.385], [0.12, 2.2]);
  const geometry = lathe(points, 160);
  const spots = geometry.attributes.position;
  const wrap = geometry.attributes.uv;
  for (let index = 0; index < spots.count; index++) wrap.setY(index, (spots.getY(index) - 0.02) / (straight + 0.12));
  const glaze = new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.16 });
  const body = mesh(geometry, glaze);
  body.rotation.y = Math.PI;
  const cork = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#c39a6b", roughness: 0.85 });
  const plug = mesh(new THREE.CylinderGeometry(0.125, 0.11, 0.34, 48), wood);
  plug.position.y = -0.1;
  const knobSkin = new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.16 });
  const knob = mesh(new THREE.SphereGeometry(0.2, 64, 48), knobSkin);
  knob.position.y = 0.19;
  cork.add(plug, knob);
  cork.position.y = 2.42;
  group.add(body, cork);
  return {
    group,
    height: 2.8,
    foot: { x: radius, z: radius, round: true },
    rest: -0.03,
    shown: { height: 3.3 },
    open: (amount) => {
      cork.position.y = 2.42 + part(amount, 0, 0.8) * 0.44;
      cork.position.x = part(amount, 0.4, 1) * 0.2;
      cork.rotation.z = -part(amount, 0.4, 1) * 0.35;
    },
    dress: (variant) => {
      const map = printed("oil", variant);
      map.wrapT = THREE.ClampToEdgeWrapping;
      glaze.map = map;
      glaze.needsUpdate = true;
      knobSkin.color.set(colorOf("oil", variant, variant === 0 ? 1 : 0));
    },
  };
}

/* --------------------------------------------------------------- Matches */

function matches(): Piece {
  const group = new THREE.Group();
  const w = 1.3;
  const h = 2.1;
  const d = 0.44;
  const wall = 0.022;
  const frontSkin = paper({ roughness: 0.55 });
  const backSkin = paper({ roughness: 0.55 });
  const strike = paper({ roughness: 0.95 });
  const raw = paper({ color: "#e9dfca" });
  const front = mesh(new THREE.BoxGeometry(w, h, wall), [strike, strike, raw, raw, frontSkin, raw]);
  front.position.z = d / 2;
  const back = mesh(new THREE.BoxGeometry(w, h, wall), [strike, strike, raw, raw, raw, backSkin]);
  back.position.z = -d / 2;
  const sides = [-1, 1].map((side) => {
    const panel = mesh(new THREE.BoxGeometry(wall, h - 0.002, d - wall), [strike, strike, raw, raw, raw, raw]);
    panel.position.x = (side * (w - wall)) / 2;
    return panel;
  });
  const sleeve = new THREE.Group();
  sleeve.add(front, back, ...sides);

  const drawer = new THREE.Group();
  const card = paper({ color: "#f1e8d6" });
  const tray = { w: w - 0.08, h: h - 0.02, d: d - 0.07 };
  const floor = mesh(new THREE.BoxGeometry(tray.w, tray.h, wall), card);
  floor.position.z = -tray.d / 2;
  const lids = [-1, 1].map((side) => {
    const panel = mesh(new THREE.BoxGeometry(tray.w, wall, tray.d), card);
    panel.position.y = (side * (tray.h - wall)) / 2;
    return panel;
  });
  const walls = [-1, 1].map((side) => {
    const panel = mesh(new THREE.BoxGeometry(wall, tray.h, tray.d), card);
    panel.position.x = (side * (tray.w - wall)) / 2;
    return panel;
  });
  drawer.add(floor, ...lids, ...walls);
  const stick = new THREE.BoxGeometry(0.07, 1.78, 0.07);
  const wood = new THREE.MeshStandardMaterial({ color: "#e3c08c", roughness: 0.9 });
  const tip = new THREE.SphereGeometry(0.066, 20, 16);
  const phosphor = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  for (let index = 0; index < 18; index++) {
    const row = index % 2;
    const x = (Math.floor(index / 2) - 4) * 0.126 + (row ? 0.02 : -0.02);
    const z = row ? 0.06 : -0.06;
    const lift = Math.sin(index * 12.9) * 0.02;
    const shaft = mesh(stick, wood);
    shaft.position.set(x, -0.08 + lift, z);
    shaft.rotation.z = Math.sin(index * 7.3) * 0.012;
    const head = mesh(tip, phosphor);
    head.scale.set(1, 1.5, 1);
    head.position.set(x - shaft.rotation.z * 0.9, 0.83 + lift, z);
    drawer.add(shaft, head);
  }
  const all = new THREE.Group();
  all.add(sleeve, drawer);
  all.position.y = h / 2;
  group.add(all);
  return {
    group,
    height: h,
    foot: { x: w / 2, z: d / 2, round: false },
    rest: 0.42,
    shown: { height: 3.02 },
    open: (amount) => {
      drawer.position.y = part(amount, 0, 1) * 0.86;
    },
    dress: (variant) => {
      frontSkin.map = printed("matches", variant, MATCH_FACES.front);
      backSkin.map = printed("matches", variant, MATCH_FACES.back);
      strike.map = printed("matches", variant, MATCH_FACES.left);
      for (const skin of [frontSkin, backSkin, strike]) skin.needsUpdate = true;
      phosphor.color.set(colorOf("matches", variant, variant === 0 ? 0 : 2));
    },
  };
}

/* ------------------------------------------------------------------ Soap */

function ring(w: number, h: number, d: number, radius: number, thick: number) {
  const trace = (path: THREE.Path, hw: number, hd: number, r: number) => {
    path.moveTo(-hw + r, -hd);
    path.lineTo(hw - r, -hd);
    path.absarc(hw - r, -hd + r, r, -Math.PI / 2, 0, false);
    path.lineTo(hw, hd - r);
    path.absarc(hw - r, hd - r, r, 0, Math.PI / 2, false);
    path.lineTo(-hw + r, hd);
    path.absarc(-hw + r, hd - r, r, Math.PI / 2, Math.PI, false);
    path.lineTo(-hw, -hd + r);
    path.absarc(-hw + r, -hd + r, r, Math.PI, Math.PI * 1.5, false);
  };
  const shape = new THREE.Shape();
  trace(shape, w / 2, d / 2, radius);
  const gap = new THREE.Path();
  trace(gap, w / 2 - thick, d / 2 - thick, radius - thick);
  shape.holes.push(gap);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 16 });
  geometry.translate(0, 0, -h / 2);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

function soap(): Piece {
  const group = new THREE.Group();
  const w = 1.5;
  const h = 2.1;
  const d = 0.62;
  const cake = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5, sheen: 0.4, sheenRoughness: 0.6 });
  const bar = mesh(new RoundedBoxGeometry(w, h, d, 10, 0.2), cake);
  bar.position.y = h / 2;
  // The name is pressed into the bar, under where the band sits.
  const stamp = document.createElement("canvas");
  stamp.width = 512;
  stamp.height = 720;
  const pen = stamp.getContext("2d")!;
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, 512, 720);
  pen.filter = "blur(2px)";
  pen.strokeStyle = "#000000";
  pen.lineWidth = 8;
  for (let circle = 0; circle < 5; circle++) {
    pen.beginPath();
    pen.arc(256, 360, 22 + circle * 25, 0, Math.PI * 2);
    pen.stroke();
  }
  cake.bumpMap = new THREE.CanvasTexture(stamp);
  cake.bumpScale = 5;
  const spots = bar.geometry.attributes.position;
  const wrap = bar.geometry.attributes.uv;
  const ways = bar.geometry.attributes.normal;
  for (let index = 0; index < spots.count; index++) {
    const facing = Math.abs(ways.getZ(index)) > 0.6;
    wrap.setXY(index, facing ? spots.getX(index) / w + 0.5 : 0.01, facing ? spots.getY(index) / h + 0.5 : 0.01);
  }

  const band = { w: w + 0.05, h: 0.98, d: d + 0.05 };
  const geometry = ring(band.w, band.h, band.d, 0.22, 0.016);
  const at = geometry.attributes.position;
  const print = geometry.attributes.uv;
  const bend = 0.22;
  const face = band.w / 2 - bend;
  const flank = band.d / 2 - bend;
  const around = 4 * (face + flank) + Math.PI * 2 * bend;
  for (let index = 0; index < at.count; index++) {
    const x = Math.abs(at.getX(index));
    const z = at.getZ(index);
    // Distance round the band from the middle of its front.
    let along = x;
    if (x > face && z > flank) along = face + bend * Math.atan2(x - face, z - flank);
    else if (x > face && z >= -flank) along = face + (bend * Math.PI) / 2 + (flank - z);
    else if (x > face) along = face + (bend * Math.PI) / 2 + flank * 2 + bend * Math.atan2(-flank - z, x - face);
    else if (z < 0) along = face * 2 + bend * Math.PI + flank * 2 - x;
    print.setXY(index, 0.5 + (Math.sign(at.getX(index)) * along) / around, at.getY(index) / band.h + 0.5);
  }
  const skin = paper({ roughness: 0.8, side: THREE.DoubleSide });
  const wrapMesh = mesh(geometry, skin);
  wrapMesh.position.y = h / 2;
  group.add(bar, wrapMesh);
  return {
    group,
    height: h,
    foot: { x: w / 2 - 0.1, z: d / 2 - 0.08, round: false },
    rest: -0.42,
    shown: { height: 3.1 },
    open: (amount) => {
      wrapMesh.position.y = h / 2 + part(amount, 0, 1) * 1.36;
      wrapMesh.rotation.z = part(amount, 0.5, 1) * 0.07;
    },
    dress: (variant) => {
      cake.color.set(colorOf("soap", variant, 0));
      skin.map = printed("soap", variant);
      skin.needsUpdate = true;
    },
  };
}

export const BUILD: Record<ProjectId, () => Piece> = { tea, book, record, oil, matches, soap };
