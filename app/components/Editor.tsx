"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Source_Sans_3, Poppins, Playfair_Display, Montserrat, Oswald, Pacifico } from "next/font/google";

/* ═══════════════════════ FONTS ═══════════════════════ */
export const font = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600", "700", "800"], style: ["normal", "italic"], display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], display: "swap", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false });
const montserrat = Montserrat({ subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false });
const oswald = Oswald({ subsets: ["latin"], display: "swap", preload: false });
const pacifico = Pacifico({ subsets: ["latin"], weight: "400", display: "swap", preload: false });

/* ═══════════════════════ SHARED ═══════════════════════ */
const MAX_WORK = 2800;

export const checker =
  "bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0] " +
  "bg-[linear-gradient(45deg,#e5e7eb_25%,transparent_25%),linear-gradient(-45deg,#e5e7eb_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5e7eb_75%),linear-gradient(-45deg,transparent_75%,#e5e7eb_75%)]";

const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ───────────────────────── Icons ───────────────────────── */

export const ICONS = {
  upload: "M12 16V4m0 0L7 9m5-5 5 5M4 20h16",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01",
  download: "M12 4v12m0 0 5-5m-5 5-5-5M4 20h16",
  sparkle: "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z",
  scissors: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12",
  tag: "M3 12V3h9l9 9-9 9zM7.5 7.5h.01",
  layers: "M12 3 3 8l9 5 9-5zM3 13l9 5 9-5",
  erase: "M7 21h13M5.5 13.5 13 6l5 5-7.5 7.5a2 2 0 0 1-2.8 0l-2.2-2.2a2 2 0 0 1 0-2.8z",
  brush: "M18 3l3 3-9 9-3-3zM9 15c-2.5 0-4 1.5-4 4 0 1-1 1.5-2 2 4 1 9 0 9-4",
  text: "M5 6V4h14v2M12 4v16M9 20h6",
  undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  redo: "M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  x: "M6 6l12 12M18 6 6 18",
  menu: "M4 7h16M4 12h16M4 17h16",
  back: "M15 18l-6-6 6-6",
  fit: "M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3",
  compare: "M12 3v18M4 7a2 2 0 0 1 2-2h4v14H6a2 2 0 0 1-2-2V7zm10-2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4V5z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  crop: "M6 2v14h14M2 6h14v14",
  shadow: "M4 4h12v12H4zM8 20h12V8",
  sliders: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M10 10v4M16 16v4",
  flip: "M12 3v18M8 7 3 12l5 5zM16 7l5 5-5 5z",
  copy: "M8 8h12v12H8zM4 16V4h12",
  up: "M12 19V5m0 0-6 6m6-6 6 6",
  down: "M12 5v14m0 0 6-6m-6 6-6-6",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  alignL: "M4 6h16M4 10h10M4 14h16M4 18h10",
  alignC: "M4 6h16M7 10h10M4 14h16M7 18h10",
  alignR: "M4 6h16M10 10h10M4 14h16M10 18h10",
};
export const Icon = ({ d, className = "h-5 w-5" }: { d: keyof typeof ICONS; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d={ICONS[d]} />
  </svg>
);

function saveBlob(b: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

/* ═══════════════════════ PROCESSING CANVAS  ═══════════════════════ */

function ProcessingCanvas({ original, w, h }: { original: string; w: number; h: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Removing background"
      style={{ width: w, height: h }}
      className="ebg-proc relative overflow-hidden rounded-2xl bg-slate-200 shadow-[0_20px_60px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/10"
    >
      <style>{`
        @media (prefers-reduced-motion: reduce){.ebg-proc *{animation-duration:2.5s!important}}
      `}</style>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={original} alt="" className="absolute inset-0 h-full w-full object-cover" />

      {/* black overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* loader */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center text-white">
        <span className="relative block h-12 w-12 sm:h-14 sm:w-14">
          <span className="absolute inset-0 rounded-full border-[3px] border-white/20" />
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-blue-400" />
        </span>
        <p className="text-[15px] font-bold sm:text-[18px]">Removing background…</p>
        <p className="hidden text-[13px] text-white/70 sm:block">This only takes a few seconds</p>
      </div>
      <span className="sr-only">Removing background</span>
    </div>
  );
}

/* ═══════════════════════ EDITOR ( professional studio) ═══════════════════════ */

type ToolId = "templates" | "background" | "text" | "image" | "refine" | "adjust" | "shadow" | "resize";
type Shadow = { on: boolean; color: string; opacity: number; blur: number; x: number; y: number };
type Adjust = { brightness: number; contrast: number; saturation: number };
type LBase = { id: string; x: number; y: number; rot: number; opacity: number };
type SubjectL = LBase & { type: "subject"; scale: number; flip: boolean; shadow: Shadow; adj: Adjust };
type ImageL = LBase & { type: "image"; scale: number; flip: boolean; img: HTMLImageElement };
type TextL = LBase & {
  type: "text"; text: string; font: string; size: number; bold: boolean; italic: boolean; underline: boolean; upper: boolean;
  align: "left" | "center" | "right"; color: string; stroke: number; strokeColor: string;
};
type Layer = SubjectL | ImageL | TextL;
type BgT =
  | { kind: "transparent" }
  | { kind: "color"; color: string }
  | { kind: "gradient"; from: string; to: string; angle: number }
  | { kind: "image"; img: HTMLImageElement; blur: number }
  | { kind: "original"; blur: number };
type EState = { W: number; H: number; bg: BgT; layers: Layer[] };
type Snap = { s: EState; fg?: ImageData };
type Drag = { id: string; mode: "move"; dx: number; dy: number } | { id: string; mode: "scale"; d0: number; v0: number } | { id: string; mode: "rotate"; a0: number; r0: number };

const FONTS = [
  { key: "source", label: "Source Sans", family: font.style.fontFamily },
  { key: "poppins", label: "Poppins", family: poppins.style.fontFamily },
  { key: "playfair", label: "Playfair Display", family: playfair.style.fontFamily },
  { key: "montserrat", label: "Montserrat", family: montserrat.style.fontFamily },
  { key: "oswald", label: "Oswald", family: oswald.style.fontFamily },
  { key: "pacifico", label: "Pacifico", family: pacifico.style.fontFamily },
  { key: "arial", label: "Arial", family: "Arial, Helvetica, sans-serif" },
  { key: "georgia", label: "Georgia", family: "Georgia, serif" },
  { key: "impact", label: "Impact", family: "Impact, 'Arial Narrow Bold', sans-serif" },
  { key: "mono", label: "Courier New", family: "'Courier New', monospace" },
];
const fam = (k: string) => (FONTS.find((f) => f.key === k) ?? FONTS[0]).family;
const fstr = (t: TextL, W: number) => `${t.italic ? "italic " : ""}${t.bold ? 700 : 400} ${(t.size / 100) * W}px ${fam(t.font)}`;

const COLORS = ["#ffffff", "#f3f4f6", "#9ca3af", "#111827", "#000000", "#ef4444", "#f97316", "#f59e0b", "#eab308", "#22c55e", "#14b8a6", "#06b6d4", "#3b82f6", "#6366f1", "#8b5cf6", "#d946ef", "#ec4899", "#fde2e4"];
const GRADS = [
  { from: "#a1c4fd", to: "#c2e9fb", angle: 180 },
  { from: "#f6d365", to: "#fda085", angle: 135 },
  { from: "#667eea", to: "#764ba2", angle: 135 },
  { from: "#2193b0", to: "#6dd5ed", angle: 90 },
  { from: "#ff9a9e", to: "#fecfef", angle: 135 },
  { from: "#11998e", to: "#38ef7d", angle: 135 },
  { from: "#fc466b", to: "#3f5efb", angle: 135 },
  { from: "#0f2027", to: "#2c5364", angle: 180 },
];
const PRESETS: { name: string; bg: BgT; shadow?: boolean }[] = [
  { name: "White", bg: { kind: "color", color: "#ffffff" } },
  { name: "Black", bg: { kind: "color", color: "#000000" } },
  { name: "Transparent", bg: { kind: "transparent" } },
  { name: "Studio", bg: { kind: "color", color: "#f3f4f6" }, shadow: true },
  { name: "Blush", bg: { kind: "color", color: "#fde2e4" }, shadow: true },
  { name: "Mint", bg: { kind: "color", color: "#d8f3dc" }, shadow: true },
  { name: "Sky", bg: { kind: "gradient", ...GRADS[0] } },
  { name: "Sunset", bg: { kind: "gradient", ...GRADS[1] } },
  { name: "Violet", bg: { kind: "gradient", ...GRADS[2] } },
  { name: "Ocean", bg: { kind: "gradient", ...GRADS[3] } },
  { name: "Soft blur", bg: { kind: "original", blur: 30 } },
  { name: "Night", bg: { kind: "gradient", ...GRADS[7] } },
];
const SIZES = [
  { label: "Original", w: 0, h: 0 },
  { label: "Square 1:1", w: 1080, h: 1080 },
  { label: "Portrait 4:5", w: 1080, h: 1350 },
  { label: "Story 9:16", w: 1080, h: 1920 },
  { label: "Landscape 16:9", w: 1920, h: 1080 },
  { label: "Cover 3:1", w: 1500, h: 500 },
];
const TOOLS: { id: ToolId; label: string; icon: keyof typeof ICONS }[] = [
  { id: "background", label: "Background", icon: "layers" },
  { id: "templates", label: "Templates", icon: "grid" },
  { id: "text", label: "Text", icon: "text" },
  { id: "image", label: "Image", icon: "image" },
  { id: "refine", label: "Retouch", icon: "brush" },
  { id: "adjust", label: "Adjust", icon: "sliders" },
  { id: "shadow", label: "Shadow", icon: "shadow" },
  { id: "resize", label: "Resize", icon: "crop" },
];
const defShadow: Shadow = { on: false, color: "#000000", opacity: 35, blur: 30, x: 0, y: 20 };
const defAdj: Adjust = { brightness: 100, contrast: 100, saturation: 100 };

const rgba = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const cssBg = (b: BgT) => (b.kind === "color" ? b.color : b.kind === "gradient" ? `linear-gradient(${b.angle}deg, ${b.from}, ${b.to})` : undefined);

function textMetrics(c: CanvasRenderingContext2D, t: TextL, W: number) {
  c.font = fstr(t, W);
  const lines = (t.upper ? t.text.toUpperCase() : t.text).split("\n");
  const px = (t.size / 100) * W, lh = px * 1.2;
  return { lines, px, lh, w: Math.max(1, ...lines.map((l) => c.measureText(l).width)), h: lh * lines.length };
}
function boxOf(c: CanvasRenderingContext2D, L: Layer, W: number, fg: { width: number; height: number }) {
  if (L.type === "text") { const m = textMetrics(c, L, W); return { w: m.w + m.px * 0.3, h: m.h + m.px * 0.2 }; }
  if (L.type === "subject") return { w: fg.width * L.scale, h: fg.height * L.scale };
  return { w: L.img.width * L.scale, h: L.img.height * L.scale };
}
function toLocal(L: LBase, p: { x: number; y: number }) {
  const r = (-L.rot * Math.PI) / 180, dx = p.x - L.x, dy = p.y - L.y;
  return { x: dx * Math.cos(r) - dy * Math.sin(r), y: dx * Math.sin(r) + dy * Math.cos(r) };
}
function toFg(L: SubjectL, p: { x: number; y: number }, fg: { width: number; height: number }) {
  const lp = toLocal(L, p), x = L.flip ? -lp.x : lp.x;
  return { x: x / L.scale + fg.width / 2, y: lp.y / L.scale + fg.height / 2 };
}
function hitLayer(c: CanvasRenderingContext2D, L: Layer, p: { x: number; y: number }, W: number, fg: HTMLCanvasElement) {
  const b = boxOf(c, L, W, fg), lp = toLocal(L, p);
  if (Math.abs(lp.x) > b.w / 2 || Math.abs(lp.y) > b.h / 2) return false;
  if (L.type !== "subject") return true;
  const f = toFg(L, p, fg);
  if (f.x < 0 || f.y < 0 || f.x >= fg.width || f.y >= fg.height) return false;
  return fg.getContext("2d")!.getImageData(Math.floor(f.x), Math.floor(f.y), 1, 1).data[3] > 16;
}

function paint(c: CanvasRenderingContext2D, S: EState, fg: HTMLCanvasElement, orig: HTMLCanvasElement, sel: string | null, k: number) {
  const { W, H, bg } = S;
  c.clearRect(0, 0, W, H);
  if (bg.kind === "color") { c.fillStyle = bg.color; c.fillRect(0, 0, W, H); }
  else if (bg.kind === "gradient") {
    const a = (bg.angle * Math.PI) / 180, r = Math.hypot(W, H) / 2, dx = Math.sin(a) * r, dy = -Math.cos(a) * r;
    const g = c.createLinearGradient(W / 2 - dx, H / 2 - dy, W / 2 + dx, H / 2 + dy);
    g.addColorStop(0, bg.from); g.addColorStop(1, bg.to);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  } else if (bg.kind === "image" || bg.kind === "original") {
    const src: CanvasImageSource = bg.kind === "image" ? bg.img : orig;
    const sw = bg.kind === "image" ? bg.img.naturalWidth : orig.width, sh = bg.kind === "image" ? bg.img.naturalHeight : orig.height;
    const z = 1 + bg.blur / 150, s = Math.max(W / sw, H / sh) * z;
    c.save();
    if (bg.blur > 0) c.filter = `blur(${(bg.blur * W) / 1000}px)`;
    c.drawImage(src, (W - sw * s) / 2, (H - sh * s) / 2, sw * s, sh * s);
    c.restore();
  }

  for (const L of S.layers) {
    c.save();
    c.translate(L.x, L.y);
    c.rotate((L.rot * Math.PI) / 180);
    c.globalAlpha = L.opacity;
    if (L.type === "subject") {
      const sh = L.shadow, a = L.adj;
      if (sh.on) {
        c.shadowColor = rgba(sh.color, sh.opacity / 100);
        c.shadowBlur = (sh.blur * W) / 1000;
        c.shadowOffsetX = (sh.x * W) / 500;
        c.shadowOffsetY = (sh.y * W) / 500;
      }
      if (a.brightness !== 100 || a.contrast !== 100 || a.saturation !== 100) c.filter = `brightness(${a.brightness}%) contrast(${a.contrast}%) saturate(${a.saturation}%)`;
      if (L.flip) c.scale(-1, 1);
      c.drawImage(fg, (-fg.width * L.scale) / 2, (-fg.height * L.scale) / 2, fg.width * L.scale, fg.height * L.scale);
    } else if (L.type === "image") {
      if (L.flip) c.scale(-1, 1);
      c.drawImage(L.img, (-L.img.width * L.scale) / 2, (-L.img.height * L.scale) / 2, L.img.width * L.scale, L.img.height * L.scale);
    } else {
      const m = textMetrics(c, L, W);
      c.textBaseline = "middle";
      c.textAlign = L.align;
      c.lineJoin = "round";
      const ax = L.align === "left" ? -m.w / 2 : L.align === "right" ? m.w / 2 : 0;
      m.lines.forEach((ln, i) => {
        const y = -m.h / 2 + m.lh * (i + 0.5);
        if (L.stroke > 0) { c.lineWidth = (L.stroke * m.px) / 25; c.strokeStyle = L.strokeColor; c.strokeText(ln, ax, y); }
        c.fillStyle = L.color;
        c.fillText(ln, ax, y);
        if (L.underline) {
          const lw = c.measureText(ln).width, x0 = L.align === "left" ? ax : L.align === "right" ? ax - lw : ax - lw / 2;
          c.fillRect(x0, y + m.px * 0.42, lw, Math.max(1, m.px * 0.06));
        }
      });
    }
    c.restore();
  }

  const L = sel ? S.layers.find((l) => l.id === sel) : undefined;
  if (L) {
    const b = boxOf(c, L, W, fg);
    c.save();
    c.translate(L.x, L.y);
    c.rotate((L.rot * Math.PI) / 180);
    c.strokeStyle = "#2563eb"; c.fillStyle = "#ffffff"; c.lineWidth = 2 * k;
    c.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    c.beginPath(); c.moveTo(0, -b.h / 2); c.lineTo(0, -b.h / 2 - 26 * k); c.stroke();
    for (const [hx, hy] of [[0, -b.h / 2 - 26 * k], [b.w / 2, b.h / 2]]) { c.beginPath(); c.arc(hx, hy, 8 * k, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.restore();
  }
}

/* ── Blue UI atoms ── */
function Range({ label, value, min, max, step = 1, unit = "", onChange, onStart }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void; onStart?: () => void }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-[13px] font-semibold text-slate-700">
        <span>{label}</span>
        <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[12px] font-semibold text-blue-700">{Math.round(value * 10) / 10}{unit}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onPointerDown={onStart} onChange={(e) => onChange(+e.target.value)} className="ebg-slider mt-2 w-full" />
    </label>
  );
}
function Tgl({ on, onClick, label, children }: { on: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} aria-label={label} title={label} className={`grid h-9 min-w-9 place-items-center rounded-lg px-2 text-[14px] font-semibold transition ${on ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
      {children}
    </button>
  );
}
const H3 = ({ children }: { children: React.ReactNode }) => <h3 className="text-[16px] font-extrabold tracking-tight text-slate-900">{children}</h3>;
const Label = ({ children }: { children: React.ReactNode }) => <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-slate-500">{children}</p>;
const Hint = ({ children }: { children: React.ReactNode }) => <p className="mt-1 text-[13px] leading-snug text-slate-500">{children}</p>;
const softBtn = "inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-[13px] font-semibold text-slate-800 transition hover:bg-slate-200";
const primaryBtn = "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[14px] font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-40";

export function Editor(props: { original: string; result?: string; ratio: number; name: string; onExit: () => void }) {
  const [nonce, setNonce] = useState(0);
  return <EditorInner key={nonce} {...props} onRestart={() => setNonce((n) => n + 1)} />;
}

function EditorInner({ original, result, ratio, name, onExit, onRestart }: { original: string; result?: string; ratio: number; name: string; onExit: () => void; onRestart: () => void }) {
  const view = useRef<HTMLCanvasElement>(null);
  const fg = useRef<HTMLCanvasElement | null>(null);
  const orig = useRef<HTMLCanvasElement | null>(null);
  const hist = useRef<Snap[]>([]);
  const fut = useRef<Snap[]>([]);
  const drag = useRef<Drag | null>(null);
  const needCp = useRef(false);
  const stroking = useRef<{ x: number; y: number } | null>(null);
  const imgInput = useRef<HTMLInputElement>(null);
  const bgInput = useRef<HTMLInputElement>(null);

  const [ready, setReady] = useState(false);
  const [S, setS] = useState<EState | null>(null);
  const sRef = useRef<EState | null>(null);
  sRef.current = S;
  const [sel, setSel] = useState<string | null>("subject");
  const [tool, setTool] = useState<ToolId>("background");
  const [mode, setMode] = useState<"erase" | "restore">("erase");
  const [brush, setBrush] = useState(40);
  const [zoom, setZoom] = useState(100);
  const [comparing, setComparing] = useState(false);
  const [tick, setTick] = useState(0);
  const [, setHv] = useState(0);
  const [fileName, setFileName] = useState(`${name}-no-bg`);
  const [menu, setMenu] = useState<null | "dl" | "more">(null);
  const [cw, setCw] = useState(0);
  const [ch, setCh] = useState(0);

  /* Load images once the cutout is ready */
  useEffect(() => {
    if (!result) {
      setReady(false);
      setS(null);
      return;
    }
    let alive = true;
    const load = (src: string) =>
      new Promise<HTMLImageElement>((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = src;
      });
    Promise.all([load(original), load(result)]).catch(() => null).then((pair) => {
      if (!pair) return;
      const [o, r] = pair;
      if (!alive) return;
      const mk = (im: HTMLImageElement) => {
        const c = document.createElement("canvas");
        c.width = r.naturalWidth;
        c.height = r.naturalHeight;
        c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
        return c;
      };
      orig.current = mk(o);
      fg.current = mk(r);
      const k = Math.min(1, MAX_WORK / Math.max(r.naturalWidth, r.naturalHeight));
      const W = Math.round(r.naturalWidth * k);
      const H = Math.round(r.naturalHeight * k);
      setS({
        W,
        H,
        bg: { kind: "transparent" },
        layers: [{ id: "subject", type: "subject", x: W / 2, y: H / 2, rot: 0, opacity: 1, scale: k, flip: false, shadow: { ...defShadow }, adj: { ...defAdj } }],
      });
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [original, result]);

  /* Draw */
  const draw = useCallback(
    (showSel = true) => {
      const v = view.current, s = sRef.current, f = fg.current, o = orig.current;
      if (!v || !s || !f || !o) return;
      if (v.width !== s.W || v.height !== s.H) { v.width = s.W; v.height = s.H; }
      const r = v.getBoundingClientRect();
      paint(v.getContext("2d")!, s, f, o, showSel ? sel : null, r.width ? s.W / r.width : 1);
    },
    [sel]
  );
  useEffect(() => { if (ready) draw(); }, [ready, S, sel, tick, draw, cw, ch, zoom]);
  useEffect(() => {
    const onR = () => setTick((n) => n + 1);
    window.addEventListener("resize", onR);
    return () => window.removeEventListener("resize", onR);
  }, []);

  const fontSig = S ? S.layers.filter((l): l is TextL => l.type === "text").map((t) => `${t.font}|${t.bold}|${t.italic}`).join(",") : "";
  useEffect(() => {
    if (!S) return;
    const seen = new Set<string>();
    S.layers.forEach((l) => {
      if (l.type !== "text") return;
      const str = fstr(l, 100);
      if (seen.has(str)) return;
      seen.add(str);
      document.fonts.load(str, l.text).then(() => setTick((n) => n + 1)).catch(() => {});
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontSig]);

  const getFg = () => fg.current!.getContext("2d")!.getImageData(0, 0, fg.current!.width, fg.current!.height);
  const push = (withFg: boolean) => {
    if (!sRef.current) return;
    hist.current.push({ s: sRef.current, fg: withFg ? getFg() : undefined });
    if (hist.current.length > 20) hist.current.shift();
    fut.current = [];
    setHv((v) => v + 1);
  };
  const restore = (e: Snap) => {
    setS(e.s);
    if (e.fg) fg.current!.getContext("2d")!.putImageData(e.fg, 0, 0);
    setTick((n) => n + 1);
  };
  const undo = () => {
    const h = hist.current.pop();
    if (!h) return;
    fut.current.push({ s: sRef.current!, fg: h.fg ? getFg() : undefined });
    restore(h);
    setHv((v) => v + 1);
  };
  const redo = () => {
    const h = fut.current.pop();
    if (!h) return;
    hist.current.push({ s: sRef.current!, fg: h.fg ? getFg() : undefined });
    restore(h);
    setHv((v) => v + 1);
  };
  const act = (fn: (s: EState) => EState) => { push(false); setS((s) => (s ? fn(s) : s)); };
  const patchL = (id: string, p: Record<string, unknown>) =>
    setS((s) => (s ? { ...s, layers: s.layers.map((L) => (L.id === id ? ({ ...L, ...p } as Layer) : L)) } : s));
  const setBg = (bg: BgT) => act((s) => ({ ...s, bg }));

  const subject = S?.layers.find((l): l is SubjectL => l.type === "subject");
  const selL = S?.layers.find((l) => l.id === sel);

  const ptr = (e: React.PointerEvent) => {
    const v = view.current!, r = v.getBoundingClientRect(), k = v.width / r.width;
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k, k };
  };
  const strokeFg = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) => {
    if (!subject) return;
    const c = fg.current!.getContext("2d")!;
    c.save();
    c.lineCap = "round"; c.lineJoin = "round";
    c.lineWidth = (brush * k) / subject.scale;
    if (mode === "erase") { c.globalCompositeOperation = "destination-out"; c.strokeStyle = "#000"; }
    else c.strokeStyle = c.createPattern(orig.current!, "no-repeat")!;
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x + 0.01, b.y); c.stroke();
    c.restore();
    setTick((n) => n + 1);
  };
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!S || !ready || !subject || comparing) return;
    const p = ptr(e), ctx = view.current!.getContext("2d")!;
    if (tool === "refine") {
      push(true);
      const q = toFg(subject, p, fg.current!);
      stroking.current = q;
      e.currentTarget.setPointerCapture(e.pointerId);
      strokeFg(q, q, p.k);
      return;
    }
    const cur = S.layers.find((l) => l.id === sel);
    if (cur) {
      const b = boxOf(ctx, cur, S.W, fg.current!), lp = toLocal(cur, p), hr = 16 * p.k;
      if (Math.hypot(lp.x - b.w / 2, lp.y - b.h / 2) < hr) {
        drag.current = { id: cur.id, mode: "scale", d0: Math.hypot(p.x - cur.x, p.y - cur.y) || 1, v0: cur.type === "text" ? cur.size : cur.scale };
        needCp.current = true; e.currentTarget.setPointerCapture(e.pointerId); return;
      }
      if (Math.hypot(lp.x, lp.y + b.h / 2 + 26 * p.k) < hr) {
        drag.current = { id: cur.id, mode: "rotate", a0: Math.atan2(p.y - cur.y, p.x - cur.x), r0: cur.rot };
        needCp.current = true; e.currentTarget.setPointerCapture(e.pointerId); return;
      }
    }
    for (let i = S.layers.length - 1; i >= 0; i--) {
      const L = S.layers[i];
      if (hitLayer(ctx, L, p, S.W, fg.current!)) {
        setSel(L.id);
        drag.current = { id: L.id, mode: "move", dx: p.x - L.x, dy: p.y - L.y };
        needCp.current = true; e.currentTarget.setPointerCapture(e.pointerId); return;
      }
    }
    setSel(null);
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!ready || comparing) return;
    const p = ptr(e);
    if (stroking.current && subject) {
      const q = toFg(subject, p, fg.current!);
      strokeFg(stroking.current, q, p.k);
      stroking.current = q;
      return;
    }
    const d = drag.current, s = sRef.current;
    if (!d || !s) return;
    const cur = s.layers.find((l) => l.id === d.id);
    if (!cur) return;
    if (needCp.current) { push(false); needCp.current = false; }
    if (d.mode === "move") patchL(cur.id, { x: p.x - d.dx, y: p.y - d.dy });
    else if (d.mode === "scale") {
      const r = Math.hypot(p.x - cur.x, p.y - cur.y) / d.d0;
      patchL(cur.id, cur.type === "text" ? { size: clamp(d.v0 * r, 1, 60) } : { scale: clamp(d.v0 * r, 0.02, 12) });
    } else {
      let rot = d.r0 + ((Math.atan2(p.y - cur.y, p.x - cur.x) - d.a0) * 180) / Math.PI;
      rot = ((((rot + 180) % 360) + 360) % 360) - 180;
      if (Math.abs(rot) < 3) rot = 0;
      patchL(cur.id, { rot });
    }
  };
  const onUp = () => { drag.current = null; stroking.current = null; needCp.current = false; };

  const del = useCallback(() => {
    const s = sRef.current;
    if (!s || !sel || sel === "subject") return;
    push(false);
    setS({ ...s, layers: s.layers.filter((l) => l.id !== sel) });
    setSel(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);
  const dup = () => {
    if (!selL || selL.type === "subject") return;
    const n = { ...selL, id: uid(), x: selL.x + 40, y: selL.y + 40 } as Layer;
    act((s) => ({ ...s, layers: [...s.layers, n] }));
    setSel(n.id);
  };
  const order = (dir: 1 | -1) =>
    act((s) => {
      const i = s.layers.findIndex((l) => l.id === sel), j = i + dir;
      if (i < 0 || j < 0 || j >= s.layers.length) return s;
      const a = [...s.layers];
      [a[i], a[j]] = [a[j], a[i]];
      return { ...s, layers: a };
    });

  useEffect(() => {
    if (!ready) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      else if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
      else if (e.key === "Delete" || e.key === "Backspace") del();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [del, ready]);

  const addText = (size: number, bold: boolean, label: string) => {
    if (!S) return;
    const L: TextL = { id: uid(), type: "text", text: label, font: "source", size, bold, italic: false, underline: false, upper: false, align: "center", color: "#111827", stroke: 0, strokeColor: "#ffffff", x: S.W / 2, y: S.H * 0.16, rot: 0, opacity: 1 };
    act((s) => ({ ...s, layers: [...s.layers, L] }));
    setSel(L.id);
  };
  const addImage = (f?: File) => {
    if (!f || !S) return;
    const img = new Image();
    img.onload = () => {
      const L: ImageL = { id: uid(), type: "image", img, scale: (0.35 * S.W) / img.width, flip: false, x: S.W / 2, y: S.H / 2, rot: 0, opacity: 1 };
      act((s) => ({ ...s, layers: [...s.layers, L] }));
      setSel(L.id);
    };
    img.src = URL.createObjectURL(f);
  };
  const pickBgPhoto = (f?: File) => {
    if (!f) return;
    const img = new Image();
    img.onload = () => setBg({ kind: "image", img, blur: 0 });
    img.src = URL.createObjectURL(f);
  };
  const applyPreset = (p: (typeof PRESETS)[number]) =>
    act((s) => ({ ...s, bg: p.bg, layers: s.layers.map((L) => (L.type === "subject" ? { ...L, shadow: { ...L.shadow, on: !!p.shadow } } : L)) }));
  const resize = (w: number, h: number) => {
    if (!S) return;
    const W2 = w || Math.round(fg.current!.width * Math.min(1, MAX_WORK / Math.max(fg.current!.width, fg.current!.height)));
    const H2 = h || Math.round(fg.current!.height * Math.min(1, MAX_WORK / Math.max(fg.current!.width, fg.current!.height)));
    act((s) => {
      const rx = W2 / s.W, ry = H2 / s.H, rs = Math.min(rx, ry);
      return { ...s, W: W2, H: H2, layers: s.layers.map((L) => ({ ...L, x: L.x * rx, y: L.y * ry, ...(L.type !== "text" ? { scale: L.scale * rs } : {}) }) as Layer) };
    });
  };
  const pickTool = (id: ToolId) => {
    setTool(id);
    setMenu(null);
    if (id === "refine") setSel(null);
    if (id === "adjust" || id === "shadow") setSel("subject");
  };

  const download = (fmt: "png" | "jpeg" | "webp") => {
    const v = view.current;
    if (!v) return;
    draw(false);
    let src = v;
    if (fmt !== "png") {
      src = document.createElement("canvas");
      src.width = v.width; src.height = v.height;
      const c = src.getContext("2d")!;
      c.fillStyle = "#ffffff"; c.fillRect(0, 0, src.width, src.height); c.drawImage(v, 0, 0);
    }
    src.toBlob((b) => b && saveBlob(b, `${fileName.trim() || "image"}.${fmt === "jpeg" ? "jpg" : fmt}`), `image/${fmt}`, 0.95);
    draw(true);
    setMenu(null);
  };

  /* Stage size → exact fit box (same ratio as the uploaded image) */
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => { setCw(el.clientWidth); setCh(el.clientHeight); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);

  const pad = cw < 640 ? 8 : 36;
  const availW = Math.max(80, cw - pad * 2);
  const availH = Math.max(80, ch - pad * 2);
  const boxRatio = S ? S.W / S.H : ratio;
  const fitW = Math.max(40, Math.min(availW, availH * boxRatio));
  const fitH = fitW / boxRatio;

  const canUndo = hist.current.length > 0, canRedo = fut.current.length > 0;
  const textSel = selL?.type === "text" ? (selL as TextL) : null;
  const imgSel = selL?.type === "image" ? (selL as ImageL) : null;

  const Transform = ({ L }: { L: SubjectL | ImageL }) => {
    if (!S) return null;
    const natW = L.type === "subject" ? fg.current!.width : L.img.width;
    return (
      <div className="space-y-4">
        <Range label="Size" value={((natW * L.scale) / S.W) * 100} min={3} max={250} unit="%" onStart={() => push(false)} onChange={(v) => patchL(L.id, { scale: ((v / 100) * S.W) / natW })} />
        <Range label="Rotate" value={L.rot} min={-180} max={180} unit="°" onStart={() => push(false)} onChange={(v) => patchL(L.id, { rot: v })} />
        <Range label="Opacity" value={L.opacity * 100} min={5} max={100} unit="%" onStart={() => push(false)} onChange={(v) => patchL(L.id, { opacity: v / 100 })} />
        <div className="flex gap-2">
          <button onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.id === L.id ? ({ ...l, flip: !(l as SubjectL).flip } as Layer) : l)) }))} className={`${softBtn} flex-1`}><Icon d="flip" className="h-4 w-4" /> Flip</button>
          <button onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.id === L.id ? { ...l, x: s.W / 2, y: s.H / 2 } : l)) }))} className={`${softBtn} flex-1`}>Center</button>
        </div>
      </div>
    );
  };

  const layerThumb = (L: Layer) =>
    L.type === "subject" ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={result} alt="Cutout" className="h-full w-full object-contain p-1" />
    ) : L.type === "image" ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={L.img.src} alt="Image layer" className="h-full w-full object-contain p-1" />
    ) : (
      <span className="px-1 text-[11px] font-bold leading-tight text-slate-700">{L.text.slice(0, 6)}</span>
    );

  const iconBtn = "grid h-9 w-9 place-items-center rounded-lg text-slate-600 transition hover:bg-blue-50 hover:text-blue-700 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-600";

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-50 text-slate-900">
      <style>{`
        .ebg-scroll{scrollbar-width:thin;scrollbar-color:#cbd5e1 transparent}
        .ebg-scroll::-webkit-scrollbar{width:6px;height:6px}
        .ebg-scroll::-webkit-scrollbar-track{background:transparent}
        .ebg-scroll::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:9999px;transition:background-color .15s ease}
        .ebg-scroll:hover::-webkit-scrollbar-thumb,.ebg-scroll::-webkit-scrollbar-thumb:hover{background:#2563eb}
        .ebg-slider{-webkit-appearance:none;appearance:none;height:4px;border-radius:9999px;background:#dbeafe;outline:none;cursor:pointer}
        .ebg-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:9999px;background:#2563eb;border:2px solid #fff;box-shadow:0 1px 4px rgba(37,99,235,.45);cursor:pointer;transition:transform .12s ease}
        .ebg-slider::-webkit-slider-thumb:hover{transform:scale(1.15);background:#1d4ed8}
        .ebg-slider::-moz-range-thumb{width:16px;height:16px;border-radius:9999px;background:#2563eb;border:2px solid #fff;box-shadow:0 1px 4px rgba(37,99,235,.45);cursor:pointer}
        .ebg-stage{background-color:#eef2f9}
      `}</style>

      {/* ───── TOP BAR ───── */}
      <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-1">
          <button type="button" onClick={onExit} aria-label="Back to home" title="Back to home" className={iconBtn}>
            <Icon d="back" className="h-5 w-5" />
          </button>
          <button type="button" onClick={onExit} className="flex items-center gap-2 rounded-lg px-1.5 py-0.5 transition hover:bg-blue-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="EraseBG" className="h-12 w-auto" />
            <span className="hidden text-[18px] font-extrabold tracking-tight text-slate-900 min-[380px]:inline">
              Erase<span className="text-blue-600">BG</span>
            </span>
          </button>
        </div>

        {ready ? (
          <>
            <input
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              aria-label="File name"
              className="absolute left-1/2 hidden h-9 w-56 -translate-x-1/2 rounded-lg border border-transparent bg-slate-100 px-3 text-center text-[13px] font-semibold text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white lg:block"
            />
            <div className="flex items-center gap-0.5 sm:gap-1">
              <button onClick={undo} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl+Z)" className={iconBtn}><Icon d="undo" className="h-[18px] w-[18px]" /></button>
              <button onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl+Shift+Z)" className={iconBtn}><Icon d="redo" className="h-[18px] w-[18px]" /></button>
              <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />
              <button
                type="button"
                onClick={() => setComparing((c) => !c)}
                aria-pressed={comparing}
                aria-label="Compare with original"
                title="Compare with original"
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[14px] font-semibold transition ${comparing ? "bg-blue-600 text-white" : "text-slate-700 hover:bg-blue-50 hover:text-blue-700"}`}
              >
                <Icon d="compare" className="h-4 w-4" />
                <span className="hidden sm:inline">Compare</span>
              </button>

              <div className="relative ml-1">
                <button onClick={() => setMenu(menu === "dl" ? null : "dl")} aria-label="Download" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-blue-700 sm:px-4">
                  <Icon d="download" className="h-4 w-4" /> <span className="hidden min-[420px]:inline">Download</span>
                </button>
                {menu === "dl" && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                    <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                      {([["png", "PNG", "Keeps transparency"], ["jpeg", "JPG", "White background"], ["webp", "WEBP", "Smaller file"]] as const).map(([f, l, d]) => (
                        <button key={f} onClick={() => download(f)} className="block w-full rounded-lg px-3 py-2.5 text-left transition hover:bg-blue-50">
                          <span className="block text-[14px] font-bold text-slate-900">{l}</span>
                          <span className="block text-[12px] text-slate-500">{d}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="relative">
                <button onClick={() => setMenu(menu === "more" ? null : "more")} aria-label="More" className={iconBtn}><Icon d="dots" className="h-4 w-4" /></button>
                {menu === "more" && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                    <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                      <button onClick={onRestart} className="block w-full rounded-lg px-3 py-2.5 text-left text-[14px] font-semibold text-slate-800 hover:bg-blue-50">Reset all edits</button>
                      <button onClick={onExit} className="block w-full rounded-lg px-3 py-2.5 text-left text-[14px] font-semibold text-slate-800 hover:bg-blue-50">New image</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-[13px] font-semibold text-blue-700">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" />
            Processing…
          </span>
        )}
      </header>

      {/* ───── STUDIO BODY ───── */}
      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        {/* TOOL RAIL — left on desktop, bottom on mobile */}
        {ready && (
          <nav
            aria-label="Editor tools"
            className="ebg-scroll order-3 flex shrink-0 gap-1.5 overflow-x-auto overscroll-x-contain border-t border-slate-200 bg-white px-2 py-1.5 md:order-1 md:w-[78px] md:flex-col md:gap-1 md:overflow-y-auto md:overflow-x-hidden md:border-r md:border-t-0 md:p-2"
          >
            {TOOLS.map((t) => {
              const active = tool === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => pickTool(t.id)}
                  aria-pressed={active}
                  className={`flex min-w-[68px] shrink-0 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[12px] transition md:w-full md:min-w-0 md:gap-1 md:px-1.5 md:py-2 md:text-[11px] ${
                    active ? "bg-blue-600 font-bold text-white shadow-sm" : "font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  <Icon d={t.icon} className="h-5 w-5" />
                  <span className="whitespace-nowrap">{t.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* CANVAS STAGE */}
        <main className="ebg-stage relative order-1 min-h-0 flex-1 overflow-hidden md:order-2">
          <div ref={stageRef} className="ebg-scroll absolute inset-0 flex overflow-auto">
            {!result ? (
              <div className="m-auto"><ProcessingCanvas original={original} w={fitW} h={fitH} /></div>
            ) : !ready ? (
              <span className="m-auto h-9 w-9 animate-spin rounded-full border-[3px] border-blue-200 border-t-blue-600" role="status" aria-label="Loading editor" />
            ) : (
              <div style={{ padding: pad }} className="relative m-auto shrink-0">
                <canvas
                  ref={view}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                  style={{ touchAction: "none", width: (fitW * zoom) / 100, height: (fitH * zoom) / 100 }}
                  className={`block rounded-xl bg-white shadow-[0_16px_48px_rgba(15,23,42,0.16)] ring-1 ring-slate-900/10 ${checker} ${
                    comparing ? "cursor-default" : tool === "refine" ? "cursor-crosshair" : "cursor-move"
                  }`}
                />
                {comparing && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={original}
                    alt="Original photo comparison"
                    className="pointer-events-none absolute rounded-xl bg-white object-fill"
                    style={{ left: pad, top: pad, width: (fitW * zoom) / 100, height: (fitH * zoom) / 100 }}
                  />
                )}
              </div>
            )}
          </div>

          {/* Layer quick actions */}
          {ready && selL && tool !== "refine" && !comparing && (
            <div className="absolute left-1/2 top-2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-slate-200 bg-white p-1 shadow-md">
              <button onClick={() => order(-1)} title="Send backward" aria-label="Send backward" className="grid h-8 w-8 place-items-center rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700"><Icon d="down" className="h-4 w-4" /></button>
              <button onClick={() => order(1)} title="Bring forward" aria-label="Bring forward" className="grid h-8 w-8 place-items-center rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700"><Icon d="up" className="h-4 w-4" /></button>
              {selL.type !== "subject" && (
                <>
                  <button onClick={dup} title="Duplicate" aria-label="Duplicate" className="grid h-8 w-8 place-items-center rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700"><Icon d="copy" className="h-4 w-4" /></button>
                  <button onClick={del} title="Delete" aria-label="Delete" className="grid h-8 w-8 place-items-center rounded-lg text-red-600 hover:bg-red-50"><Icon d="trash" className="h-4 w-4" /></button>
                </>
              )}
            </div>
          )}

          {ready && tool === "refine" && (
            <span className="absolute left-1/2 top-2 z-10 hidden -translate-x-1/2 rounded-full bg-blue-600 px-4 py-1.5 md:block text-[13px] font-semibold text-white shadow-md">
              {mode === "erase" ? "Paint to erase" : "Paint to restore"}
            </span>
          )}

          {/* Zoom controls */}
          {ready && (
            <div className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-0.5 rounded-xl border border-slate-200 bg-white p-1 shadow-md">
              <button type="button" onClick={() => setZoom((z) => clamp(z - 15, 40, 220))} aria-label="Zoom out" title="Zoom out" className="grid h-8 w-8 place-items-center rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700"><Icon d="minus" className="h-4 w-4" /></button>
              <button type="button" onClick={() => setZoom(100)} aria-label="Fit to screen" title="Fit to screen" className="hidden h-8 md:grid w-8 place-items-center rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700"><Icon d="fit" className="h-4 w-4" /></button>
              <button type="button" onClick={() => setZoom((z) => clamp(z + 15, 40, 220))} aria-label="Zoom in" title="Zoom in" className="grid h-8 w-8 place-items-center rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700"><Icon d="plus" className="h-4 w-4" /></button>
              <span className="hidden min-w-[42px] px-1.5 md:inline text-center text-[12px] font-bold text-slate-500">{zoom}%</span>
            </div>
          )}
        </main>

        {/* INSPECTOR — right on desktop, sheet above the tool bar on mobile */}
        {ready && S && (
          <aside className="ebg-scroll order-2 max-h-[24vh] shrink-0 overflow-y-auto border-t border-slate-200 bg-white p-3 md:order-3 md:max-h-none md:w-[320px] md:border-l md:border-t-0 md:p-5">
            {tool === "templates" && (
              <div>
                <H3>Templates</H3>
                <Hint>One-click studio backdrops</Hint>
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {PRESETS.map((p) => (
                    <button key={p.name} onClick={() => applyPreset(p)} className="group text-center">
                      <span className={`relative block aspect-square overflow-hidden rounded-xl ring-1 ring-slate-200 transition group-hover:ring-2 group-hover:ring-blue-600 ${p.bg.kind === "transparent" ? `bg-white ${checker}` : ""}`} style={{ background: cssBg(p.bg) }}>
                        {p.bg.kind === "original" && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={original} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover blur-[3px]" />
                        )}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={result} alt="" className="absolute inset-0 h-full w-full object-contain p-2" style={p.shadow ? { filter: "drop-shadow(0 6px 6px rgba(0,0,0,.3))" } : undefined} />
                      </span>
                      <span className="mt-1 block text-[12px] font-medium text-slate-700">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tool === "text" && (
              <div>
                <H3>Text</H3>
                <div className="mt-3 space-y-2">
                  <button onClick={() => addText(11, true, "Add a heading")} className="block w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-left text-[20px] font-extrabold hover:bg-blue-50">Add a heading</button>
                  <button onClick={() => addText(6.5, true, "Add a subheading")} className="block w-full rounded-xl bg-slate-100 px-3.5 py-2 text-left text-[15px] font-bold hover:bg-blue-50">Add a subheading</button>
                  <button onClick={() => addText(4, false, "Add body text")} className="block w-full rounded-xl bg-slate-100 px-3.5 py-2 text-left text-[13px] hover:bg-blue-50">Add body text</button>
                </div>
                {textSel ? (
                  <div className="mt-5 space-y-4 border-t border-slate-200 pt-4">
                    <textarea value={textSel.text} rows={2} onFocus={() => push(false)} onChange={(e) => patchL(textSel.id, { text: e.target.value })} className="w-full resize-none rounded-xl border border-transparent bg-slate-100 px-3 py-2 text-[14px] outline-none focus:border-blue-400 focus:bg-white" />
                    <div>
                      <Label>Font</Label>
                      <div className="ebg-scroll grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                        {FONTS.map((f) => (
                          <button key={f.key} onClick={() => { push(false); patchL(textSel.id, { font: f.key }); }} style={{ fontFamily: f.family }} className={`truncate rounded-lg px-2.5 py-2 text-left text-[13px] ring-1 transition ${textSel.font === f.key ? "bg-blue-600 text-white ring-blue-600" : "bg-white text-slate-800 ring-slate-200 hover:bg-blue-50"}`}>
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <Range label="Font size" value={textSel.size} min={1} max={40} step={0.5} onStart={() => push(false)} onChange={(v) => patchL(textSel.id, { size: v })} />
                    <div className="flex flex-wrap gap-1.5">
                      <Tgl on={textSel.bold} label="Bold" onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.id === textSel.id ? ({ ...l, bold: !textSel.bold } as Layer) : l)) }))}><b>B</b></Tgl>
                      <Tgl on={textSel.italic} label="Italic" onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.id === textSel.id ? ({ ...l, italic: !textSel.italic } as Layer) : l)) }))}><i className="font-serif">I</i></Tgl>
                      <Tgl on={textSel.underline} label="Underline" onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.id === textSel.id ? ({ ...l, underline: !textSel.underline } as Layer) : l)) }))}><u>U</u></Tgl>
                      <Tgl on={textSel.upper} label="Uppercase" onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.id === textSel.id ? ({ ...l, upper: !textSel.upper } as Layer) : l)) }))}>Aa</Tgl>
                      {([["left", "alignL"], ["center", "alignC"], ["right", "alignR"]] as const).map(([a, ic]) => (
                        <Tgl key={a} on={textSel.align === a} label={`Align ${a}`} onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.id === textSel.id ? ({ ...l, align: a } as Layer) : l)) }))}><Icon d={ic} className="h-4 w-4" /></Tgl>
                      ))}
                    </div>
                    <div>
                      <Label>Color</Label>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <input type="color" value={textSel.color} onFocus={() => push(false)} onChange={(e) => patchL(textSel.id, { color: e.target.value })} aria-label="Text color" className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0" />
                        {COLORS.slice(0, 8).map((c) => (
                          <button key={c} onClick={() => { push(false); patchL(textSel.id, { color: c }); }} aria-label={`Color ${c}`} style={{ background: c }} className={`h-7 w-7 rounded-full ring-2 ${textSel.color === c ? "ring-blue-600" : "ring-slate-200"}`} />
                        ))}
                      </div>
                    </div>
                    <Range label="Opacity" value={textSel.opacity * 100} min={5} max={100} unit="%" onStart={() => push(false)} onChange={(v) => patchL(textSel.id, { opacity: v / 100 })} />
                    <Range label="Rotate" value={textSel.rot} min={-180} max={180} unit="°" onStart={() => push(false)} onChange={(v) => patchL(textSel.id, { rot: v })} />
                    <div>
                      <Range label="Outline" value={textSel.stroke} min={0} max={10} step={0.5} onStart={() => push(false)} onChange={(v) => patchL(textSel.id, { stroke: v })} />
                      {textSel.stroke > 0 && (
                        <input type="color" value={textSel.strokeColor} onFocus={() => push(false)} onChange={(e) => patchL(textSel.id, { strokeColor: e.target.value })} aria-label="Outline color" className="mt-2 h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0" />
                      )}
                    </div>
                  </div>
                ) : (
                  <Hint>Add text, then drag it on the canvas to position.</Hint>
                )}
              </div>
            )}

            {tool === "image" && (
              <div>
                <H3>Add image</H3>
                <Hint>Add a logo, sticker or photo layer.</Hint>
                <input ref={imgInput} type="file" accept="image/*" hidden onChange={(e) => { addImage(e.target.files?.[0]); e.target.value = ""; }} />
                <button onClick={() => imgInput.current?.click()} className={`${primaryBtn} mt-4 w-full`}><Icon d="upload" className="h-4 w-4" /> Upload image</button>
                {imgSel && <div className="mt-5 border-t border-slate-200 pt-4"><Transform L={imgSel} /></div>}
              </div>
            )}

            {tool === "background" && (
              <div className="space-y-5">
                <H3>Background</H3>
                <div>
                  <Label>Color</Label>
                  <div className="flex flex-wrap items-center gap-2">
                    <button onClick={() => setBg({ kind: "transparent" })} aria-label="Transparent" title="Transparent" className={`h-8 w-8 rounded-full ring-2 ${checker} ${S.bg.kind === "transparent" ? "ring-blue-600 ring-offset-1" : "ring-slate-300"}`} />
                    {COLORS.map((c) => (
                      <button key={c} onClick={() => setBg({ kind: "color", color: c })} aria-label={`Color ${c}`} style={{ background: c }} className={`h-8 w-8 rounded-full ring-2 ${S.bg.kind === "color" && S.bg.color === c ? "ring-blue-600 ring-offset-1" : "ring-slate-300"}`} />
                    ))}
                    <label className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-blue-50 text-blue-700 ring-2 ring-blue-200" title="Custom color">
                      <Icon d="plus" className="h-4 w-4" />
                      <input type="color" className="sr-only" onFocus={() => push(false)} onChange={(e) => setS((s) => (s ? { ...s, bg: { kind: "color", color: e.target.value } } : s))} />
                    </label>
                  </div>
                </div>
                <div>
                  <Label>Gradient</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {GRADS.map((g, i) => (
                      <button key={i} onClick={() => setBg({ kind: "gradient", ...g })} aria-label={`Gradient ${i + 1}`} style={{ background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})` }} className="aspect-square rounded-xl ring-1 ring-slate-200 hover:ring-2 hover:ring-blue-600" />
                    ))}
                  </div>
                  {S.bg.kind === "gradient" && (
                    <div className="mt-3 space-y-3">
                      <div className="flex items-center gap-3 text-[13px] font-semibold">
                        From <input type="color" value={S.bg.from} onFocus={() => push(false)} onChange={(e) => setS((s) => (s && s.bg.kind === "gradient" ? { ...s, bg: { ...s.bg, from: e.target.value } } : s))} className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0" />
                        To <input type="color" value={S.bg.to} onFocus={() => push(false)} onChange={(e) => setS((s) => (s && s.bg.kind === "gradient" ? { ...s, bg: { ...s.bg, to: e.target.value } } : s))} className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0" />
                      </div>
                      <Range label="Angle" value={S.bg.angle} min={0} max={360} unit="°" onStart={() => push(false)} onChange={(v) => setS((s) => (s && s.bg.kind === "gradient" ? { ...s, bg: { ...s.bg, angle: v } } : s))} />
                    </div>
                  )}
                </div>
                <div>
                  <Label>Photo</Label>
                  <input ref={bgInput} type="file" accept="image/*" hidden onChange={(e) => { pickBgPhoto(e.target.files?.[0]); e.target.value = ""; }} />
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => bgInput.current?.click()} className={softBtn}><Icon d="image" className="h-4 w-4" /> Upload photo</button>
                    <button onClick={() => setBg({ kind: "original", blur: 30 })} className={softBtn}>Blurred original</button>
                  </div>
                  {(S.bg.kind === "image" || S.bg.kind === "original") && (
                    <div className="mt-3">
                      <Range label="Blur" value={S.bg.blur} min={0} max={80} onStart={() => push(false)} onChange={(v) => setS((s) => (s && (s.bg.kind === "image" || s.bg.kind === "original") ? { ...s, bg: { ...s.bg, blur: v } } : s))} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {tool === "refine" && (
              <div className="space-y-4">
                <H3>Retouch</H3>
                <Hint>Paint directly on the image to erase or restore details.</Hint>
                <div className="grid grid-cols-2 gap-2">
                  {(["erase", "restore"] as const).map((m) => (
                    <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-bold transition ${mode === m ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-800 hover:bg-slate-200"}`}>
                      <Icon d={m === "erase" ? "erase" : "brush"} className="h-4 w-4" /> {m === "erase" ? "Erase" : "Restore"}
                    </button>
                  ))}
                </div>
                <Range label="Brush size" value={brush} min={5} max={160} unit="px" onChange={setBrush} />
              </div>
            )}

            {tool === "resize" && (
              <div className="space-y-4">
                <H3>Resize</H3>
                <Hint>Current: {S.W} × {S.H}px</Hint>
                <div className="grid grid-cols-2 gap-2">
                  {SIZES.map((s) => (
                    <button key={s.label} onClick={() => resize(s.w, s.h)} className={`rounded-xl px-3 py-2.5 text-left ring-1 transition hover:bg-blue-50 ${S.W === s.w && S.H === s.h ? "bg-blue-50 ring-blue-600" : "bg-white ring-slate-200"}`}>
                      <span className="block text-[13px] font-bold text-slate-900">{s.label}</span>
                      <span className="block text-[11px] text-slate-500">{s.w ? `${s.w} × ${s.h}` : "Fit to photo"}</span>
                    </button>
                  ))}
                </div>
                <CustomSize w={S.W} h={S.H} onApply={resize} />
              </div>
            )}

            {tool === "shadow" && subject && (
              <div className="space-y-4">
                <H3>Shadow</H3>
                <button onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.type === "subject" ? { ...l, shadow: { ...l.shadow, on: !l.shadow.on } } : l)) }))} role="switch" aria-checked={subject.shadow.on} className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-bold transition ${subject.shadow.on ? "bg-blue-50 text-blue-800" : "bg-slate-100 text-slate-700"}`}>
                  Drop shadow
                  <span className={`h-5 w-10 rounded-full p-0.5 transition ${subject.shadow.on ? "bg-blue-600" : "bg-slate-300"}`}><span className={`block h-4 w-4 rounded-full bg-white transition ${subject.shadow.on ? "translate-x-5" : ""}`} /></span>
                </button>
                {subject.shadow.on && (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {[["Soft", { blur: 30, x: 0, y: 20, opacity: 35 }], ["Hard", { blur: 0, x: 20, y: 20, opacity: 40 }], ["Float", { blur: 40, x: 0, y: 50, opacity: 30 }]].map(([n, v]) => (
                        <button key={n as string} onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.type === "subject" ? { ...l, shadow: { ...l.shadow, ...(v as object) } } : l)) }))} className="rounded-lg bg-slate-100 px-2 py-2 text-[12px] font-semibold hover:bg-blue-50 hover:text-blue-700">{n as string}</button>
                      ))}
                    </div>
                    {([["Opacity", "opacity", 0, 100], ["Blur", "blur", 0, 80], ["Offset X", "x", -60, 60], ["Offset Y", "y", -60, 60]] as const).map(([l, key, mn, mx]) => (
                      <Range key={key} label={l} value={subject.shadow[key]} min={mn} max={mx} onStart={() => push(false)} onChange={(v) => patchL("subject", { shadow: { ...subject.shadow, [key]: v } })} />
                    ))}
                    <label className="flex items-center gap-3 text-[13px] font-semibold">Color <input type="color" value={subject.shadow.color} onFocus={() => push(false)} onChange={(e) => patchL("subject", { shadow: { ...subject.shadow, color: e.target.value } })} className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0" /></label>
                  </>
                )}
              </div>
            )}

            {tool === "adjust" && subject && (
              <div className="space-y-5">
                <H3>Adjust cutout</H3>
                <Hint>Drag the cutout on the canvas, or use the controls below.</Hint>
                <Transform L={subject} />
                <div className="space-y-4 border-t border-slate-200 pt-4">
                  {([["Brightness", "brightness"], ["Contrast", "contrast"], ["Saturation", "saturation"]] as const).map(([l, key]) => (
                    <Range key={key} label={l} value={subject.adj[key]} min={0} max={200} unit="%" onStart={() => push(false)} onChange={(v) => patchL("subject", { adj: { ...subject.adj, [key]: v } })} />
                  ))}
                  <button onClick={() => act((s) => ({ ...s, layers: s.layers.map((l) => (l.type === "subject" ? { ...l, adj: { ...defAdj } } : l)) }))} className={softBtn}>Reset adjustments</button>
                </div>
              </div>
            )}

            {/* Layers */}
            <div className="mt-6 border-t border-slate-200 pt-4">
              <Label>Layers</Label>
              <div className="flex flex-wrap gap-2">
                {[...S.layers].reverse().map((L) => (
                  <button
                    key={L.id}
                    onClick={() => { setSel(L.id); if (tool === "refine") setTool("background"); }}
                    title={L.type === "text" ? L.text : L.type === "subject" ? "Cutout" : "Image"}
                    aria-label={`Select ${L.type} layer`}
                    className={`grid h-12 w-12 place-items-center overflow-hidden rounded-xl bg-white ring-2 transition ${checker} ${sel === L.id ? "ring-blue-600" : "ring-slate-200 hover:ring-blue-300"}`}
                  >
                    {layerThumb(L)}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function CustomSize({ w, h, onApply }: { w: number; h: number; onApply: (w: number, h: number) => void }) {
  const [cw, setCw] = useState(String(w));
  const [chh, setChh] = useState(String(h));
  useEffect(() => { setCw(String(w)); setChh(String(h)); }, [w, h]);
  const ok = +cw >= 50 && +chh >= 50 && +cw <= 6000 && +chh <= 6000;
  const field = "w-full rounded-lg border border-transparent bg-slate-100 px-3 py-2 text-[13px] outline-none focus:border-blue-400 focus:bg-white";
  return (
    <div className="border-t border-slate-200 pt-4">
      <Label>Custom size</Label>
      <div className="flex items-center gap-2">
        <input value={cw} onChange={(e) => setCw(e.target.value.replace(/\D/g, ""))} inputMode="numeric" aria-label="Width" className={field} />
        <span className="text-slate-400">×</span>
        <input value={chh} onChange={(e) => setChh(e.target.value.replace(/\D/g, ""))} inputMode="numeric" aria-label="Height" className={field} />
      </div>
      <button disabled={!ok} onClick={() => onApply(+cw, +chh)} className={`${primaryBtn} mt-2.5 w-full`}>Apply size</button>
      <p className="mt-1.5 text-[11px] text-slate-500">Between 50 and 6000 px.</p>
    </div>
  );
}