# Proxima — AI Studio Website

> A fully functional, modern marketing website for an AI product studio — featuring interactive WebGL shaders, a working contact form with Gmail SMTP, dark/light theme, and a Node.js backend.

---

## Table of Contents

- [Overview](#overview)
- [Live Demo](#live-demo)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Gmail App Password Setup](#gmail-app-password-setup)
  - [Running the App](#running-the-app)
- [Environment Variables](#environment-variables)
- [How It Works](#how-it-works)
- [Benefits & Use Cases](#benefits--use-cases)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**Proxima** is a production-ready, single-page marketing website built for an AI product studio. It combines a visually stunning frontend (5 interactive WebGL shader wallpapers, smooth animations, responsive design) with a real Node.js backend that powers a fully functional contact form — delivering emails directly to your inbox via Gmail SMTP.

This project demonstrates how a beautifully designed static website can be upgraded into a full-stack application without any external paid services.

---

## Live Demo

> Run locally with `npm start` → open [http://localhost:3000](http://localhost:3000)

---

## Features

### Frontend
- **5 Interactive WebGL Shaders** — Aurora, Plasma, Metaballs, Grid Pulse, and Light Field — switch between them live with a shader dock
- **Mouse Interactivity** — cursor position and click bursts directly affect the shader animations in real time
- **Dark / Light Theme Toggle** — persisted across sessions via `localStorage`
- **Fully Responsive** — mobile, tablet, and desktop layouts with CSS breakpoints
- **Accessible** — ARIA labels, keyboard navigation, focus states, screen-reader text
- **SEO Ready** — complete meta tags, Open Graph, Twitter Cards, and Schema.org structured data (Organization, ProfessionalService, FAQPage)
- **Smooth Sections** — Hero, Marquee, Services, Work/Case Studies, Process, Manifesto, Tech Stack, FAQ, Contact, Footer

### Contact Form
- **Real Email Delivery** — submissions are sent directly to your Gmail inbox via SMTP (no third-party form services)
- **Rich HTML Emails** — professionally styled email template with all submission details
- **Spam Protection** — honeypot field silently blocks bots
- **Client-Side Validation** — name, email format, and message length checked before submission
- **Loading / Success / Error States** — smooth UX with animated feedback at every step
- **Reply-To Header** — replying to the notification email goes directly back to the enquirer

### Backend
- **Express.js Server** — serves the static website AND handles API requests from a single process
- **Nodemailer + Gmail SMTP** — battle-tested email delivery using your Gmail account
- **Environment Variable Config** — all secrets kept out of source code via `.env`
- **Input Validation** — server-side email format check and required field enforcement
- **CORS Configured** — safe cross-origin request handling

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React 18.3.1 (CDN, no build step) |
| JSX Transpiler | Babel Standalone 7.29.0 |
| Shaders | WebGL (custom GLSL) |
| Styling | CSS3 — oklch color space, CSS custom properties |
| Fonts | Instrument Serif, JetBrains Mono, Geist (Google Fonts) |
| Backend | Node.js + Express 4 |
| Email | Nodemailer 8 + Gmail SMTP |
| Config | dotenv |
| CORS | cors |

---

## Project Structure

```
FullStackApp/
├── index.html              # Entry point — loads React, Babel, scripts via CDN
├── app.jsx                 # All React components (Nav, Hero, Sections, Contact, Footer)
├── styles.css              # Complete stylesheet — themes, layout, animations
├── shaders.js              # WebGL shader system — 5 shader programs + interactivity
├── server.js               # Express server — static file serving + /api/contact
├── package.json            # Node.js project manifest
├── package-lock.json       # Locked dependency tree
├── .env.example            # Environment variable template (copy to .env)
├── .gitignore              # Excludes .env and node_modules
└── Website Launch Checklist.md
```

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) v18 or higher
- npm (comes with Node.js)
- A Gmail account

```bash
node --version   # should be 18+
npm --version
```

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/UmmeKalsoom584/FullStackApp-AI.git
cd FullStackApp-AI
```

2. **Install dependencies**

```bash
npm install
```

3. **Create your environment file**

```bash
cp .env.example .env
```

Then open `.env` and fill in your values (see [Environment Variables](#environment-variables) below).

---

### Gmail App Password Setup

> Gmail requires an **App Password** (not your regular Gmail password) for SMTP access. This is a free feature on any Gmail account.

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Ensure **2-Step Verification** is enabled
3. Search for **"App passwords"** in the search bar
4. Click **App passwords** → create a new one → name it `Proxima Website`
5. Copy the generated **16-character code**
6. Paste it as `GMAIL_APP_PASSWORD` in your `.env` file

---

### Running the App

**Development (with auto-restart on file changes):**

```bash
npm run dev
```

**Production:**

```bash
npm start
```

Open your browser at **[http://localhost:3000](http://localhost:3000)**

The server:
- Serves the full website at `/`
- Handles contact form submissions at `POST /api/contact`

---

## Environment Variables

Copy `.env.example` to `.env` and set the following:

| Variable | Description | Example |
|---|---|---|
| `GMAIL_USER` | Gmail address used to **send** emails | `you@gmail.com` |
| `GMAIL_APP_PASSWORD` | 16-char Gmail App Password (not your login password) | `abcd efgh ijkl mnop` |
| `CONTACT_EMAIL` | Email address that **receives** form submissions | `you@gmail.com` |
| `PORT` | Port the server listens on | `3000` |
| `ALLOWED_ORIGIN` | CORS allowed origin (`*` for development) | `https://yourdomain.com` |

```env
GMAIL_USER=your_gmail@gmail.com
GMAIL_APP_PASSWORD=xxxx_xxxx_xxxx_xxxx
CONTACT_EMAIL=your_gmail@gmail.com
PORT=3000
ALLOWED_ORIGIN=*
```

> **Security:** `.env` is listed in `.gitignore` and will never be committed to version control.

---

## How It Works

### Contact Form Flow

```
User fills form → Client validates → POST /api/contact
      → Server validates → Nodemailer sends via Gmail SMTP
            → HTML email lands in your inbox ✓
```

1. User fills in **Name**, **Email**, **Company**, **Budget**, **Project type**, and **Message**
2. The React client validates the fields and sends a `JSON` payload to `/api/contact`
3. The Express server validates the payload server-side and calls Nodemailer
4. Nodemailer authenticates with Gmail using your App Password and sends a styled HTML email
5. The `Reply-To` header is set to the enquirer's email — so replying goes directly to them
6. The user sees a success state in the UI

### Shader System

Five GLSL shaders run on a `<canvas>` element behind the hero section. The `ShaderCanvas` React component:

- Initialises a WebGL context and compiles the selected shader program
- Passes `u_time`, `u_mouse`, `u_resolution`, and `u_burst` uniforms every animation frame
- Click events on the canvas fire a burst uniform that ripples through the animation
- The shader dock buttons swap programs at runtime with a smooth crossfade

---

## Benefits & Use Cases

| Benefit | Detail |
|---|---|
| **No paid services required** | Uses your own Gmail — zero monthly fees for email delivery |
| **No build tool needed** | React and Babel load from CDN — open in any browser without `npm run build` |
| **Privacy-first** | No analytics, no cookies, no tracking by default |
| **Fully self-contained** | One `npm start` command runs both the website and the API |
| **Easy to customise** | All content is in `app.jsx` — change text, colours, and sections without touching any config |
| **Production-grade security** | Nodemailer 8 (SMTP injection patched), honeypot spam filter, server-side validation, secrets in `.env` |
| **Accessible & SEO-ready** | Structured data, Open Graph, ARIA labels — ready to rank and share |

**Who is this for?**

- Freelancers and agencies who want a professional portfolio/marketing site with real contact form functionality
- Developers who want to see a clean full-stack pattern: static frontend + lightweight Express API + Nodemailer
- Anyone who wants to skip Formspree, Mailchimp, or SendGrid and keep full control of their email pipeline

---

## Screenshots

> The site features 5 switchable WebGL wallpapers. Below is a preview of the dark theme with the Aurora shader active.

| Dark Theme | Light Theme |
|---|---|
| Aurora WebGL shader in hero | Clean light mode with high contrast |

*(Add your own screenshots here)*

---

## Deployment

### Option A — Render / Railway / Fly.io (recommended)

These platforms run Node.js apps for free or low cost:

1. Push your code to GitHub (already done)
2. Create a new **Web Service** on [render.com](https://render.com) pointing to this repo
3. Set your environment variables in the platform's dashboard
4. Set **Start Command** to `npm start`
5. Done — your site gets a public HTTPS URL

### Option B — VPS / Self-hosted

```bash
git clone https://github.com/UmmeKalsoom584/FullStackApp-AI.git
cd FullStackApp-AI
npm install
cp .env.example .env   # fill in credentials
npm start
```

Use **nginx** as a reverse proxy and **PM2** to keep the process alive:

```bash
npm install -g pm2
pm2 start server.js --name proxima
pm2 save
```

### Option C — Vercel / Netlify (static + serverless function)

Move `server.js` logic into an `api/contact.js` serverless function. The frontend can be deployed to the CDN edge with zero cold starts.

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with React · Node.js · WebGL · Nodemailer
</p>
