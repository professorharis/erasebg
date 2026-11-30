/**
 * Matte clean-up for @imgly/background-removal.
 *
 * The model predicts its mask at 1024x1024 and the library stretches it back to the photo size,
 * which leaves the usual problems:
 *   - faint "haze" where the background should be fully transparent
 *   - see-through patches inside the subject
 *   - small floating specks of background
 *   - a light halo of the old background colour around hair and edges
 *
 * refineMatte() fixes all four in plain TypeScript (no extra model, no dependencies).
 * It works on raw pixel arrays, so it can be unit-tested outside the browser.
 */

/* Levels: alpha at or below LO becomes fully transparent, at or above HI fully opaque. */
const LO = 14;
const HI = 238;
/* Floating blobs smaller than this share of the biggest object are treated as leftovers. */
const SPECK_RATIO = 0.004;
const SPECK_MIN_PX = 40;

/** Mean over a (2r+1) window, edges clamped. Separable running sum. */
function boxMean(src: Float32Array, dst: Float32Array, tmp: Float32Array, w: number, h: number, r: number) {
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let x = 0; x <= Math.min(r, w - 1); x++) sum += src[row + x];
    for (let x = 0; x < w; x++) {
      const lo = x - r < 0 ? 0 : x - r;
      const hi = x + r > w - 1 ? w - 1 : x + r;
      tmp[row + x] = sum / (hi - lo + 1);
      if (x + 1 + r < w) sum += src[row + x + 1 + r];
      if (x - r >= 0) sum -= src[row + x - r];
    }
  }
  const col = new Float64Array(w);
  for (let y = 0; y <= Math.min(r, h - 1); y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) col[x] += tmp[row + x];
  }
  for (let y = 0; y < h; y++) {
    const lo = y - r < 0 ? 0 : y - r;
    const hi = y + r > h - 1 ? h - 1 : y + r;
    const n = hi - lo + 1;
    const row = y * w;
    for (let x = 0; x < w; x++) dst[row + x] = col[x] / n;
    if (y + 1 + r < h) {
      const add = (y + 1 + r) * w;
      for (let x = 0; x < w; x++) col[x] += tmp[add + x];
    }
    if (y - r >= 0) {
      const sub = (y - r) * w;
      for (let x = 0; x < w; x++) col[x] -= tmp[sub + x];
    }
  }
}

/** Remove small disconnected blobs of alpha (4-connected). Edits `a` in place. */
function dropSpecks(a: Uint8ClampedArray, w: number, h: number) {
  const N = w * h;
  const T = 100;
  const lab = new Int32Array(N);
  const stack = new Int32Array(N);
  const areas: number[] = [0];
  let next = 1;
  for (let i = 0; i < N; i++) {
    if (a[i] < T || lab[i]) continue;
    let sp = 0;
    stack[sp++] = i;
    lab[i] = next;
    let area = 0;
    while (sp) {
      const p = stack[--sp];
      area++;
      const x = p % w;
      if (x > 0 && a[p - 1] >= T && !lab[p - 1]) { lab[p - 1] = next; stack[sp++] = p - 1; }
      if (x < w - 1 && a[p + 1] >= T && !lab[p + 1]) { lab[p + 1] = next; stack[sp++] = p + 1; }
      if (p >= w && a[p - w] >= T && !lab[p - w]) { lab[p - w] = next; stack[sp++] = p - w; }
      if (p < N - w && a[p + w] >= T && !lab[p + w]) { lab[p + w] = next; stack[sp++] = p + w; }
    }
    areas[next++] = area;
  }
  if (next <= 2) return; // zero or one object: nothing to compare against
  let largest = 0;
  for (let k = 1; k < next; k++) if (areas[k] > largest) largest = areas[k];
  const limit = Math.max(SPECK_MIN_PX, largest * SPECK_RATIO);
  const kill = new Uint8Array(next);
  let any = false;
  for (let k = 1; k < next; k++) if (areas[k] < limit && areas[k] < largest) { kill[k] = 1; any = true; }
  if (!any) return;
  for (let i = 0; i < N; i++) {
    if (!kill[lab[i]]) continue;
    a[i] = 0;
    // also clear the faint fringe around the speck
    if (i % w > 0 && a[i - 1] < T) a[i - 1] = 0;
    if (i % w < w - 1 && a[i + 1] < T) a[i + 1] = 0;
    if (i >= w && a[i - w] < T) a[i - w] = 0;
    if (i < N - w && a[i + w] < T) a[i + w] = 0;
  }
}

/**
 * Fill see-through patches inside the subject: regions that are not fully opaque, never reach
 * real background (alpha stays high), do not touch the image border and are small.
 */
