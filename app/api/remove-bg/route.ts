/* app/api/remove-bg/route.ts
   */

export const runtime = "nodejs";
export const maxDuration = 30;

const ENDPOINT = "https://clipdrop-api.co/remove-background/v1";
const MAX_BYTES = 4 * 1024 * 1024; // Vercel's request body limit is 4.5MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

/* Very simple per-IP limit (best effort: on serverless each instance has its own memory). */
const hits = new Map<string, number[]>();
const LIMIT = 15; // requests
const WINDOW_MS = 60_000;
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

const fail = (error: string, status: number) =>
  new Response(JSON.stringify({ error }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const key = process.env.CLIPDROP_API_KEY;
  if (!key) return fail("Server is not configured", 500);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip)) return fail("Too many requests", 429);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Invalid upload", 400);
  }
  const file = form.get("image_file");
  if (!(file instanceof File)) return fail("Missing image", 400);
  if (file.size > MAX_BYTES) return fail("Image too large", 413);
  if (!ALLOWED.includes(file.type)) return fail("Unsupported image type", 415);

  const upstream = new FormData();
  upstream.append("image_file", file, file.name || "image.jpg");

  let res: Response;
  try {
    res = await fetch(ENDPOINT, { method: "POST", headers: { "x-api-key": key }, body: upstream });
  } catch {
    return fail("Background service unreachable", 502);
  }
  if (!res.ok) {
    // 402 = out of credits, 429 = rate limited; everything else is reported as a gateway error
    return fail("Background service error", res.status === 402 || res.status === 429 ? res.status : 502);
  }

  return new Response(res.body, {
    headers: { "Content-Type": res.headers.get("content-type") || "image/png", "Cache-Control": "no-store" },
  });
}