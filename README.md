# Rahul Sharma — Portfolio

Single-page portfolio: React + Vite, with one lightweight three.js hero scene (desktop only, loaded after idle). All copy lives in one file so you can update content without touching components.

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
| `src/components/` | Header, hero visual (SVG + three.js), contact form, command palette |
| `src/index.css` | Brand tokens: colors, gradient, fonts (light + dark) |
| `api/contact.js` | Vercel function that emails contact-form messages via Resend |
| `public/` | Favicon, social image, project screenshots (WebP), résumé PDF |

## Before you ship

1. **Contact form** — in Vercel → Project → Settings → Environment Variables, set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (see `.env.example`). Until a domain is verified in Resend, the default sender can only deliver to your Resend account's email; set `CONTACT_FROM_EMAIL` once you verify one.
2. **Social previews** — once the production domain is final, make `og:image` / `twitter:image` in `index.html` absolute (`https://your-domain/og-image.png`) and add `og:url` + `<link rel="canonical">`.
3. **Project images** — add 1200px-wide WebP files to `public/images/` and set `imageWidth` / `imageHeight` in `portfolioData.js` (prevents layout shift).

## Deploy

Build output is static files in `dist/`.

### Vercel (recommended)

1. Push this repo to GitHub (e.g. [PortfolioDevFuture](https://github.com/rahul24sharma/PortfolioDevFuture)).
2. Go to [vercel.com](https://vercel.com) → **Add New…** → **Project** → import that repository.
3. Vercel should detect **Vite**. Confirm:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add the contact-form environment variables above (the rest of the site needs none).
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
