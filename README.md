# EraseBG — AI Background Remover

EraseBG is a web-based application that uses the **Clipdrop API** to remove backgrounds from images with AI-powered image processing.

It provides a simple and user-friendly experience for uploading images, removing backgrounds, previewing results, and downloading processed images.

**Live Demo:** https://erasebg-web.vercel.app/

**GitHub Repository:** https://github.com/professorharis/erasebg

## Features

- **AI Background Removal** — Remove image backgrounds using the Clipdrop API.
- **Image Upload** — Upload images from your device.
- **Image Editor** — Work with processed images through the built-in editor.
- **Before & After Preview** — Compare original and processed images.
- **Download Images** — Save background-removed images.
- **Sample Images** — Explore example images.
- **Responsive Interface** — Designed for desktop and mobile devices.
- **Privacy & Terms** — Dedicated privacy policy and terms pages.

## Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Clipdrop API — AI background removal
- Vercel — Deployment

## Project Structure

```text
EraseBG/
├── app/
│   ├── about/
│   ├── api/
│   │   └── remove-bg/
│   │       └── route.ts
│   ├── contact/
│   ├── privacy/
│   ├── terms/
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ContactForm.tsx
│   ├── Editor.tsx
│   └── SiteShell.tsx
├── lib/
│   ├── matte.ts
│   └── removeBg.ts
├── public/
│   └── samples/
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Clipdrop API key

### Installation

Clone the repository:

```bash
git clone https://github.com/professorharis/erasebg.git
```

Navigate to the project directory:

```bash
cd EraseBG
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the root directory and configure your Clipdrop API key using the environment variable name expected by your application.

Never expose API keys in frontend code or commit `.env.local` to GitHub.

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

## Deployment

EraseBG is deployed using [Vercel](https://vercel.com/).

For your own deployment, connect the GitHub repository to Vercel and configure the required environment variables.

## Developer

**Muhammad Haris**

Computer Science Applicant  
AI-Assisted Project Builder

## License

This project is presented for educational and portfolio purposes. No open-source reuse license is granted unless a separate license is added.
