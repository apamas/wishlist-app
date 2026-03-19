# Deploying the Wishlist App (GitHub, Netlify, Figma)

This guide helps you move off Replit and run the app with **code on GitHub**, **frontend on Netlify**, and **design in Figma**. It also fixes **login and password reset** when moving to a new URL.

---

## 1. Fix login and password reset

Password reset emails from Supabase contain a link. If that link pointed to Replit and the app isn’t running there, you see “The app is currently not running.”

### In Supabase Dashboard

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → your project → **Authentication** → **URL Configuration**.
2. Set **Site URL** to your app’s public URL, e.g.:
   - Netlify: `https://your-site.netlify.app`
   - Or your backend URL if you deploy full-stack there: `https://your-app.onrender.com`
3. Under **Redirect URLs**, add:
   - `https://your-site.netlify.app/**`
   - `https://your-site.netlify.app/auth`
   - (and your backend URL if different, e.g. `https://your-app.onrender.com/**`).

Save. Then **request a new password reset** from the **new** URL (e.g. your Netlify or Render site). The new email link will use the URL you configured and will work.

### Optional: force reset links to one URL

If you want reset links to always go to a specific URL (e.g. Netlify) even when the user requested reset from somewhere else, set this when building the frontend:

- **`VITE_APP_URL`** = your public app URL (e.g. `https://your-site.netlify.app`, no trailing slash).

The app uses this as the `redirectTo` for `resetPasswordForEmail`. If unset, it uses the current page origin.

---

## 2. Store code in GitHub

1. Create a new repo on GitHub (e.g. `wishlist-webapp`).
2. In your project folder (e.g. `Wishlist-Webapp`):

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/wishlist-webapp.git
   git branch -M main
   git push -u origin main
   ```

3. Use a `.env.example` (no secrets) and add real secrets in your hosting env (Netlify, Render, etc.). Do **not** commit `.env` or any file with real keys.

---

## 3. Deploy on Netlify (frontend) + backend elsewhere

The app has a **Node/Express API** and a **Vite/React frontend**. Netlify hosts static sites and serverless functions, not a long-running Express server. So you have two patterns.

### Option A: Frontend on Netlify, API on Render/Railway

1. **Backend (e.g. Render)**  
   - New **Web Service**, connect the same GitHub repo.  
   - Build: `npm install && npm run build`  
   - Start: `npm start` (or `node dist/index.cjs`).  
   - Set env vars: `DATABASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SESSION_SECRET`, `OPENAI_API_KEY` (or `AI_INTEGRATIONS_OPENAI_API_KEY`), etc.  
   - Note the backend URL (e.g. `https://wishlist-api.onrender.com`).

2. **Frontend on Netlify**  
   - New site from the same GitHub repo.  
   - Build command: `npm run build:client`  
   - Publish directory: `dist/public`  
   - Env vars in Netlify:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - **`VITE_API_URL`** = backend URL (e.g. `https://wishlist-api.onrender.com`)  
   - Optional: **`VITE_APP_URL`** = `https://your-site.netlify.app` (for password reset links).

3. **CORS**  
   Your backend must allow the Netlify origin. In Express you can use `cors({ origin: 'https://your-site.netlify.app' })` or allow multiple origins.

4. **Supabase redirect URLs**  
   Add your Netlify URL in Supabase (Authentication → URL Configuration) as in section 1.

### Option B: Full-stack on Render (or Railway)

- Deploy the **entire** app as one Web Service: build with `npm run build`, start with `npm start`.  
- Do **not** set `VITE_API_URL` (API and frontend are same origin).  
- Set **Site URL** and **Redirect URLs** in Supabase to your Render URL (e.g. `https://wishlist-app.onrender.com`).  
- You can still keep the repo on GitHub and use Netlify later for something else (e.g. a marketing page) or skip Netlify and use only Render + GitHub.

---

## 4. Design in Figma

- Use Figma for UI/UX and prototypes as usual.  
- When you want **design-to-code**, you can use the Figma MCP in Cursor: share a Figma file or frame URL; the assistant can use `get_design_context` (or similar) to pull layout and styles and adapt them to this codebase (React, Tailwind, existing components).  
- Keep design tokens (colors, spacing) in sync with this app’s Tailwind/shadcn setup so implementation matches Figma.

---

## 5. Environment variables summary

| Variable | Where | Purpose |
|----------|--------|--------|
| `VITE_SUPABASE_URL` | Client + server | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Client + server | Supabase anon key |
| `VITE_APP_URL` | Client (build) | Optional; password reset redirect base URL |
| `VITE_API_URL` | Client (build) | Optional; API base URL when frontend is on Netlify and API elsewhere |
| `DATABASE_URL` | Server | PostgreSQL connection string |
| `SESSION_SECRET` | Server | Session encryption |
| `OPENAI_API_KEY` (or Replit-style key) | Server | AI insights |

---

## 6. Replit-specific code removed

Replit-only Vite plugins have been removed so the app builds and runs anywhere. The app already uses **Supabase Auth** (email/password and password reset); Replit Auth is not used in the main routes.

After you’ve set Supabase redirect URLs and (if needed) `VITE_APP_URL` / `VITE_API_URL`, login and password reset will work on your new URL, with code on GitHub and optional frontend on Netlify and design in Figma.
