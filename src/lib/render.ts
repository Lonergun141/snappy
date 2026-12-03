"use client";

import { FACE_OVAL, type Face } from "./faces";

/* ---------- the wardrobe: props drawn in the bureau's own hand ---------- */

const INK = "#5c1f2b";

export type HatId = "bowler" | "beret" | "crown";
export type EyesId = "specs" | "hearts";
export type ExtraId = "moustache" | "blush";
export type Wardrobe = { hat: HatId | null; eyes: EyesId | null; extra: ExtraId | null; soft: boolean };
export const BARE: Wardrobe = { hat: null, eyes: null, extra: null, soft: false };

type Art = { svg: string; w: number; h: number };

const flower = (x: number, y: number, fill: string, r = 9) =>
  [0, 72, 144, 216, 288]
    .map((a) => {
      const rad = (a * Math.PI) / 180;
      return `<circle cx="${x + Math.cos(rad) * r * 0.62}" cy="${y + Math.sin(rad) * r * 0.62}" r="${r * 0.52}" fill="${fill}" stroke="${INK}" stroke-width="1.6"/>`;
    })
    .join("") + `<circle cx="${x}" cy="${y}" r="${r * 0.36}" fill="#e3b04b" stroke="${INK}" stroke-width="1.4"/>`;

export const ART: Record<HatId | EyesId | "moustache", Art> = {
  bowler: {
    w: 200,
    h: 120,
    svg: `<ellipse cx="100" cy="101" rx="96" ry="15" fill="#3a141d" stroke="${INK}" stroke-width="3"/>
      <path d="M38 101 C 36 28, 164 28, 162 101 Z" fill="#3a141d" stroke="${INK}" stroke-width="3"/>
      <path d="M41 84 Q 100 96 159 84 L 161 99 Q 100 111 39 99 Z" fill="#e3b04b" stroke="${INK}" stroke-width="2.4"/>
      <path d="M62 46 C 72 34, 92 30, 104 31" fill="none" stroke="#fbf3e6" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>`,
  },
  beret: {
    w: 200,
    h: 112,
    svg: `<path d="M98 14 l3 -10" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M16 78 C 6 38, 70 12, 112 16 C 170 20, 198 52, 184 82 Q 100 100 16 78 Z" fill="#9cc3d5" stroke="${INK}" stroke-width="3"/>
      <path d="M26 80 Q 100 100 178 84 L 176 98 Q 100 114 28 94 Z" fill="#7fb0c7" stroke="${INK}" stroke-width="2.4"/>
      <path d="M54 40 C 70 28, 96 24, 116 26" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/>`,
  },
  crown: {
    w: 220,
    h: 84,
    svg: `<path d="M8 56 Q 110 6 212 56" fill="none" stroke="#7aa585" stroke-width="5" stroke-linecap="round"/>
      ${[[22, 50, "#f2a7a3"], [48, 36, "#fbf3e6"], [78, 26, "#e3b04b"], [110, 22, "#f2a7a3"], [142, 26, "#fbf3e6"], [172, 36, "#e3b04b"], [198, 50, "#f2a7a3"]]
        .map(([x, y, c]) => flower(x as number, y as number, c as string, 15))
        .join("")}
      <path d="M34 44 q -8 -10 -2 -18 q 8 4 2 18 Z M186 44 q 8 -10 2 -18 q -8 4 -2 18 Z" fill="#bfd8c4" stroke="${INK}" stroke-width="1.6"/>`,
  },
  specs: {
    w: 220,
    h: 84,
    svg: `<defs><radialGradient id="l" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#7a3a44"/><stop offset="1" stop-color="#1e0a0f"/></radialGradient></defs>
      <path d="M4 34 L 26 36 M216 34 L 194 36" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="62" cy="44" r="36" fill="url(#l)" fill-opacity=".9" stroke="#d39b2f" stroke-width="6"/>
      <circle cx="158" cy="44" r="36" fill="url(#l)" fill-opacity=".9" stroke="#d39b2f" stroke-width="6"/>
      <path d="M97 38 Q 110 28 123 38" fill="none" stroke="#d39b2f" stroke-width="6" stroke-linecap="round"/>
      <path d="M44 28 q 8 -6 16 -6 M140 28 q 8 -6 16 -6" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>`,
  },
  hearts: {
    w: 220,
    h: 88,
    svg: `<path d="M4 30 L 24 34 M216 30 L 196 34" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M62 80 C 26 58, 16 40, 18 26 C 20 12, 34 6, 46 8 C 54 9, 59 14, 62 20 C 65 14, 70 9, 78 8 C 90 6, 104 12, 106 26 C 108 40, 98 58, 62 80 Z" fill="#f27f9a" fill-opacity=".88" stroke="${INK}" stroke-width="3.4"/>
      <path d="M158 80 C 122 58, 112 40, 114 26 C 116 12, 130 6, 142 8 C 150 9, 155 14, 158 20 C 161 14, 166 9, 174 8 C 186 6, 200 12, 202 26 C 204 40, 194 58, 158 80 Z" fill="#f27f9a" fill-opacity=".88" stroke="${INK}" stroke-width="3.4"/>
      <path d="M104 30 Q 110 24 116 30" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M34 22 q 6 -6 14 -6 M130 22 q 6 -6 14 -6" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>`,
  },
  moustache: {
    w: 200,
    h: 70,
    svg: `<path d="M100 22 C 86 6, 58 10, 44 26 C 34 38, 22 44, 8 38 C 14 56, 42 62, 64 52 C 80 45, 92 38, 100 34 C 108 38, 120 45, 136 52 C 158 62, 186 56, 192 38 C 178 44, 166 38, 156 26 C 142 10, 114 6, 100 22 Z" fill="#3a2418" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  },
};

/** The SVG for a tray button or a canvas image. */
export function artSvg(id: keyof typeof ART) {
  const a = ART[id];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.w} ${a.h}" width="${a.w * 2}" height="${a.h * 2}">${a.svg}</svg>`;
}

const images = new Map<string, HTMLImageElement>();
function image(id: keyof typeof ART) {
  let img = images.get(id);
  if (!img) {
    img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(artSvg(id))}`;
    images.set(id, img);
  }
  return img;
}
/** Warm the prop images so the first frame with a prop isn't empty. */
export function preloadArt() {
  (Object.keys(ART) as (keyof typeof ART)[]).forEach(image);
}

/* ---------- geometry ---------- */

type P = { x: number; y: number };
type Mapper = (i: number) => P;

/** Maps normalised video landmarks into the mirrored, centre-cropped 4:3 canvas. */
function mapper(face: Face, vw: number, vh: number, W: number, H: number): Mapper {
  const target = W / H;
  let sw = vw;
  let sh = vh;
  if (vw / vh > target) sw = vh * target;
  else sh = vw / target;
  const sx = (vw - sw) / 2;
  const sy = (vh - sh) / 2;
  return (i) => {
    const p = face[i];
    return { x: W - (p.x * vw - sx) * (W / sw), y: (p.y * vh - sy) * (H / sh) };
  };
}

const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a: P, b: P, t = 0.5) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

function frame(m: Mapper) {
  const a = m(33);
  const b = m(263);
  const [l, r] = a.x < b.x ? [a, b] : [b, a];
  const angle = Math.atan2(r.y - l.y, r.x - l.x);
  return {
    angle,
    up: { x: Math.sin(angle), y: -Math.cos(angle) },
    eyes: mid(l, r),
    eyeDist: dist(l, r),
    faceWidth: dist(m(234), m(454)),
    forehead: m(10),
    mouthWidth: dist(m(61), m(291)),
  };
}

function place(ctx: CanvasRenderingContext2D, id: keyof typeof ART, at: P, width: number, angle: number, up: P, lift: number) {
  const img = image(id);
  if (!img.complete || !img.naturalWidth) return;
  const a = ART[id];
  const h = width * (a.h / a.w);
  ctx.save();
  ctx.translate(at.x + up.x * h * lift, at.y + up.y * h * lift);
  ctx.rotate(angle);
  ctx.drawImage(img, -width / 2, -h / 2, width, h);
  ctx.restore();
}

/* ---------- the scene ---------- */

export type Buffers = { small: HTMLCanvasElement; soft: HTMLCanvasElement };
export function makeBuffers(): Buffers {
  return { small: document.createElement("canvas"), soft: document.createElement("canvas") };
}

function drawVideo(ctx: CanvasRenderingContext2D, video: HTMLVideoElement, W: number, H: number) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const target = W / H;
  let sw = vw;
  let sh = vh;
  if (vw / vh > target) sw = vh * target;
  else sh = vw / target;
  ctx.save();
  ctx.translate(W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, W, H);
  ctx.restore();
}

const EYE_L = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
const EYE_R = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
const LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
const BROW_L = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
const BROW_R = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];

function polygon(path: Path2D, m: Mapper, idx: number[], grow = 1) {
  const pts = idx.map(m);
  const c = pts.reduce((s, p) => ({ x: s.x + p.x / pts.length, y: s.y + p.y / pts.length }), { x: 0, y: 0 });
  pts.forEach((p, i) => {
    const q = { x: c.x + (p.x - c.x) * grow, y: c.y + (p.y - c.y) * grow };
    if (i === 0) path.moveTo(q.x, q.y);
    else path.lineTo(q.x, q.y);
  });
  path.closePath();
}

/** Soft focus: a blurred, warmed copy of the frame laid over skin only (eyes, brows and lips stay sharp). */
function softFocus(ctx: CanvasRenderingContext2D, video: HTMLVideoElement, faces: Face[], W: number, H: number, buf: Buffers) {
  const k = 7;
  buf.small.width = Math.max(1, Math.round(W / k));
  buf.small.height = Math.max(1, Math.round(H / k));
  const s = buf.small.getContext("2d")!;
  drawVideo(s, video, buf.small.width, buf.small.height);
  buf.soft.width = W;
  buf.soft.height = H;
  const b = buf.soft.getContext("2d")!;
  b.imageSmoothingEnabled = true;
  b.imageSmoothingQuality = "high";
  b.drawImage(buf.small, 0, 0, W, H);

  ctx.save();
  if (faces.length) {
    const clip = new Path2D();
    for (const face of faces) {
      const m = mapper(face, video.videoWidth, video.videoHeight, W, H);
      polygon(clip, m, FACE_OVAL, 0.98);
      for (const part of [EYE_L, EYE_R, BROW_L, BROW_R]) polygon(clip, m, part, 1.35);
      polygon(clip, m, LIPS, 1.12);
    }
    ctx.clip(clip, "evenodd");
    ctx.globalAlpha = 0.62;
  } else {
    ctx.globalAlpha = 0.22; // no face found: a gentle whole-frame bloom
  }
  ctx.drawImage(buf.soft, 0, 0);
  ctx.globalAlpha = 0.1;
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = "#ffe9dc";
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function blush(ctx: CanvasRenderingContext2D, at: P, r: number) {
  const g = ctx.createRadialGradient(at.x, at.y, 0, at.x, at.y, r);
  g.addColorStop(0, "rgba(242,110,140,0.5)");
  g.addColorStop(1, "rgba(242,110,140,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(at.x, at.y, r, r * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Draws the camera, soft focus and props into a W x H canvas context. */
export function drawScene(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  faces: Face[],
  w: Wardrobe,
  W: number,
  H: number,
  buf: Buffers,
) {
  if (video.readyState < 2 || !video.videoWidth) return;
  drawVideo(ctx, video, W, H);
  if (w.soft) softFocus(ctx, video, faces, W, H, buf);
  if (!w.hat && !w.eyes && !w.extra) return;
  for (const face of faces) {
    const m = mapper(face, video.videoWidth, video.videoHeight, W, H);
    const f = frame(m);
    if (w.extra === "blush") {
      blush(ctx, m(50), f.eyeDist * 0.26);
      blush(ctx, m(280), f.eyeDist * 0.26);
    }
    if (w.extra === "moustache") place(ctx, "moustache", mid(m(2), m(0), 0.42), f.mouthWidth * 1.55, f.angle, f.up, 0);
    if (w.eyes) place(ctx, w.eyes, f.eyes, f.eyeDist * 1.9, f.angle, f.up, 0.04);
    if (w.hat === "bowler") place(ctx, "bowler", f.forehead, f.faceWidth * 1.3, f.angle, f.up, 0.3);
    if (w.hat === "beret") place(ctx, "beret", f.forehead, f.faceWidth * 1.42, f.angle, f.up, 0.34);
    if (w.hat === "crown") place(ctx, "crown", f.forehead, f.faceWidth * 1.22, f.angle, f.up, 0.18);
  }
}