function fillGhosts(a: Uint8ClampedArray, w: number, h: number) {
  const N = w * h;
  const SOLID = 250;
  let opaque = 0;
  for (let i = 0; i < N; i++) if (a[i] >= SOLID) opaque++;
  const maxArea = opaque * 0.03;
  if (maxArea < 1) return;
  const seen = new Uint8Array(N);
  const stack = new Int32Array(N);
  const members = new Int32Array(Math.ceil(maxArea) + 1);
  for (let i = 0; i < N; i++) {
    if (a[i] >= SOLID || seen[i]) continue;
    let sp = 0;
    stack[sp++] = i;
    seen[i] = 1;
    let area = 0, minA = 255, border = false;
    while (sp) {
      const p = stack[--sp];
      if (area < members.length) members[area] = p;
      area++;
      if (a[p] < minA) minA = a[p];
      const x = p % w;
      if (x === 0 || x === w - 1 || p < w || p >= N - w) border = true;
      if (x > 0 && a[p - 1] < SOLID && !seen[p - 1]) { seen[p - 1] = 1; stack[sp++] = p - 1; }
      if (x < w - 1 && a[p + 1] < SOLID && !seen[p + 1]) { seen[p + 1] = 1; stack[sp++] = p + 1; }
      if (p >= w && a[p - w] < SOLID && !seen[p - w]) { seen[p - w] = 1; stack[sp++] = p - w; }
      if (p < N - w && a[p + w] < SOLID && !seen[p + w]) { seen[p + w] = 1; stack[sp++] = p + w; }
    }
    if (!border && minA >= 110 && area <= maxArea) for (let k = 0; k < area; k++) a[members[k]] = 255;
  }
}

/**
 * @param rgba  RGBA pixels of the (opaque) photo. Alpha is overwritten, edge colours are cleaned.
 * @param mask  one byte per pixel from the model (0 = background, 255 = subject)
 * @returns     share of pixels that ended up opaque (0..1), handy as a sanity check
 */
export function refineMatte(rgba: Uint8ClampedArray, mask: ArrayLike<number>, w: number, h: number): number {
  const N = w * h;

  /* 1. Levels: kill haze, solidify nearly-opaque pixels */
  const out = new Uint8ClampedArray(N);
  const range = HI - LO;
  for (let i = 0; i < N; i++) {
    const t = (mask[i] - LO) / range;
    out[i] = (t <= 0 ? 0 : t >= 1 ? 1 : t) * 255;
  }

  /* 2. Remove tiny floating leftovers, fill see-through patches inside the subject */
  dropSpecks(out, w, h);
  fillGhosts(out, w, h);

  /* 3. Edge colour clean-up: pull halo colour towards the nearby solid subject colour.
        Done at half size on big photos (colour changes slowly, so this is cheap). */
  const s = Math.max(w, h) > 1200 ? 2 : 1;
  const sw = Math.ceil(w / s);
  const sh = Math.ceil(h / s);
  const SN = sw * sh;
  const Rs = new Float32Array(SN), Gs = new Float32Array(SN), Bs = new Float32Array(SN), Ss = new Float32Array(SN);
  for (let y = 0; y < h; y++) {
    const jr = ((y / s) | 0) * sw;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (out[i] < 250) continue;
      const j = jr + ((x / s) | 0);
      Rs[j] += rgba[4 * i];
      Gs[j] += rgba[4 * i + 1];
      Bs[j] += rgba[4 * i + 2];
      Ss[j]++;
    }
  }
  const tmp = new Float32Array(SN);
  const mR = new Float32Array(SN), mG = new Float32Array(SN), mB = new Float32Array(SN), mS = new Float32Array(SN);
  const rd = Math.max(2, Math.round(6 / s));
  boxMean(Rs, mR, tmp, sw, sh, rd);
  boxMean(Gs, mG, tmp, sw, sh, rd);
  boxMean(Bs, mB, tmp, sw, sh, rd);
  boxMean(Ss, mS, tmp, sw, sh, rd);

  let opaque = 0;
  for (let y = 0; y < h; y++) {
    const jr = ((y / s) | 0) * sw;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const a = out[i];
      if (a > 127) opaque++;
      if (a > 0 && a < 250) {
        const j = jr + ((x / s) | 0);
        const n = mS[j];
        if (n >= 0.3) {
          const k = (1 - a / 255) * 0.75;
          rgba[4 * i] += (mR[j] / n - rgba[4 * i]) * k;
          rgba[4 * i + 1] += (mG[j] / n - rgba[4 * i + 1]) * k;
          rgba[4 * i + 2] += (mB[j] / n - rgba[4 * i + 2]) * k;
        }
      }
      rgba[4 * i + 3] = a;
    }
  }
  return opaque / N;
}