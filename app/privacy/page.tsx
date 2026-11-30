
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
        `${BRAND} uses an AI model that runs directly in your browser to remove image backgrounds. Your images are processed on your device and are not uploaded to our servers for background removal.`,
        "Your original images and edited results remain in your browser during your session. Images you download are saved directly to your device.",
      ],
    },
    {
      h: "2. Information we may collect",
      ul: [
        "Technical information. Our hosting provider may collect basic technical data, such as your IP address, browser type, device information, and requested pages, to maintain website security and performance.",
        "Contact information. If you contact us through an available contact method, we may receive the information you provide so we can respond.",
        "Usage information. We may use basic website statistics to understand general visitor activity and improve the service.",
      ],
    },
    {
      h: "3. How we use information",
      p: [
        "Information may be used to operate, maintain, protect, and improve the website, respond to user inquiries, and understand how visitors use our services.",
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
        "We may rely on third-party providers for website hosting, content delivery, fonts, and other technical services. When your browser requests resources from these providers, they may receive technical information such as your IP address.",
        "These services are separate from the image processing performed in your browser.",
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
        "Images processed locally in your browser are not stored on our servers for background removal. For other information you may have provided, use our contact page to submit a privacy-related request.",
      ],
    },
    {
      h: "8. Data security",
      p: [
        "We take reasonable steps to maintain the security and reliability of our website. However, no website or internet transmission can be guaranteed to be completely secure.",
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
