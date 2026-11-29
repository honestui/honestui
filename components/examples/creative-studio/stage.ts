import * as THREE from "three";

import { PROJECTS } from "./data";
import { loadFaces } from "./fonts";
import { BUILD, type Piece } from "./objects";

export type StageView = {
  /** Which piece is in the middle of the row. It can be any whole number, since the row goes round. */
  position: number;
  /** The piece shown alone, if one is. */
  solo: number | null;
  open: boolean;
  /** How far the piece shown alone has been turned, in radians. */
  turn: number;
  variants: number[];
};

type Moving = { now: number; to: number };
const still = (value: number): Moving => ({ now: value, to: value });

type Item = {
  piece: Piece;
  root: THREE.Group;
  spin: THREE.Group;
  shade: THREE.Mesh;
  x: Moving;
  z: Moving;
  size: Moving;
  turn: Moving;
  open: Moving;
  variant: number;
  slot: number;
};

const COUNT = PROJECTS.length;

/** A soft room: one wide light above, one tall on each side, and a dim ceiling. */
function room() {
  const scene = new THREE.Scene();
  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(20, 12, 20),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.52, 0.52, 0.53), side: THREE.BackSide }),
  );
  shell.position.y = 4;
  scene.add(shell);
  const light = (power: number, w: number, h: number, at: [number, number, number]) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }),
    );
    panel.position.set(...at);
    panel.lookAt(0, 1, 0);
    scene.add(panel);
  };
  light(5.2, 8, 6, [-3, 9.4, 4]);
  light(3.4, 2.4, 8, [-9, 3, 3]);
  light(1.7, 2, 8, [9, 3, 1]);
  light(1.5, 10, 4, [0, 3, 9.6]);
  return scene;
}

function shadeTexture(round: boolean) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d")!;
  pen.filter = "blur(14px)";
  pen.fillStyle = "#000000";
  pen.beginPath();
  if (round) pen.arc(size / 2, size / 2, size * 0.3, 0, Math.PI * 2);
  else pen.roundRect(size * 0.2, size * 0.2, size * 0.6, size * 0.6, 6);
  pen.fill();
  return new THREE.CanvasTexture(canvas);
}

