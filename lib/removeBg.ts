/**
 * Background removal.
 *
 *  1. Main path: the Clipdrop API, called through our own server route (/api/remove-bg), so the
 *     API key never reaches the browser. Fast, and no 85MB model download for the visitor.
 *  2. Fallback: the in-browser model (@imgly/background-removal, files in /public/imgly) is used only if
 *     the API fails (no credits, rate limit, server error).
 *
 * Local path details: big photos are shrunk first, WebGPU is used when safe, the raw mask is cleaned
 * by refineMatte() (see matte.ts).
 */
import type { Config } from "@imgly/background-removal";
import { refineMatte } from "./matte";

const MAX_SIDE = 2048;

type Device = "gpu" | "cpu";
let gpuBroken = false;
let warming: Promise<void> | null = null;

/* The default model is fp16, which needs the "shader-f16" WebGPU feature. Many GPUs/drivers lack it,
   and then WebGPU throws validation errors, so in that case we go straight to CPU. */
let gpuCheck: Promise<boolean> | null = null;
function gpuUsable(): Promise<boolean> {
  if (gpuCheck) return gpuCheck;
  gpuCheck = (async () => {
    try {
      if (typeof navigator === "undefined" || !("gpu" in navigator)) return false;
      const adapter = await (navigator as Navigator & { gpu: { requestAdapter(): Promise<{ features: Set<string> } | null> } }).gpu.requestAdapter();
      return !!adapter && adapter.features.has("shader-f16");
    } catch {
      return false;
    }
  })();
  return gpuCheck;
}
const pickDevice = async (): Promise<Device> => ((await gpuUsable()) && !gpuBroken ? "gpu" : "cpu");

/* One config builder for both preload and run: the library reuses the loaded model only when they match. */
function config(device: Device, attempt = 0): Config {
  return {
    publicPath: `${window.location.origin}/imgly/`,
    device,
    // The library caches a failed model load per config, so a retry needs a different config (extra header).
    // Chunks that already downloaded come from the browser cache, so a retry only fetches what is missing.
    fetchArgs: attempt ? { cache: "force-cache", headers: { "x-retry": String(attempt) } } : { cache: "force-cache" },
    output: { format: "image/x-rgba8" },
  };
}

/** Kept so existing calls still work. The API path needs no warm-up (the local model loads only on fallback). */
export function warmUp() {}

/** Start loading the local AI model in the background (safe to call many times). */
function warmLocal() {
  if (warming || typeof window === "undefined") return;
  warming = pickDevice().then(async (device) => {
    try {
      const m = await import("@imgly/background-removal");
      await m.preload(config(device));
    } catch {
      if (device === "gpu") gpuBroken = true;
      warming = null;
    }
  });
}

const toBlob = (c: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Could not encode image"))), type, q));

async function decode(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file);
  } catch {
    const url = URL.createObjectURL(file);
    try {
      return await new Promise<HTMLImageElement>((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = () => rej(new Error("Could not read image"));
        i.src = url;
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

async function segment(input: Blob, w: number, h: number, device: Device): Promise<Uint8Array> {
  const { segmentForeground } = await import("@imgly/background-removal");
  let last: unknown;
  // retry a few times: a dropped connection while downloading the model should not fail the whole job
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const raw = await segmentForeground(input, config(device, attempt));
      const buf = new Uint8Array(await raw.arrayBuffer());
      if (buf.length !== w * h * 4) throw new Error("Unexpected mask size");
      const mask = new Uint8Array(w * h);
      for (let i = 0; i < mask.length; i++) mask[i] = buf[4 * i + 3];
      return mask;
    } catch (e) {
      last = e;
      console.warn(`Background removal attempt ${attempt + 1} failed`, e);
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw last;
}

/* ───────────── Clipdrop API path ───────────── */

/* Vercel functions accept request bodies up to 4.5MB, so we stay safely under that. */
const API_MAX_BYTES = 4 * 1024 * 1024;

async function removeBgApi(file: File): Promise<Blob> {
  const bmp = await decode(file);
  const sw = "naturalWidth" in bmp ? bmp.naturalWidth : bmp.width;
  const sh = "naturalHeight" in bmp ? bmp.naturalHeight : bmp.height;
  const k = Math.min(1, MAX_SIDE / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * k));
  const h = Math.max(1, Math.round(sh * k));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.fillStyle = "#fff";
  g.fillRect(0, 0, w, h);
  g.drawImage(bmp, 0, 0, w, h);
  if ("close" in bmp) bmp.close();

  // JPEG keeps the upload small; lower the quality until it fits the limit
  let upload = await toBlob(canvas, "image/jpeg", 0.92);
  for (let q = 0.85; upload.size > API_MAX_BYTES && q > 0.4; q -= 0.15) upload = await toBlob(canvas, "image/jpeg", q);
  if (upload.size > API_MAX_BYTES) throw new Error("Image too large for upload");

  const body = new FormData();
  body.append("image_file", upload, "image.jpg");
  const res = await fetch("/api/remove-bg", { method: "POST", body });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const out = await res.blob();
  if (!out.type.startsWith("image/")) throw new Error("API returned no image");
  return out;
}

/** Remove the background. Returns a transparent PNG. API first, in-browser model as a fallback. */
export async function removeBg(file: File): Promise<Blob> {
  try {
    return await removeBgApi(file);
  } catch (e) {
    console.warn("Clipdrop API failed, using the in-browser model instead", e);
    warmLocal();
    return removeBgLocal(file);
  }
}

/* ───────────── In-browser model path (fallback) ───────────── */

async function removeBgLocal(file: File): Promise<Blob> {
  const bmp = await decode(file);
  const sw = "naturalWidth" in bmp ? bmp.naturalWidth : bmp.width;
  const sh = "naturalHeight" in bmp ? bmp.naturalHeight : bmp.height;
  const k = Math.min(1, MAX_SIDE / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * k));
  const h = Math.max(1, Math.round(sh * k));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.imageSmoothingQuality = "high";
  g.fillStyle = "#fff";
  g.fillRect(0, 0, w, h);
  g.drawImage(bmp, 0, 0, w, h);
  if ("close" in bmp) bmp.close();

  // The model only needs a rough copy, so a fast JPEG is fine; colours below come from the canvas itself.
  const input = await toBlob(canvas, "image/jpeg", 0.92);
  const pixels = g.getImageData(0, 0, w, h);

  let mask: Uint8Array;
  if ((await pickDevice()) === "gpu") {
    try {
      mask = await segment(input, w, h, "gpu");
      // some GPUs return an empty or full mask; if so, double-check on CPU (without disabling WebGPU)
      let on = 0;
      for (let i = 0; i < mask.length; i += 7) if (mask[i] > 127) on++;
      const share = on / Math.ceil(mask.length / 7);
      if (share < 0.002 || share > 0.998) mask = await segment(input, w, h, "cpu");
    } catch (e) {
      console.warn("WebGPU path failed, switching to CPU", e);
      gpuBroken = true;
      mask = await segment(input, w, h, "cpu");
    }
  } else {
    mask = await segment(input, w, h, "cpu");
  }

  refineMatte(pixels.data, mask, w, h);
  g.clearRect(0, 0, w, h);
  g.putImageData(pixels, 0, 0);
  return toBlob(canvas, "image/png");
}