"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Editor, Icon, ICONS, font, checker } from "./components/Editor";
import { removeBg, warmUp } from "../lib/removeBg";

/* ═══════════════════════ TYPE SCALE ═══════════════════════ */
const T = {
  h1: "text-[38px] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-[46px] md:text-[54px] text-balance",
  h2: "text-[30px] font-extrabold leading-[1.15] tracking-[-0.01em] sm:text-[38px] text-balance",
  h3: "text-[26px] font-extrabold leading-[1.18] tracking-[-0.01em] sm:text-[32px] text-balance",
  card: "text-[20px] font-bold leading-[1.25] tracking-[-0.005em]",
  lead: "text-[17px] leading-[1.6] text-balance md:text-[19px]",
  body: "text-[17px] leading-[1.65]",
  showcaseBody: "text-[18px] leading-[1.68] sm:text-[19px]",
  btn: "text-[17px] font-bold",
};

const BRAND = "EraseBG";
const MAX_MB = 10;
const SAMPLES = ["/samples/1.jpg", "/samples/2.jpg", "/samples/3.jpg", "/samples/4.jpg"];

/* ═══════════════════════ PAGE ═══════════════════════ */

type Job = { name: string; original: string; ratio: number; result?: string };

export default function Page() {
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState("");
  const [showStickyBar, setShowStickyBar] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const stickyInputRef = useRef<HTMLInputElement>(null);
  const runRef = useRef(0); // id of the latest background-removal run, so an old run can never overwrite a newer one
  const editing = !!job;

  /* Single image: upload → open editor immediately → remove background */
  const start = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) return setError("Please choose an image file (JPG, PNG or WEBP).");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`That file is larger than ${MAX_MB}MB. Please choose a smaller image.`);
    setError("");
    const run = ++runRef.current;
    warmUp();

    const originalUrl = URL.createObjectURL(file);
    const ratio = await new Promise<number>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 4 / 3);
      img.onerror = () => resolve(4 / 3);
      img.src = originalUrl;
    });

    setJob({ name: file.name.replace(/\.[^.]+$/, "") || "image", original: originalUrl, ratio });
    window.scrollTo({ top: 0 });

    try {
      const out = await removeBg(file);
      if (run !== runRef.current) return; // user left or started another image meanwhile
      setJob((j) => (j ? { ...j, result: URL.createObjectURL(out) } : j));
    } catch (e) {
      console.error(e);
      if (run !== runRef.current) return;
      URL.revokeObjectURL(originalUrl);
      setJob(null);
      setError("Could not remove the background. Please check your connection and try again.");
    }
  }, []);

  const startFromUrl = useCallback(
    async (url: string) => {
      try {
        const blob = await (await fetch(url)).blob();
        await start(new File([blob], url.split("/").pop()?.split("?")[0] || "image", { type: blob.type }));
      } catch {
        setError("Could not load that image. If it is a web link, the site may block downloads, so save it and upload the file instead.");
      }
    },
    [start]
  );

  useEffect(() => {
    if (editing) return;
    const onPaste = (e: ClipboardEvent) => {
      const f = e.clipboardData?.files?.[0];
      if (f) start(f);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [start, editing]);

  /* Lock body scroll while editor is open */
  useEffect(() => {
    if (!editing) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [editing]);

  /* Show sticky bottom bar when user scrolls past hero */
  useEffect(() => {
    if (job) {
      setShowStickyBar(false);
      return;
    }
    const checkScroll = () => {
      const el = heroRef.current;
      if (!el) return;
      setShowStickyBar(el.getBoundingClientRect().bottom < 80);
    };
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [job]);

  const reset = () => {
    runRef.current++; // cancel any removal still running
    if (job) {
      URL.revokeObjectURL(job.original);
      if (job.result) URL.revokeObjectURL(job.result);
    }
    setJob(null);
    window.scrollTo({ top: 0 });
  };

  /* Open Editor immediately on upload (tools hidden while processing) */
  if (job) {
    return (
      <div className={`${font.className} antialiased`}>
        <Editor original={job.original} result={job.result} ratio={job.ratio} name={job.name} onExit={reset} />
      </div>
    );
  }

  return (
    <div className={`${font.className} min-h-screen bg-white text-neutral-900 antialiased`}>
      <Header />

      {/* ───── HERO ───── */}
      <section ref={heroRef} className="bg-white">
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-10 lg:pt-16">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-16">
            <div>
              {/* headline */}
              <h1 className={`mt-5 ${T.h1}`}>
                Remove image background {" "}
                <span className="relative inline-block">
                  <span className="relative z-10 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">free</span>
                </span>
              </h1>

              {/* subtitle */}
              <p className={`mt-5 max-w-xl text-neutral-600 ${T.lead}`}>
                Instantly erase the background from any photo — portraits, products, or pets. Clean cutouts in one click.
              </p>

              {/* quick trust row */}
              <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-medium text-neutral-500">
                {["No watermark", "No sign-up", "PNG · JPG · WEBP"].map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-blue-600" aria-hidden>
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    {t}
                  </li>
                ))}
              </ul>

              <HeroStack />
            </div>
            <div>
              <UploadCard onFile={start} onUrl={startFromUrl} error={error} />
            </div>
          </div>
        </div>
      </section>

      {/* ───── HOW TO USE ───── */}
      <section id="how" className="relative scroll-mt-12 overflow-hidden bg-[#6c6cf5] py-20 text-white">
        <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/15" />
        <div className="mx-auto max-w-6xl px-5 text-center">
          <h2 className={T.h2}>How to use the background remover</h2>
          <p className={`mx-auto mt-4 max-w-2xl text-white/90 ${T.lead}`}>Three steps and no sign-up. Upload a photo, get a clean cutout, and download it.</p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { t: "1. Upload", d: "Choose a photo, drop it in, paste it from your clipboard, or load it from a link.", i: "upload" },
              { t: "2. Remove", d: "The background is removed automatically. No brushes or manual selections needed.", i: "image" },
              { t: "3. Download", d: "Edit if you want, then save your image as a transparent PNG.", i: "download" },
            ].map((s) => (
              <div key={s.t} className="rounded-2xl bg-white p-8 text-left text-neutral-900 shadow-xl">
                <Icon d={s.i as keyof typeof ICONS} className="h-9 w-9 text-blue-600" />
                <h3 className={`mt-4 ${T.card}`}>{s.t}</h3>
                <p className={`mt-2 text-neutral-600 ${T.body}`}>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── LARGE BEFORE / AFTER ───── */}
      <section className="mx-auto max-w-5xl px-5 py-24">
        <h2 className={`mb-10 text-center ${T.h2}`}>See the difference</h2>
        <Compare />
      </section>

      {/* ───── FEATURES ───── */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-12 px-5 pb-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { i: "sparkle", t: "Accurate AI cutout", d: "Clean edges on hair, fur, and fine product detail." },
            { i: "scissors", t: "One-click background removal", d: "The AI detects your subject and cuts it out, no manual selecting." },
            { i: "download", t: "Transparent or white background", d: "Export a transparent PNG or swap to a white background." },
            { i: "tag", t: "Free, no sign-up", d: "Remove background from photo online without signing up." },
          ].map((f) => (
            <div key={f.t} className="rounded-3xl bg-neutral-100 p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm">
                <Icon d={f.i as keyof typeof ICONS} className="h-6 w-6" />
              </span>
              <h3 className={`mt-5 ${T.card}`}>{f.t}</h3>
              <p className="mt-3 text-[16px] leading-[1.6] text-neutral-600">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───── SHOWCASE ───── */}
      <section id="showcase" className="mx-auto max-w-7xl scroll-mt-12 px-5 pb-24">
        <h2 className={`text-center ${T.h2}`}>Easily remove image backgrounds.</h2>
        <p className={`mx-auto mt-4 max-w-2xl text-center text-neutral-600 ${T.lead}`}>Photos, products, portraits. Get a clean cutout and keep working on it right here.</p>

        <div className="mt-20 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3 className={T.h3}>Remove the background from your photo</h3>
            <p className={`mt-5 text-neutral-600 ${T.showcaseBody}`}>
              Cut people out of busy, cluttered scenes for profile pictures, ID photos, YouTube thumbnails, resumes, and social media posts in seconds. Hair strands, glasses, clothing edges, and soft shadows stay crisp and natural without manual tracing.
            </p>
            <p className={`mt-4 text-neutral-600 ${T.showcaseBody}`}>
              Export a clean transparent PNG ready to drop onto any backdrop, or swap in solid studio colors and custom photos directly inside the workspace.
            </p>
          </div>
          <CheckerImage src="/showcase/photo.png" alt="Photo background removed example" />
        </div>

        <div className="mt-24 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <CheckerImage src="/showcase/product.png" alt="Product background removed example" className="order-2 lg:order-1" />
          <div className="order-1 lg:order-2">
            <h3 className={T.h3}>Remove the background from product images</h3>
            <p className={`mt-5 text-neutral-600 ${T.showcaseBody}`}>
              Create polished, high-converting product listings for your online store, Shopify, Amazon, or Etsy catalog without needing an expensive studio lightbox. Separate bottles, packaging, footwear, and accessories cleanly from any tabletop surface.
            </p>
            <p className={`mt-4 text-neutral-600 ${T.showcaseBody}`}>
              Switch instantly to a pure white marketplace background, add consistent brand colors across every SKU, and download crisp PNG assets ready for your storefront.
            </p>
          </div>
        </div>

        <div className="mt-24 grid items-center gap-12 rounded-[2rem] bg-neutral-100 p-8 sm:p-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <h3 className={T.h3}>Do more with your image</h3>
            <p className={`mt-5 text-neutral-600 ${T.showcaseBody}`}>
              Once the background is removed, keep designing without leaving the page. Replace the backdrop with custom photos or brand colors, add bold headline text with custom fonts and colors, drag and resize your cutout, add shadows, and fine-tune delicate edges using the precision Eraser and Restore brushes.
            </p>
            <p className={`mt-4 text-neutral-600 ${T.showcaseBody}`}>
              When everything looks sharp, download your finished PNG, JPG or WEBP and use it anywhere, from ad banners to social posts.
            </p>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-neutral-200 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/showcase/edit.jpg" loading="lazy" decoding="async" alt="Edited image example" onError={(e) => (e.currentTarget.style.opacity = "0")} className="block h-auto w-full" />
            <span className="absolute bottom-4 right-4 rounded-lg bg-white/95 px-3.5 py-2 text-sm font-semibold text-neutral-900 shadow backdrop-blur">
              Edit Your Image
            </span>
          </div>
        </div>
      </section>

      <Faq />
      <Footer />

      {/* ───── STICKY BAR (black glass blur) ───── */}
      {showStickyBar && !job && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/55 text-white shadow-[0_-8px_30px_rgba(0,0,0,0.25)] backdrop-blur-2xl supports-[backdrop-filter]:bg-black/45">
          <input
            ref={stickyInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) start(f);
              e.target.value = "";
            }}
          />
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt={BRAND} className="h-10 w-auto shrink-0" />
              <div className="flex min-w-0 items-baseline gap-3">
                <span className="shrink-0 text-[18px] font-extrabold tracking-tight text-white">{BRAND}</span>
                <span className="hidden truncate text-[16px] font-medium text-white/75 sm:inline">100% automatically remove the background from your image in 1 click</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { warmUp(); stickyInputRef.current?.click(); }}
              onPointerEnter={warmUp}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 text-[16px] font-bold text-neutral-950 shadow-sm transition hover:bg-neutral-200"
            >
              <Icon d="upload" className="h-5 w-5" /> Upload Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════ FAQ ═══════════════════════ */

const FAQS: [string, string][] = [
  ["What is the best background remover?", "The best background remover finds your subject automatically and separates it from the background with clean edges, without manual selecting. This tool does exactly that and works on people, products, pets and logos."],
  ["How accurate is the background removal?", "It handles hair, fur, glasses and fine product detail well, especially when the subject stands out from the background. If a small area is missed, use the Eraser to remove it or the Restore brush to bring it back."],
  ["Is the background remover free?", "Yes. There is no sign-up, no watermark and no account needed."],
  ["Are my photos uploaded to a server?", "Yes. To remove the background, your photo is sent securely over HTTPS to our background-removal provider (Clipdrop) and the result is returned to you. We do not store your photos on our servers. See our Privacy Policy for details."],
  ["How do I make a background transparent?", "Upload your photo and the background is removed automatically. When you download, the image is saved as a PNG, which keeps the transparent background."],
  ["What can I do with my image after removing the background?", "You can drag and resize your cutout, switch to white or any color or gradient, use your own photo as the new background, add text with custom fonts, add shadows, resize the canvas, and fine-tune edges with the brush and eraser."],
  ["Which file formats are supported?", "You can upload JPG, PNG and WEBP images. You can download PNG (with transparency), JPG or WEBP."],
];

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-7xl scroll-mt-12 px-5 pb-24">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.8fr] lg:gap-20">
        <div className="lg:sticky lg:top-12 lg:self-start">
          <h2 className={T.h2}>Questions? We have answers.</h2>
          <p className={`mt-4 text-neutral-600 ${T.body}`}>Everything about how the background remover works, your privacy, and how to get the best result.</p>
        </div>
        <div className="space-y-3">
          {FAQS.map(([q, a], n) => (
            <details
              key={q}
              open={n === 0}
              {...({ name: "faq" } as object)}
              className="group rounded-2xl bg-neutral-100 transition-colors open:bg-blue-50/70 hover:bg-neutral-200/70 open:hover:bg-blue-50/70"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-[19px] font-bold leading-snug [&::-webkit-details-marker]:hidden">
                {q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-neutral-900 shadow-sm transition group-open:rotate-45 group-open:bg-blue-600 group-open:text-white">
                  <Icon d="plus" className="h-4 w-4" />
                </span>
              </summary>
              <p className={`px-6 pb-6 pr-16 text-neutral-700 ${T.body}`}>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════ HEADER / FOOTER ═══════════════════════ */

const NAV = [
  ["How it works", "#how"],
  ["Features", "#features"],
  ["Examples", "#showcase"],
  ["FAQ", "#faq"],
];

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <a href="#" className="flex items-center gap-2.5" aria-label={`${BRAND} home`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt={BRAND} className="h-12 w-auto" />
      <span className={`text-[22px] font-extrabold tracking-tight ${dark ? "text-white" : "text-neutral-900"}`}>
        Erase<span className={dark ? "text-blue-400" : "text-blue-600"}>BG</span>
      </span>
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="relative bg-white">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-10 md:flex" aria-label="Main">
          {NAV.map(([l, h]) => (
            <a key={l} href={h} className="text-[16px] font-semibold text-neutral-600 transition-colors hover:text-neutral-950">{l}</a>
          ))}
        </nav>
        <div className="flex items-center md:hidden">
          <button onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open} className="rounded-lg p-2 hover:bg-black/5">
            <Icon d={open ? "x" : "menu"} className="h-6 w-6" />
          </button>
        </div>
      </div>
      {open && (
        <nav className="bg-white px-5 pb-3 md:hidden" aria-label="Mobile">
          {NAV.map(([l, h]) => (
            <a key={l} href={h} onClick={() => setOpen(false)} className="block py-3 text-[17px] font-semibold text-neutral-700">{l}</a>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const cols: [string, [string, string][]][] = [
    ["Product", [["Background removal", "#"], ["How it works", "#how"], ["Features", "#features"], ["FAQ", "#faq"]]],
    ["Company", [["About us", "/about"], ["Contact", "/contact"]]],
    ["Legal", [["Privacy policy", "/privacy"], ["Terms of service", "/terms"]]],
  ];
  return (
    <footer className="bg-[#1a1b1e] pb-16 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-5 py-12 sm:py-16 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12">
        <div className="col-span-2 lg:col-span-1">
          <Logo dark />
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-white/60">Free background removal. No sign-up, no watermark.</p>
        </div>
        {cols.map(([h, links]) => (
          <div key={h}>
            <p className="text-[14px] font-bold text-white">{h}</p>
            <ul className="mt-5 space-y-3 text-[15px]">
              {links.map(([l, href]) => (
                <li key={l}><a href={href} className="text-white/60 transition-colors hover:text-white">{l}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-6 text-[13px] text-white/50">© {new Date().getFullYear()} {BRAND}. All rights reserved.</p>
      </div>
    </footer>
  );
}

/* ═══════════════════════ HERO PARTS ═══════════════════════ */

function HeroStack() {
  return (
    <div className="relative mt-10 hidden h-[420px] w-full max-w-[560px] sm:block">
      <div className="absolute bottom-0 left-0 h-[320px] w-[300px] -rotate-6 rounded-2xl bg-white shadow-xl ring-1 ring-neutral-200/70" />
      <div className="absolute bottom-6 left-10 h-[330px] w-[310px] -rotate-3 rounded-2xl bg-white/95 shadow-xl ring-1 ring-neutral-200/70" />
      <div className="absolute left-20 top-0 h-[380px] w-[380px] overflow-hidden rounded-2xl bg-neutral-200 shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero/hero.png" alt="Left half: background removed. Right half: original photo." onError={(e) => (e.currentTarget.style.opacity = "0")} className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <svg viewBox="0 0 24 24" className="absolute right-20 top-10 h-9 w-9 drop-shadow" aria-hidden>
        <path d="M5 3l14 8-6 2-3 6z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function UploadCard({ onFile, onUrl, error }: { onFile: (f: File) => void; onUrl: (u: string) => void; error: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); warmUp(); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) onFile(f); }}
        className={`flex min-h-[400px] flex-col items-center justify-center rounded-[2rem] border-2 border-dashed px-6 py-12 text-center transition ${drag ? "border-blue-400 bg-blue-50" : "border-slate-300/80 bg-[#f1f4fa]"}`}
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-md">
          <Icon d="upload" className="h-7 w-7" />
        </span>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
        <button
          onClick={() => { warmUp(); input.current?.click(); }}
          onPointerEnter={warmUp}
          onFocus={warmUp}
          className={`mt-7 inline-flex items-center gap-2.5 rounded-full bg-blue-600 px-10 py-4 text-white shadow-[0_12px_28px_rgba(37,99,235,0.35)] transition hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${T.btn}`}
        >
          <Icon d="upload" className="h-5 w-5" /> Upload Image
        </button>
        <p className="mt-6 text-[17px] font-medium text-neutral-900">or drop an image here, or paste with Ctrl+V</p>
        <p className="mt-2 text-[15px] text-neutral-500">Supports PNG, JPG, and WebP up to {MAX_MB}MB</p>
        {error && <p role="alert" className="mt-4 max-w-md text-base text-red-600">{error}</p>}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-4">
        <p className="text-[16px] font-bold">
          No images? <span className="font-normal text-neutral-500">Try one of these:</span>
        </p>
        <div className="flex gap-2.5">
          {SAMPLES.map((s, n) => (
            <button key={s} onClick={() => onUrl(s)} aria-label={`Use sample image ${n + 1}`} className="h-14 w-14 overflow-hidden rounded-lg bg-neutral-200 ring-1 ring-neutral-200 transition hover:ring-2 hover:ring-blue-500">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s} alt="" loading="lazy" decoding="async" onError={(e) => (e.currentTarget.style.opacity = "0")} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-right text-[14px] text-neutral-500">
        By uploading an image, you agree to our <a href="/terms" className="font-semibold underline">Terms and Conditions</a>
      </p>
    </div>
  );
}

/* ═══════════════════════ IMAGE LOADING ═══════════════════════ */

/* Tracks whether an image has fully loaded, so the checker never shows before the image does */
function useImageLoaded() {
  const [loaded, setLoaded] = useState(false);
  // A cached image can finish before React attaches onLoad, so check it here too
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);
  return { loaded, ref, onLoad: () => setLoaded(true) };
}

function CheckerImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const { loaded, ref, onLoad } = useImageLoaded();
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-white ${loaded ? `ring-1 ring-neutral-200 ${checker}` : ""} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} src={src} alt={alt} loading="lazy" decoding="async" onLoad={onLoad} className={`block h-auto w-full ${loaded ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}

/* ═══════════════════════ BEFORE / AFTER ═══════════════════════ */

function Compare() {
  const [pos, setPos] = useState(50);
  const after = useImageLoaded();
  const before = useImageLoaded();
  const ready = after.loaded && before.loaded;

  return (
    <div className={`relative mx-auto w-full select-none overflow-hidden rounded-3xl bg-white transition-opacity ${ready ? "opacity-100 shadow-2xl ring-1 ring-neutral-200" : "opacity-0"}`}>
      <div className={`relative w-full bg-white ${ready ? checker : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={after.ref} onLoad={after.onLoad} src="/demo/after.png" loading="lazy" decoding="async" alt="Background removed" className="block h-auto max-h-[580px] w-full object-contain" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={before.ref} onLoad={before.onLoad} src="/demo/before.jpg" loading="lazy" decoding="async" alt="Original photo" className="h-full w-full object-contain" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-base font-bold text-blue-600 shadow-lg">⇆</span>
      </div>
      <span className="pointer-events-none absolute left-4 top-4 rounded-lg bg-black/60 px-3 py-1.5 text-sm font-semibold text-white">Before</span>
      <span className="pointer-events-none absolute right-4 top-4 rounded-lg bg-black/60 px-3 py-1.5 text-sm font-semibold text-white">After</span>
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)} aria-label="Compare before and after" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
    </div>
  );
}