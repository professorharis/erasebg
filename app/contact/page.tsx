import type { Metadata } from "next";
import { PageShell, BRAND, EMAIL } from "./../components/SiteShell";
import { ContactForm } from "./../components/ContactForm";

/* Save as:  app/contact/page.tsx */

const page = {
  title: "Contact",
  lead: "Questions, feedback or a problem with a photo? Send us a message and we will get back to you.",
};

export const metadata: Metadata = { title: `Contact | ${BRAND}`, description: page.lead };

export default function Page() {
  return (
    <PageShell slug="contact" page={page}>
      <ContactBody />
    </PageShell>
  );
}

function ContactBody() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
      <div className="space-y-6">
        <div className="rounded-2xl bg-neutral-100 p-6">
          <p className="text-[15px] font-bold uppercase tracking-wide text-neutral-500">Email</p>
          <a href={`mailto:${EMAIL}`} className="mt-2 block break-all text-[20px] font-extrabold text-blue-600 hover:underline">{EMAIL}</a>
          <p className="mt-2 text-[16px] text-neutral-600">We usually reply within 1–2 business days.</p>
        </div>
        <div className="rounded-2xl bg-neutral-100 p-6">
          <p className="text-[15px] font-bold uppercase tracking-wide text-neutral-500">Good to include</p>
          <ul className="mt-3 space-y-2 text-[16px] leading-relaxed text-neutral-700">
            <li>• Your browser and device</li>
            <li>• What you were trying to do</li>
            <li>• What happened instead</li>
          </ul>
        </div>
      </div>

      <ContactForm />
    </div>
  );
}