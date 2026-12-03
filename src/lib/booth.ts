"use client";

export const FRAME_W = 960;
export const FRAME_H = 720; // 4:3, the cell shape of a classic strip

/** Grabs a mirrored, center-cropped 4:3 colour frame from the live video as a JPEG data URL. */
export function grabFrame(video: HTMLVideoElement): string {
  const canvas = document.createElement("canvas");
  canvas.width = FRAME_W;
  canvas.height = FRAME_H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;

  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const target = FRAME_W / FRAME_H;
  let sw = vw;
  let sh = vh;
  if (vw / vh > target) sw = vh * target;
  else sh = vw / target;
  const sx = (vw - sw) / 2;
  const sy = (vh - sh) / 2;

  // Mirror, so the frame matches what the person saw in the viewfinder.
  ctx.translate(FRAME_W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, FRAME_W, FRAME_H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // "Pastel" film: softer contrast, lifted shadows, a blush of pink.
  // Done by hand: older Safari ignores ctx.filter.
  const img = ctx.getImageData(0, 0, FRAME_W, FRAME_H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    // a little extra saturation before softening, so skin keeps its colour
    const sr = y + (r - y) * 1.1, sg = y + (g - y) * 1.1, sb = y + (b - y) * 1.1;
    d[i] = clamp(sr * 0.86 + 34);
    d[i + 1] = clamp(sg * 0.86 + 24);
    d[i + 2] = clamp(sb * 0.86 + 30);
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.88);
}

/** Black and white with a little punch and slightly lifted blacks, matching the on-screen preview. */
export async function toMono(dataUrl: string): Promise<string> {
  const img = await loadImage(dataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const y = clamp((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2] - 128) * 1.14 + 130);
    d[i] = d[i + 1] = d[i + 2] = y;
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.88);
}

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

/**
 * Chat apps' built-in browsers often refuse the camera. Detect the common ones so the
 * booth can suggest opening the page in Safari or Chrome before anyone hits a dead end.
 */
export function inAppBrowserName(ua: string): string | null {
  const known: [RegExp, string][] = [
    [/Instagram/i, "Instagram"],
    [/FBAN|FBAV|FB_IAB|FBIOS/i, "Facebook"],
    [/Messenger/i, "Messenger"],
    [/MicroMessenger/i, "WeChat"],
    [/\bLine\//i, "LINE"],
    [/TikTok|musical_ly|BytedanceWebview/i, "TikTok"],
    [/Snapchat/i, "Snapchat"],
    [/LinkedInApp/i, "LinkedIn"],
  ];
  for (const [re, name] of known) if (re.test(ua)) return name;
  return null;
}

export function joinNames(a: string | null | undefined, b: string | null | undefined) {
  if (a && b) return `${a} & ${b}`;
  return a || b || "";
}

export function formatStamp(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const time = d
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(" ", "")
    .toLowerCase();
  return `${date} ${time}`;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Renders the finished two-column strip to a PNG blob, the same way it looks on screen. */
export async function renderStripPng(left: string[], right: string[], stamp: string): Promise<Blob> {
  const cellW = 600;
  const cellH = 450;
  const pad = 36;
  const gap = 14;
  const footer = 120;
  const W = pad * 2 + cellW * 2 + gap;
  const H = pad * 2 + cellH * 3 + gap * 2 + footer;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fffaf2";
  ctx.fillRect(0, 0, W, H);

  // A distinct URL so Chrome doesn't reuse the non-CORS copy cached by the <img> tags.
  const images = await Promise.all([...left, ...right].map((u) => loadImage(`${u}${u.includes("?") ? "&" : "?"}export=1`)));
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const img = images[col * 3 + row];
      const x = pad + col * (cellW + gap);
      const y = pad + row * (cellH + gap);
      ctx.drawImage(img, x, y, cellW, cellH);
    }
  }

  await document.fonts.ready;
  const face = getComputedStyle(document.documentElement).getPropertyValue("--font-jost") || "sans-serif";
  ctx.fillStyle = "#7a3a44";
  ctx.font = `600 28px ${face}, "Futura", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // letter-spaced caps, like the strip on screen
  const text = stamp.toUpperCase().split("").join(String.fromCharCode(8202));
  ctx.fillText(text, W / 2, H - pad - footer / 2 + 18);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Export failed"))), "image/png"),
  );
}

/* Booth sounds: synthesized, nothing to download. */
let audio: AudioContext | null = null;
export function unlockAudio() {
  if (typeof window === "undefined") return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") void audio.resume();
}

export function beep(freq = 880, ms = 70, gain = 0.06) {
  if (!audio) return;
  const t = audio.currentTime;
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  osc.connect(g).connect(audio.destination);
  osc.start(t);
  osc.stop(t + ms / 1000 + 0.02);
}

export function shutter() {
  if (!audio) return;
  const t = audio.currentTime;
  const len = Math.floor(audio.sampleRate * 0.14);
  const buf = audio.createBuffer(1, len, audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = audio.createBufferSource();
  src.buffer = buf;
  const bp = audio.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2400;
  bp.Q.value = 0.8;
  const g = audio.createGain();
  g.gain.value = 0.35;
  src.connect(bp).connect(g).connect(audio.destination);
  src.start(t);
}

/* Which strips were started on this device, so the host sees "waiting" instead of the camera. */
const HOSTED_KEY = "snappy:hosted";
const listeners = new Set<() => void>();

function readHosted(): string[] {
  try {
    return JSON.parse(localStorage.getItem(HOSTED_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function markHosted(id: string) {
  const ids = readHosted().filter((x) => x !== id);
  ids.unshift(id);
  localStorage.setItem(HOSTED_KEY, JSON.stringify(ids.slice(0, 50)));
  listeners.forEach((l) => l());
}

export function subscribeHosted(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === HOSTED_KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function isHosted(id: string) {
  return readHosted().includes(id);
}

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
