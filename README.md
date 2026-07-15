# Trifecta — Setup Guide

This guide assumes zero prior experience. Follow it top to bottom in order.

## What you're setting up
- **Supabase** — your free database + login system
- **Your computer** — to run the app and test it before going live
- **Vercel** — free hosting so you get a real, shareable link

---

## STEP 1 — Install the tools you need (one-time)

1. Install **Node.js**: go to https://nodejs.org, download the "LTS" version, install it like any app.
2. Install a code editor: **VS Code** (free) — https://code.visualstudio.com

---

## STEP 2 — Create your free Supabase project

1. Go to https://supabase.com → click **Start your project** → sign up (free, use GitHub or email).
2. Click **New Project**.
   - Name: `trifecta`
   - Database password: generate one and **save it somewhere safe** (a password manager or notes app).
   - Region: pick the one closest to you.
3. Wait ~2 minutes while Supabase sets things up.
4. Once it's ready, go to the **SQL Editor** (left sidebar) → **New query**.
5. Open the file `supabase-schema.sql` (included in this project folder), copy ALL of it, paste it into the SQL editor, and click **Run**.
   - You should see "Success. No rows returned." — that means your 4 tables were created correctly.
6. Go to **Project Settings** (gear icon, bottom left) → **API**.
   - Copy the **Project URL** — you'll need this next.
   - Copy the **anon public** key — you'll need this too. (Do NOT use the "service_role" key — that one is secret and should never go in your app's code.)

---

## STEP 3 — Connect Supabase to your app

1. In the project folder, find the file `.env.local.example`.
2. Make a copy of it and rename the copy to `.env.local` (remove ".example").
3. Open `.env.local` and paste in your values:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-long-anon-key-here
```
4. Save the file.

**Important**: never share this file or upload it to GitHub — it's already excluded via `.gitignore`, but double check.

---

## STEP 4 — Run it on your own computer

1. Open the project folder in VS Code.
2. Open the built-in terminal (Menu → Terminal → New Terminal).
3. Run this command once, to install everything the project needs:
```
npm install
```
4. Then start the app:
```
npm run dev
```
5. Open your browser to **http://localhost:3000** — you should see the login page.
6. Click "New here? Create an account", sign up with any email/password (Supabase's free tier doesn't require email verification by default, so you can log in immediately).
7. You're in! Try logging an expense, a health entry, and a focus session, then check the Today page.

---

## STEP 5 — Deploy it for free (get a real shareable link)

1. Create a free account at https://github.com if you don't have one.
2. Create a new, empty repository (no README, no license — just empty).
3. In your VS Code terminal, run:
```
git init
git add .
git commit -m "Initial Trifecta build"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL_HERE
git push -u origin main
```
4. Go to https://vercel.com → sign up with your GitHub account.
5. Click **Add New → Project** → select your `trifecta` repo → **Import**.
6. Before clicking Deploy, expand **Environment Variables** and add the same two values from your `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. Click **Deploy**. In ~1-2 minutes you'll get a live URL like `trifecta-yourname.vercel.app` — this is your real, shareable prototype link.

---

## What to test first (matches your MVP plan)
- [ ] Sign up / log in / log out works
- [ ] Logging an expense shows up immediately and updates Budget Left
- [ ] Logging health updates the Trifecta Score
- [ ] Logging a focus session updates "Focus Today"
- [ ] Logging all three in one day increases your Streak
- [ ] The nudge appears when spending is high and sleep has been low (you can fake this by logging a few days of low sleep + a big expense)

## What's intentionally NOT built yet (v2, per your MVP plan)
- AI decision-support assistant
- Accountability partner invites
- Life templates
- Data export (JSON/CSV)

Build these once real users confirm the core loop (logging + nudges + streaks) is working and valuable.
