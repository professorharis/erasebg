"use client";

import { useState } from "react";
import { EMAIL } from "./SiteShell";


const FORM_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID ?? "";

const field =
  "mt-2 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-[17px] outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!FORM_ID) {
      setStatus("error");
      return;
    }
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      if (!res.ok) throw new Error("Request failed");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
      <input type="hidden" name="_subject" value="New message from EraseBG contact form" />
      {/* spam trap: real visitors never see or fill this */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <label className="block text-[16px] font-bold">
        Your name
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="mt-5 block text-[16px] font-bold">
        Your email
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="mt-5 block text-[16px] font-bold">
        Message
        <textarea name="message" required rows={6} className={`${field} resize-y`} />
      </label>

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-blue-600 px-8 py-3.5 text-[17px] font-bold text-white shadow-[0_12px_28px_rgba(37,99,235,0.3)] transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </button>

      <p aria-live="polite" className="mt-3 min-h-5 text-[15px]">
        {status === "sent" && <span className="text-green-700">Thanks! Your message was sent. We will reply soon.</span>}
        {status === "error" && (
          <span className="text-red-700">
            Could not send the message. Please email us directly at{" "}
            <a href={`mailto:${EMAIL}`} className="font-semibold underline">{EMAIL}</a>.
          </span>
        )}
      </p>
    </form>
  );
}