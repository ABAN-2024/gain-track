# GainTrack

Personal weight and fitness progress tracker built with React, Vite, Tailwind CSS, Recharts, and Supabase.

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Supabase**
   - Create a Supabase project.
   - Open the **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql).
   - Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   - *(Optional for weekend MVP)* In Supabase **Authentication → Providers → Email**, disable **Confirm email** for instant sign-up testing, or keep it enabled and verify via email.

3. **Run locally**
   ```bash
   npm run dev
   ```

4. **Run unit tests**
   ```bash
   npm test
   ```

5. **Deploy to Vercel**
   - Push to GitHub and import into Vercel.
   - Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Environment Variables.
   - `vercel.json` is included for SPA route rewrites.
   - Add your Vercel URL to Supabase **Authentication → URL Configuration** (`Site URL` and `Redirect URLs`).