/** Every piece, standing on one floor. It draws only while something moves. */
export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(21, 1, 1, 60);
  private items: Item[] = [];
  private ray = new THREE.Raycaster();
  private frame = 0;
  private last = 0;
  private lean = still(0);
  /** How high up the stage the middle of the picture is. */
  private level = still(0);
  private distance = 16;
  private wide = 8;
  private tall = 5.3;
  private narrow = false;
  private width = 0;
  private height = 0;
  private gone = false;
  private sharp = Math.min(window.devicePixelRatio || 1, 2);
  /** The sharpness used while something moves. It drops on a slow machine, and the last frame is always sharp. */
  private moving = this.sharp;
  private slow = 0;
  private view: StageView;

  constructor(
    canvas: HTMLCanvasElement,
    view: StageView,
    private calm: boolean,
    private onReady: () => void,
  ) {
    this.view = view;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(this.sharp);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.VSMShadowMap;

    const maker = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = maker.fromScene(room(), 0.03).texture;
    maker.dispose();
    const key = new THREE.DirectionalLight("#fff6ea", 1.35);
    key.position.set(-4, 10, 5.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 8;
    key.shadow.blurSamples = 14;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.05;
    Object.assign(key.shadow.camera, { left: -9, right: 9, top: 6, bottom: -4, near: 1, far: 24 });
    this.scene.add(key);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 24), new THREE.ShadowMaterial({ opacity: 0.15 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    void this.build();
  }

  private async build() {
    await loadFaces();
    if (this.gone) return;
    const shades = { round: shadeTexture(true), square: shadeTexture(false) };
    PROJECTS.forEach((project, index) => {
      const piece = BUILD[project.id]();
      piece.dress(this.view.variants[index]);
      piece.open(0);
      const root = new THREE.Group();
      const spin = new THREE.Group();
      spin.add(piece.group);
      const shade = new THREE.Mesh(
        new THREE.PlaneGeometry((piece.foot.x * 2) / 0.58, (piece.foot.z * 2 + 0.12) / 0.58),
        new THREE.MeshBasicMaterial({
          map: piece.foot.round ? shades.round : shades.square,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
        }),
      );
      shade.rotation.x = -Math.PI / 2;
      shade.position.y = 0.004;
      spin.add(shade);
      root.add(spin);
      this.scene.add(root);
      this.items.push({
        piece,
        root,
        spin,
        shade,
        x: still(0),
        z: still(0),
        size: still(1),
        turn: still(piece.rest),
        open: still(0),
        variant: this.view.variants[index],
        slot: this.slotOf(index),
      });
    });
    this.aim(true);
    // They come up the last few centimetres together.
    if (!this.calm) for (const item of this.items) item.turn.now -= 0.5;
    this.resize();
    this.onReady();
  }

  /** Where a piece sits in the row, counted from the middle. The row goes round. */
  private slotOf(index: number) {
    const raw = (((index - this.view.position) % COUNT) + COUNT) % COUNT;
    return raw > COUNT / 2 ? raw - COUNT : raw;
  }

  set(view: StageView) {
    const before = this.view;
    this.view = view;
    this.items.forEach((item, index) => {
      if (item.variant === view.variants[index]) return;
      item.variant = view.variants[index];
      item.piece.dress(item.variant);
      // A new dress arrives with a half turn, so it reads as another piece.
      if (!this.calm && before.solo === index && view.solo === index) item.turn.now -= Math.PI * 2;
    });
    this.aim(this.calm);
    this.wake();
  }

  /** Follows a pointer across the stage, from -1 to 1. */
  follow(amount: number) {
    if (this.calm) return;
    this.lean.to = amount;
    this.wake();
  }

  private aim(jump: boolean) {
    const { solo } = this.view;
    const spacing = this.narrow ? 2.9 : Math.max(2.8, this.wide / 3.2);
    this.level.to = this.tall * (this.narrow ? (solo === null ? 0.2 : 0.14) : solo === null ? 0.25 : 0.3);
    if (jump) this.level.now = this.level.to;
    this.items.forEach((item, index) => {
      const slot = this.slotOf(index);
      const wrapped = Math.abs(slot - item.slot) > COUNT / 2;
      item.slot = slot;
      if (solo === null) {
        item.x.to = slot * spacing;
        item.z.to = -Math.min(2, Math.abs(slot)) * 0.5;
        item.size.to = (1.1 - Math.min(1, Math.abs(slot)) * 0.16) * Math.min(1, 2.4 / item.piece.height);
        item.turn.to = item.piece.rest - Math.atan2(item.x.to, this.distance);
      } else if (index === solo) {
        const shown = this.view.open ? item.piece.shown : undefined;
        const room = this.narrow ? 2.55 : 3.6;
        item.size.to = Math.min((this.narrow ? 1.02 : 1.42) * Math.min(1, 2.3 / item.piece.height), room / (shown?.height ?? 0.1));
        item.x.to = (this.narrow ? 0 : this.wide * 0.2) + (shown?.x ?? 0) * item.size.to;
        item.z.to = 0.4;
        item.turn.to = item.piece.rest + (shown?.turn ?? 0) + this.view.turn - Math.atan2(item.x.to, this.distance);
      } else {
        const from = ((index - solo + COUNT) % COUNT) * 1;
        const side = from > COUNT / 2 ? from - COUNT : from;
        item.x.to = (side >= 0 ? 1 : -1) * (this.wide * 0.5 + 3 + Math.abs(side) * 2.4);
        item.z.to = -2;
        item.size.to = 0.9;
        item.turn.to = item.piece.rest;
      }
      item.open.to = index === solo && this.view.open ? 1 : 0;
      if (wrapped) item.x.now = item.x.to + Math.sign(item.x.to) * 2;
      if (jump) for (const part of [item.x, item.z, item.size, item.turn, item.open]) part.now = part.to;
    });
  }

  resize() {
    const { clientWidth, clientHeight } = this.renderer.domElement;
    if (!clientWidth || !clientHeight) return;
    this.width = clientWidth;
    this.height = clientHeight;
    const aspect = clientWidth / clientHeight;
    this.narrow = aspect < 0.95;
    // Enough of the floor to hold the widest piece on a phone, and a row on a desk.
    this.tall = this.narrow ? Math.max(6.6, 3.2 / aspect) : 5.3;
    this.wide = this.tall * aspect;
    this.camera.aspect = aspect;
    this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(this.tall / 2 / this.distance));
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.aim(true);
    this.paint();
    this.wake();
  }

  /** Which piece is under a point, in the canvas's own pixels. */
  at(x: number, y: number) {
    this.ray.setFromCamera(new THREE.Vector2((x / this.width) * 2 - 1, 1 - (y / this.height) * 2), this.camera);
    const hits = this.ray.intersectObjects(this.items.map((item) => item.piece.group));
    if (!hits.length) return null;
    const index = this.items.findIndex((item) => {
      let found = false;
      item.piece.group.traverse((child) => {
        if (child === hits[0].object) found = true;
      });
      return found;
    });
    return index < 0 ? null : index;
  }

  private wake() {
    if (this.frame || this.gone || !this.items.length) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    const seconds = Math.min(0.12, (now - this.last) / 1000);
    this.last = now;
    let moving = false;
    const chase = (value: Moving, speed: number) => {
      const gap = value.to - value.now;
      if (Math.abs(gap) < 0.0004) {
        value.now = value.to;
        return;
      }
      value.now += gap * (1 - Math.exp(-speed * seconds));
      moving = true;
    };
    chase(this.lean, 5);
    chase(this.level, 5.2);
    for (const item of this.items) {
      chase(item.x, 5.2);
      chase(item.z, 5.2);
      chase(item.size, 5.2);
      chase(item.turn, 5.2);
      chase(item.open, 4.2);
    }
    this.slow = seconds > 0.034 ? this.slow + 1 : 0;
    if (this.slow > 3) {
      this.moving = Math.max(0.5, this.moving * 0.7);
      this.slow = 0;
    }
    this.sharpen(moving ? this.moving : this.sharp);
    this.paint();
    if (moving) this.frame = requestAnimationFrame(this.tick);
  };

  private sharpen(ratio: number) {
    if (this.renderer.getPixelRatio() !== ratio) this.renderer.setPixelRatio(ratio);
  }

  private paint() {
    this.camera.position.set(0, this.level.now + 1.5, this.distance);
    this.camera.lookAt(0, this.level.now, 0);
    for (const item of this.items) {
      item.root.position.set(item.x.now, 0, item.z.now);
      item.root.scale.setScalar(item.size.now);
      item.root.visible = Math.abs(item.x.now) < this.wide / 2 + 2.6;
      item.spin.rotation.y = item.turn.now + this.lean.now * (this.view.solo === null ? 0.28 : 0.12);
      item.piece.open(item.open.now);
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.gone = true;
    cancelAnimationFrame(this.frame);
    this.scene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.geometry.dispose();
      for (const material of [child.material].flat() as THREE.Material[]) material.dispose();
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
