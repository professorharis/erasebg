import { Source_Sans_3 } from "next/font/google";

/* Shared by every info page. Save as:  app/components/SiteShell.tsx */

export const font = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600", "700", "800"], display: "swap" });

export const BRAND = "EraseBG";
export const EMAIL = "erasebg.support@gmail.com"; //
export const UPDATED = "November 28, 2026";

export type Block = { h?: string; p?: string[]; ul?: string[] };
export type PageData = { title: string; lead: string; updated?: boolean; blocks: Block[] };

/* ═══════════════════════ SHARED PAGE LAYOUT ═══════════════════════ */

export function PageShell({ slug, page, children }: { slug: string; page: Pick<PageData, "title" | "lead" | "updated">; children: React.ReactNode }) {
  return (
    <div className={`${font.className} flex min-h-screen flex-col bg-white text-neutral-900 antialiased`}>
      <Header current={slug} />
      <main className="flex-1">
        <section className="border-b border-neutral-200 bg-[#f1f4fa]">
          <div className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
            <p className="text-[14px] font-bold uppercase tracking-wider text-blue-600">{BRAND}</p>
            <h1 className="mt-3 text-[36px] font-extrabold leading-[1.1] tracking-[-0.01em] sm:text-[48px]">{page.title}</h1>
            <p className="mt-4 max-w-2xl text-[18px] leading-[1.6] text-neutral-600 sm:text-[20px]">{page.lead}</p>
            {page.updated && <p className="mt-5 text-[15px] text-neutral-500">Last updated: {UPDATED}</p>}
          </div>
        </section>
        <section className="mx-auto max-w-4xl px-5 py-12 sm:py-16">{children}</section>
      </main>
      <Footer />
    </div>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-10">
      {blocks.map((b, i) => (
        <div key={i}>
          {b.h && <h2 className="text-[24px] font-extrabold leading-snug sm:text-[28px]">{b.h}</h2>}
          {b.p?.map((t, j) => (
            <p key={j} className="mt-3 text-[18px] leading-[1.7] text-neutral-700">{t}</p>
          ))}
          {b.ul && (
            <ul className="mt-3 space-y-3">
              {b.ul.map((t, j) => (
                <li key={j} className="flex gap-3 text-[18px] leading-[1.65] text-neutral-700">
                  <span className="mt-[11px] h-2 w-2 shrink-0 rounded-full bg-blue-600" aria-hidden />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════ HEADER / FOOTER ═══════════════════════ */

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <a href="/" className="flex items-center gap-2.5" aria-label={`${BRAND} home`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt={BRAND} className="h-12 w-auto" />
      <span className={`text-[22px] font-extrabold tracking-tight ${dark ? "text-white" : "text-neutral-900"}`}>
        Erase<span className={dark ? "text-blue-400" : "text-blue-600"}>BG</span>
      </span>
    </a>
  );
}

const LINKS: [string, string][] = [
  ["About", "about"],
  ["Contact", "contact"],
  ["Privacy", "privacy"],
  ["Terms", "terms"],
];

export function Header({ current }: { current: string }) {
  return (
    <header className="bg-white">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-3" aria-label="Pages">
          {LINKS.map(([l, s]) => (
            <a
              key={s}
              href={`/${s}`}
              aria-current={current === s ? "page" : undefined}
              className={`rounded-lg px-2.5 py-2 text-[15px] font-semibold transition sm:px-3 sm:text-[17px] ${current === s ? "bg-blue-50 text-blue-700" : "text-neutral-600 hover:text-neutral-950"} ${s === "privacy" || s === "terms" ? "hidden sm:block" : ""}`}
            >
              {l}
            </a>
          ))}
          <a href="/" className="ml-1 rounded-full bg-blue-600 px-4 py-2 text-[15px] font-bold text-white transition hover:bg-blue-700 sm:px-5 sm:text-[16px]">Remove BG</a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ["Product", [["Background removal", "/"], ["How it works", "/#how"], ["Features", "/#features"], ["FAQ", "/#faq"]]],
    ["Company", [["About us", "/about"], ["Contact", "/contact"]]],
    ["Legal", [["Privacy policy", "/privacy"], ["Terms of service", "/terms"],]],
  ];
  return (
    <footer className="bg-[#1a1b1e] text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Logo dark />
          <p className="mt-5 max-w-xs text-[16px] leading-relaxed text-white/60">Free background removal that runs in your browser. No sign-up, no watermark.</p>
        </div>
        {cols.map(([h, links]) => (
          <div key={h}>
            <p className="text-[15px] font-bold text-white">{h}</p>
            <ul className="mt-5 space-y-3.5 text-[16px]">
              {links.map(([l, href]) => (
                <li key={l}><a href={href} className="text-white/60 transition-colors hover:text-white">{l}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-6 text-[14px] text-white/50">© {new Date().getFullYear()} {BRAND}. All rights reserved.</p>
      </div>
    </footer>
  );
}