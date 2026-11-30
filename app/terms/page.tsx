import type { Metadata } from "next";
import { PageShell, Blocks, BRAND, type PageData } from "../components/SiteShell";

/* app/terms/page.tsx */

const page: PageData = {
  title: "Terms of service",
  lead: `Please read these terms before using ${BRAND}. By accessing or using our website, you agree to the terms outlined below.`,
  updated: true,

  blocks: [
    {
      h: "1. Using the service",
      p: [
        `${BRAND} provides online background removal and image editing tools. You may use the service for personal or commercial purposes, provided that your use complies with these terms and applicable laws.`,
        "You are responsible for ensuring that your use of the website is lawful.",
      ],
    },
    {
      h: "2. Your content and ownership",
      p: [
        "You retain ownership of the images you upload and the content you create using our tools. We do not claim ownership of your original images or edited results.",
        "You confirm that you own the rights to your images or have permission to use, edit, and process them.",
        "To remove a background, your image is sent securely to our background-removal provider (Clipdrop) and the result is returned to you. We do not save or keep a copy of your images. The provider processes images under its own terms and privacy policy. Please do not upload images you are not allowed to share with a third-party processing service.",
        "If that service is temporarily unavailable, background removal may instead run locally in your browser.",
      ],
    },
    {
      h: "3. Acceptable use",
      p: [
        "You agree not to use the service for unlawful activities or in ways that may harm others, the website, or its users.",
        "In particular, you must not:",
      ],
      ul: [
        "Create or process unlawful, abusive, hateful, or exploitative content, including harmful content involving minors.",
        "Violate copyright, trademarks, privacy, or other legal rights.",
        "Impersonate another person or use edited images for fraud, deception, or harmful misrepresentation.",
        "Attempt to disrupt, damage, overload, or gain unauthorized access to the website.",
        "Use scripts, bots, or other automated means to send large numbers of requests to the service.",
        "Scrape, copy, or reverse engineer the service beyond what applicable law permits.",
      ],
    },
    {
      h: "4. Service availability",
      p: [
        "We aim to keep the service accessible and reliable. However, we do not guarantee uninterrupted availability or error-free operation.",
        "We reserve the right to update, modify, suspend, or discontinue features, and to limit usage to keep the service available for everyone.",
        "Background removal relies on a third-party provider, so availability and processing times may depend on that provider.",
      ],
    },
    {
      h: "5. Automated results",
      p: [
        "Background removal and other editing features use automated technology. Results may vary depending on image quality, subject details, and other factors.",
        "You are responsible for reviewing the final result before downloading, publishing, or using it.",
      ],
    },
    {
      h: "6. Disclaimer of warranties",
      p: [
        "The service is provided on an 'as is' and 'as available' basis, to the extent permitted by applicable law.",
        "We make no guarantee that the tools will meet every user's requirements or produce perfect results for every image.",
      ],
    },
    {
      h: "7. Limitation of liability",
      p: [
        `To the extent permitted by applicable law, ${BRAND} and its operators shall not be liable for indirect, incidental, special, or consequential losses arising from your use of the website.`,
        "This includes loss of data, profits, or business opportunities, where such limitations are permitted by law.",
      ],
    },
    {
      h: "8. Changes to these terms",
      p: [
        "We may revise these terms as the website and its features develop. Updated terms will be published on this page with a revised update date.",
        "Your continued use of the service after changes take effect means you accept the updated terms, to the extent permitted by law.",
      ],
    },
    {
      h: "9. Contact",
      p: [
        "If you have questions about these Terms of Service, please visit our Contact page.",
      ],
    },
  ],
};

export const metadata: Metadata = {
  title: `Terms of service | ${BRAND}`,
  description: page.lead,
};

export default function Page() {
  return (
    <PageShell slug="terms" page={page}>
      <Blocks blocks={page.blocks} />
    </PageShell>
  );
}