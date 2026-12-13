# Rahul Sharma — Portfolio

Single-page portfolio built with React + Vite. The hero is an interactive "MCP console": visitors ask a question and watch the page call tools that answer from Rahul's résumé data (scripted, no live model). All copy lives in `src/data/portfolioData.js`; the console's questions and tool calls live in `src/data/consoleScript.js`.

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Serve `dist` locally |
| `npm run lint` | ESLint |

## Project layout

| Path | Role |
| --- | --- |
| `src/data/portfolioData.js` | Site copy, links, projects, contact, status repo |
| `src/App.jsx` | Page structure and sections |
| `src/data/consoleScript.js` | Console questions, keywords, tool calls and answers (built from `portfolioData`) |
| `src/components/` | Header, hero console, contact form, command palette |
| `src/index.css` | Brand tokens: colors, gradient, fonts (light + dark) |
| `api/contact.js` | Vercel function that emails contact-form messages via Resend |
| `api/chat.js`, `api/_tools.js` | Vercel function that answers console questions with Claude, using read-only tools over `portfolioData.js` |
| `public/` | Favicon, social image, project screenshots (WebP), résumé PDF |

## Before you ship

1. **Contact form** — in Vercel → Project → Settings → Environment Variables, set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (see `.env.example`). Until a domain is verified in Resend, the default sender can only deliver to your Resend account's email; set `CONTACT_FROM_EMAIL` once you verify one.
2. **Live console (optional)** — the console is a scripted demo by default and needs no key. To have Claude answer visitor questions instead, set `ANTHROPIC_API_KEY` (from the Claude Console, with a monthly spend limit on its workspace, since the endpoint is public) and `VITE_LIVE_CONSOLE=true`, then redeploy. If the live endpoint fails, the console falls back to the scripted answers.
3. **Social previews** — once the production domain is final, make `og:image` / `twitter:image` in `index.html` absolute (`https://your-domain/og-image.png`) and add `og:url` + `<link rel="canonical">`.
4. **Project images** — add 1200px-wide WebP files to `public/images/` and set `imageWidth` / `imageHeight` in `portfolioData.js` (prevents layout shift).

## Deploy

Build output is static files in `dist/`.

### Vercel (recommended)

1. Push this repo to GitHub (e.g. [PortfolioDevFuture](https://github.com/rahul24sharma/PortfolioDevFuture)).
2. Go to [vercel.com](https://vercel.com) → **Add New…** → **Project** → import that repository.
3. Vercel should detect **Vite**. Confirm:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add the environment variables above (the site works without them; the form and live console need them).
5. Click **Deploy**.

`vercel.json` sets the Vite framework, build/output, and SPA **rewrites** so deep links fall back to `index.html`. The `.vercel` folder (from `npx vercel link`) is gitignored.

**CLI (optional):** `npx vercel` for a preview, `npx vercel --prod` for production.

### Other hosts

Netlify, Cloudflare Pages, or GitHub Pages: publish the `dist` folder after `npm run build` (same as locally).

When your **production URL** is final, add `<link rel="canonical" href="…">` and `og:url` in `index.html` (and optionally `og:image` under `public/`) so social previews point at the right domain.

## Repo

[github.com/rahul24sharma/PortfolioDevFuture](https://github.com/rahul24sharma/PortfolioDevFuture)

## License

MIT — see [LICENSE](./LICENSE).
