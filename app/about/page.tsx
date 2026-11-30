
import type { Metadata } from "next";
import { PageShell, Blocks, BRAND, type PageData } from "../components/SiteShell";

/* app/about/page.tsx */

const page: PageData = {
  title: `About ${BRAND}`,
  lead: `${BRAND} makes background removal simple. Remove image backgrounds directly in your browser, edit your results, and download clean images without creating an account.`,

  blocks: [
    {
      h: "Making image editing easier",
      p: [
        `${BRAND} was created to make background removal accessible to everyone. Whether you are preparing a product photo, updating a profile picture, or creating content for social media, you can get a clean cutout in just a few steps.`,
        "Our AI automatically identifies the main subject and separates it from the background. Once the background is removed, you can continue editing your image in the same workspace.",
      ],
    },
    {
      h: "More than background removal",
      p: [
        "A clean cutout is just the beginning. Customize your image by adding a new background, choosing colors, inserting text, adjusting fonts, adding shadows, and refining details with editing tools.",
        "Our goal is to give you the essential tools to create polished images without making the editing process complicated.",
      ],
    },
    {
      h: "Designed with privacy in mind",
      ul: [
        "Browser-based processing. Background removal runs on your device using the AI model.",
        "No account required. Start editing without creating an account or signing in.",
        "No watermark. Download your finished images without a branded overlay.",
        "Your images stay on your device during background removal. They are not uploaded to our servers for processing.",
      ],
    },
    {
      h: "Made for everyday creativity",
      p: [
        "From personal photos to professional product images, ${BRAND} is designed for a wide range of creative needs.",
      ],
      ul: [
        "Profile pictures and portraits",
        "E-commerce and product photography",
        "Social media posts and thumbnails",
        "Presentations, resumes, and creative projects",
      ],
    },
    {
      h: "Our commitment",
      p: [
        `We believe useful tools should be simple, reliable, and accessible. We are continuously working to improve ${BRAND}, refine the editing experience, and make image creation easier for everyone.`,
        "Have a question or feedback? We would love to hear from you.",
      ],
    },
  ],
};

export const metadata: Metadata = {
  title: `About us | ${BRAND}`,
  description: page.lead,
};

export default function Page() {
  return (
    <PageShell slug="about" page={page}>
      <Blocks blocks={page.blocks} />

      <div className="mt-12 border-t border-gray-200 pt-8">
        <p className="mb-5 max-w-xl text-sm leading-7 text-gray-600">
          Ready to create something? Remove an image background and continue
          editing in just a few steps.
        </p>

        <a
          href="/"
          className="inline-flex items-center justify-center rounded-full bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Remove background
          <span aria-hidden="true" className="ml-2">→</span>
        </a>
      </div>
    </PageShell>
  );
}
