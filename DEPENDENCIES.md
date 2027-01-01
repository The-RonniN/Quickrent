# QuickRent Dependencies

All packages currently used by the QuickRent frontend (React + Vite + Tailwind CSS + Supabase).
Exact locked versions are tracked in `package-lock.json`.

---

## Runtime Dependencies (`dependencies`)

| Package | Version | Purpose |
|---|---|---|
| `@supabase/supabase-js` | `^2.121.0` | Supabase client for Auth (email/password, Google OAuth, password reset), Postgres database queries, and Storage (`item-images` bucket) |
| `@tailwindcss/vite` | `^4.3.5` | Tailwind CSS v4 Vite integration plugin |
| `lucide-react` | `^1.96.0` | Clean SVG icon library used across navigation, cards, forms, and policies |
| `motion` | `^15.0.3` | Animation library (`motion/react`) for ValueStrip spotlight, Card Stack deck, Hover-Split Curtain, FAQ chat bubbles, and About page transitions |
| `ogl` | `^1.0.11` | Lightweight WebGL shader engine powering `GhostFibers` (Home hero) and `LineSpiral` (About hero) |
| `react` | `^19.2.4` | Core UI library |
| `react-dom` | `^19.2.4` | React DOM renderer |
| `react-router-dom` | `^7.18.8` | Client-side routing (`/`, `/rent`, `/items/:id`, `/list`, `/about`, `/profile`, `/login`, `/signup`, `/forgot-password`, `/reset-password`, legal pages, and 404) |
| `tailwindcss` | `^4.3.5` | Utility-first CSS framework |

---

## Development Dependencies (`devDependencies`)

| Package | Version | Purpose |
|---|---|---|
| `@eslint/js` | `^9.39.4` | Core ESLint recommended JavaScript rules |
| `@types/react` | `^19.2.14` | Type definitions for React (editor IntelliSense) |
| `@types/react-dom` | `^19.2.3` | Type definitions for React DOM |
| `@vitejs/plugin-react` | `^6.0.0` | React Fast Refresh and JSX transform for Vite |
| `eslint` | `^9.39.4` | Code linter (`npm run lint`) |
| `eslint-plugin-react-hooks` | `^7.0.1` | Enforces React Hooks & React Compiler rules |
| `eslint-plugin-react-refresh` | `^0.5.2` | Validates safe Fast Refresh exports |
| `globals` | `^17.4.0` | Standard browser/ES global definitions for ESLint |
| `vite` | `^8.0.0` | Dev server and production bundler (`npm run dev`, `npm run build`) |

---

## External Services (No Extra npm Package Required)

- **Supabase Auth + Postgres + Storage:** Configured via `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (never committed).
- **Custom SMTP (Gmail App Password):** Configured in Supabase Dashboard for signup confirmation and password reset emails.
- **Google OAuth:** Configured via Google Cloud Console + Supabase Dashboard.
- **Google Fonts:** `Onest` (headings) and `DM Sans` (body) loaded from `index.html`.

---

## Useful Commands

```bash
# Install exact dependencies
npm install

# Run development server
npm run dev

# Expose dev server on local Wi-Fi (for phone testing)
npm run dev -- --host

# Lint code
npm run lint

# Build production bundle
npm run build

# Check for known dependency vulnerabilities
npm audit
```
