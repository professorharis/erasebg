import type { Metadata } from "next";
import { PageShell, Blocks, BRAND, type PageData } from "../components/SiteShell";

/* app/privacy/page.tsx */

const page: PageData = {
  title: "Privacy policy",
  lead: `Your privacy matters. This policy explains how ${BRAND} handles information when you use our background removal and image editing tools.`,
  updated: true,

  blocks: [
    {
      h: "1. Your images",
      p: [
        `To remove a background, ${BRAND} sends your image securely (over HTTPS) through our server to our background-removal provider, Clipdrop. The provider returns the result to us and we pass it back to your browser. We do not save or keep a copy of your images on our servers.`,
        "Clipdrop processes your image under its own terms and privacy policy, which we recommend you read. Please do not upload images you are not comfortable sharing with a third-party processing service.",
        "Editing (backgrounds, text, shadows, retouching) happens in your browser. Images you download are saved directly to your device. If the background-removal service is temporarily unavailable, background removal may instead run locally in your browser.",
      ],
    },
    {
      h: "2. Information we may collect",
      ul: [
        "Technical information. Our hosting provider may collect basic technical data, such as your IP address, browser type, device information, and requested pages, to maintain website security and performance. We may also use your IP address to limit excessive requests.",
        "Contact information. If you contact us through our contact form, we receive the name, email address and message you provide so we can respond.",
        "Usage information. We may use basic website statistics to understand general visitor activity and improve the service.",
      ],
    },
    {
      h: "3. How we use information",
      p: [
        "Information may be used to operate, maintain, protect, and improve the website, respond to user inquiries, prevent abuse, and understand how visitors use our services.",
        "We do not sell personal information to third parties.",
      ],
    },
    {
      h: "4. Cookies and browser storage",
      p: [
        "Our website may use essential cookies or browser storage to support basic functionality. If analytics tools are enabled, they may also use cookies or similar technologies.",
        "You can manage or delete cookies through your browser settings. Blocking certain cookies may affect some website features.",
      ],
    },
    {
      h: "5. Third-party services",
      p: [
        "We rely on third-party providers to run the service:",
      ],
      ul: [
        "Clipdrop, which processes your images to remove the background.",
        "Formspree, which delivers messages sent through our contact form to our inbox.",
        "Our hosting and content delivery providers, and font providers, which may receive technical information such as your IP address when your browser requests resources.",
      ],
    },
    {
      h: "6. Children's privacy",
      p: [
        `${BRAND} is not specifically designed for children under the age of 13. We do not knowingly collect personal information from children under 13.`,
      ],
    },
    {
      h: "7. Your privacy choices",
      p: [
        "You can manage cookies through your browser settings and stop using the website whenever you choose.",
        "We do not store the images you upload. For information you may have provided, such as a contact form message, use our contact page to submit a privacy-related request.",
      ],
    },
    {
      h: "8. Data security",
      p: [
        "We take reasonable steps to maintain the security and reliability of our website, including sending images over encrypted connections. However, no website or internet transmission can be guaranteed to be completely secure.",
      ],
    },
    {
      h: "9. Changes to this policy",
      p: [
        "We may update this Privacy Policy when our services or practices change. Any updates will be published on this page with a revised update date.",
      ],
    },
    {
      h: "10. Contact us",
      p: [
        "If you have questions or concerns about this Privacy Policy, please visit our Contact page.",
      ],
    },
  ],
};

export const metadata: Metadata = {
  title: `Privacy policy | ${BRAND}`,
  description: page.lead,
};

export default function Page() {
  return (
    <PageShell slug="privacy" page={page}>
      <Blocks blocks={page.blocks} />
    </PageShell>
  );
}