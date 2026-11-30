
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://erasebg.vercel.app"),
  title: {
    default: "EraseBG – Free AI Background Remover",
    template: "%s | EraseBG",
  },
  description:
    "Remove image backgrounds instantly with EraseBG. Create clean, transparent PNG images using AI. Free to use, no sign-up and no watermark.",
  keywords: [
    "EraseBG",
    "AI background remover",
    "remove image background",
    "free background remover",
    "transparent PNG",
    "image background removal",
    "product photo background remover",
  ],
  applicationName: "EraseBG",
  openGraph: {
    title: "EraseBG – Free AI Background Remover",
    description:
      "Remove image backgrounds in seconds. Create clean transparent images with EraseBG.",
    siteName: "EraseBG",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "EraseBG – Free AI Background Remover",
    description:
      "Remove image backgrounds instantly with AI. Free, simple and easy to use.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-slate-900`}
      >
        {children}
      </body>
    </html>
  );
}
