/**
 * Background removal wrapper: faster start, better edges.
 *
 *  - Big photos are shrunk to MAX_SIDE first (the model works at 1024px anyway), which makes
 *    decoding, mask scaling and export much faster.
 *  - WebGPU is used when the browser has it (several times faster), with an automatic CPU fallback.
 *  - The model files are cached by the browser, and warmUp() loads the model while the user is
 *    still choosing a photo.
 *  - The raw mask is cleaned by refineMatte() (see matte.ts).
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
function config(device: Device): Config {
  return {
    publicPath: `${window.location.origin}/imgly/`,
    device,
    fetchArgs: { cache: "force-cache" },
    output: { format: "image/x-rgba8" },
  };
}

/** Start loading the AI model in the background (safe to call many times). */
export function warmUp() {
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
  const raw = await segmentForeground(input, config(device));
  const buf = new Uint8Array(await raw.arrayBuffer());
  if (buf.length !== w * h * 4) throw new Error("Unexpected mask size");
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < mask.length; i++) mask[i] = buf[4 * i + 3];
  return mask;
}

/** Remove the background. Returns a transparent PNG. */
export async function removeBg(file: File): Promise<Blob> {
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