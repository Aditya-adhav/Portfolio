# Aditya Adhav — Cloud / Software Engineer Portfolio

An interactive **3D Floating Island Command Hub** built with **Next.js 16**, **React 19**, **TypeScript**, and **Three.js**, designed to showcase cloud architecture, software projects, skills, and verified certifications.

---

## Features

- **3D Floating Island in Deep Space** (`CyberArcaneScene`, `threeSceneBuilders`)
  - Interactive animated Wizard model (`/models/wizard.glb`) with steady cursor tracking and rotating combat/cast actions (`ARCANE SURGE`, `STAFF STRIKE`, `ARCANE NOVA`, `EVADE ROLL`).
  - Four interactive 3D stations mounted on the island with spell-bolt targeting and smooth camera focus transitions:
    1. **Info (Lore)** — Profile bio, location, and quick links.
    2. **Work Exp (Guild)** — **LTM** (Cloud & Infrastructure Engineer, June 2025 – Present) with pipeline preview.
    3. **Projects (Quests)** — Ordered showcase of **Drift-Guard AI Agent**, **Volume Indicator**, **AI Data Extractor**, and **Car Rental Portal** with Overview, interactive Architecture blueprint, and Tech Stack tabs.
    4. **Education (Training)** — Dr. D.Y. Patil Vidyapeeth (**MCA**, CGPA 9.4) and Maeer's MIT Arts Commerce & Science College (**B.Sc. Computer Science**, CGPA 8.95).
- **Radial Skill Tree Constellation** — Interactive node graph mapping Cloud/IaC, DevOps & Automation, AI & Backend Frameworks, and Data skills.
- **Certificates Showcase (`Certificates` Modal)** — Displays verified credentials (including **Microsoft Certified: Azure Fundamentals**) with direct photo preview, fullscreen inspect lightbox, copyable Credential ID / Cert Number, Microsoft Learn verification link, and PDF download.
- **Command Search (`Ctrl+K`) & Contact Comms Modal** — Instant search jump across stations, projects, skills, and certificates.
- **Visitor Alerts (`POST /api/visit`)** — Server-side Telegram Bot & Resend Email notification route with crawler filtering, session deduplication (`VisitTracker`), and IP/User-Agent cooldown throttling.

---

## Tech Stack

- **Framework**: Next.js 16.4 (App Router, Turbopack, Cache Components)
- **Language**: TypeScript 5, React 19
- **3D Graphics**: Three.js (`GLTFLoader`, procedural geometry & canvas textures)
- **Styling & UI**: Tailwind CSS 4, Framer Motion, Lucide Icons, Howler.js
- **Alerts API**: Native `fetch` Route Handler (`/api/visit`) for Telegram Bot API & Resend Email

---

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure optional visit alerts by copying `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   Set your Telegram (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) and/or Email (`RESEND_API_KEY`, `ALERT_EMAIL_TO`, `ALERT_EMAIL_FROM`) credentials.

3. Run the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

4. Verify build & lint:

   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```

---

## Deploying to Vercel

1. Push the repository to GitHub.
2. Import the project on [Vercel](https://vercel.com/new).
3. Add the environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. Deploy — geolocation headers (`x-vercel-ip-city`, `x-vercel-ip-country`) are automatically picked up by `/api/visit` in production.
