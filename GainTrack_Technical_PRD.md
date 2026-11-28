# GainTrack — Technical Product Requirements Document (Technical PRD)

**Version:** 1.0  
**Source PRD:** [GainTrack_PRD.md](file:///e:/GainTrack/GainTrack_PRD.md)  
**Target Milestone:** Weekend MVP (P0 complete, P1 schema-ready)  
**Platform:** Mobile-first Responsive Web App (SPA)  

---

## 1. Architecture Overview

GainTrack uses a **client-rendered Single-Page Application (SPA)** backed directly by **Supabase** (PostgreSQL + GoTrue Auth + PostgREST). No custom Node/Express backend is used; authorization and tenant isolation are enforced at the database layer via **PostgreSQL Row Level Security (RLS)**.

```text
+------------------------------------------------------------------+
|                  Browser (Mobile / Desktop SPA)                  |
|  React 18+ + Vite + Tailwind CSS + Recharts + React Router       |
|                                                                  |
|  [AuthContext]  [Hooks: useProfile, useWeightLogs]  [Utils]      |
+--------------------------------+---------------------------------+
                                 | HTTPS (JWT Bearer via @supabase/supabase-js)
                                 v
+------------------------------------------------------------------+
|                        Supabase Platform                         |
|                                                                  |
|  +--------------------+    +----------------------------------+  |
|  |   Supabase Auth    |    |     PostgREST API Gateway        |  |
|  |  (Email/Password)  |    |   (Auto-generated CRUD + JWT)    |  |
|  +--------------------+    +----------------+-----------------+  |
|                                             |                    |
|                                             v                    |
|                            +----------------------------------+  |
|                            |     PostgreSQL + RLS Policies    |  |
|                            |  - profiles                      |  |
|                            |  - weight_logs                   |  |
|                            |  - body_measurements (P1)        |  |
|                            |  - fitness_journal (P1)          |  |
|                            +----------------------------------+  |
+------------------------------------------------------------------+
```

### Architectural Decisions & Rationale
1. **Direct Supabase Client Calls:** Using `@supabase/supabase-js` eliminates backend boilerplate, auth middleware, and API hosting costs while staying strictly within the weekend scope.
2. **Database-Enforced Security (RLS):** Every table restricts `SELECT`, `INSERT`, `UPDATE`, and `DELETE` using `auth.uid()`. Client-side filters are for UX only; security relies solely on RLS.
3. **JavaScript (ES2022+ / JSX):** Chosen over TypeScript per PRD Section 10 to keep weekend velocity high. JSDoc annotations may be used in utility modules for editor autocomplete.
4. **Local-Date Precision (`DATE` vs `TIMESTAMPTZ`):** Weight entries store `recorded_at` as a PostgreSQL `DATE` (`YYYY-MM-DD`) so measurements reflect the user's calendar day without timezone drift.

---

## 2. Technology Stack & Dependencies

| Layer | Package / Tool | Version / Notes | Purpose |
|---|---|---|---|
| Build Tool | `vite` | `^5.x` or `^6.x` | Fast HMR dev server and production bundling |
| UI Framework | `react`, `react-dom` | `^18.x` or `^19.x` | Component architecture |
| Routing | `react-router-dom` | `^6.x` or `^7.x` | Client-side navigation & route guards |
| Styling | `tailwindcss` | `^3.x` or `^4.x` | Mobile-first responsive utility styling |
| Icons | `lucide-react` | Latest | Lightweight consistent UI icons |
| Backend SDK | `@supabase/supabase-js` | `^2.x` | Auth, PostgreSQL queries, session persistence |
| Charts | `recharts` | `^2.x` | Responsive weight trend line chart |
| Hosting | Vercel | Static SPA + rewrite | Public deployment with HTTPS & preview builds |
| Testing (Recommended) | `vitest` | Optional for weekend | Unit testing calculation & date utilities |

---

## 3. Database Schema & Security (Supabase PostgreSQL)

Execute the following SQL in the Supabase SQL Editor (or via Supabase migrations).

### 3.1 Shared `updated_at` Trigger Function

```sql
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;
```

### 3.2 P0 Tables

#### `public.profiles`
Stores one profile row per authenticated user (`id` matches `auth.users.id`).

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  height_cm numeric(5,1) not null check (height_cm >= 50 and height_cm <= 300),
  starting_weight_kg numeric(5,2) not null check (starting_weight_kg >= 20 and starting_weight_kg <= 500),
  target_weight_kg numeric(5,2) not null check (target_weight_kg >= 20 and target_weight_kg <= 500),
  goal_type text not null check (goal_type in ('gain', 'lose', 'maintain')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger on_profiles_updated
  before update on public.profiles
  for each row execute function public.handle_updated_at();
```

#### `public.weight_logs`
Stores daily weight measurements. Enforces one entry per user per calendar date via `unique (user_id, recorded_at)`.

```sql
create table public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  weight_kg numeric(5,2) not null check (weight_kg >= 20 and weight_kg <= 500),
  recorded_at date not null,
  notes text check (char_length(notes) <= 500),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint weight_logs_user_date_unique unique (user_id, recorded_at)
);

-- Optimized for dashboard & history queries ordered by most recent date
create index idx_weight_logs_user_recorded_at
  on public.weight_logs (user_id, recorded_at desc);

create trigger on_weight_logs_updated
  before update on public.weight_logs
  for each row execute function public.handle_updated_at();
```

### 3.3 P1 Tables (Optional — Create Only If Implementing P1)

```sql
create table public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at date not null,
  chest_cm numeric(5,1) check (chest_cm > 0 and chest_cm <= 300),
  waist_cm numeric(5,1) check (waist_cm > 0 and waist_cm <= 300),
  arms_cm numeric(5,1) check (arms_cm > 0 and arms_cm <= 150),
  thighs_cm numeric(5,1) check (thighs_cm > 0 and thighs_cm <= 200),
  notes text check (char_length(notes) <= 500),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint body_measurements_user_date_unique unique (user_id, recorded_at)
);

create index idx_body_measurements_user_recorded_at
  on public.body_measurements (user_id, recorded_at desc);

create trigger on_body_measurements_updated
  before update on public.body_measurements
  for each row execute function public.handle_updated_at();

create table public.fitness_journal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at date not null,
  workout_completed boolean not null default false,
  energy_level smallint check (energy_level between 1 and 5),
  appetite_level smallint check (appetite_level between 1 and 5),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint fitness_journal_user_date_unique unique (user_id, recorded_at)
);

create index idx_fitness_journal_user_recorded_at
  on public.fitness_journal (user_id, recorded_at desc);

create trigger on_fitness_journal_updated
  before update on public.fitness_journal
  for each row execute function public.handle_updated_at();
```

### 3.4 Row Level Security (RLS) Policies

RLS must be enabled on every table. No anonymous (`anon`) access is permitted.

```sql
-- Enable RLS
alter table public.profiles enable row level security;
alter table public.weight_logs enable row level security;

-- Profiles policies (id = auth.uid())
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can delete own profile"
  on public.profiles for delete
  to authenticated
  using (auth.uid() = id);

-- Weight logs policies (user_id = auth.uid())
create policy "Users can view own weight logs"
  on public.weight_logs for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own weight logs"
  on public.weight_logs for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own weight logs"
  on public.weight_logs for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own weight logs"
  on public.weight_logs for delete
  to authenticated
  using (auth.uid() = user_id);
```

*(If P1 tables are created, apply the exact same 4 `authenticated` policies checking `auth.uid() = user_id` to `body_measurements` and `fitness_journal`.)*

### 3.5 Security Guardrails
- **Keys:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (publishable key) may be present in frontend code or Vercel client env vars. Never store or bundle `service_role` keys.
- **Explicit `user_id` Assignment:** Even though RLS enforces `with check (auth.uid() = user_id)`, the client must explicitly send `user_id: user.id` on inserts (and `id: user.id` on profile upsert).

---

## 4. Authentication & Routing Architecture

### 4.1 Supabase Auth Configuration
- **Provider:** Email + Password (`supabase.auth.signUp`, `supabase.auth.signInWithPassword`, `supabase.auth.signOut`).
- **Session Handling:** On app boot, `AuthContext` calls `supabase.auth.getSession()` and subscribes to `supabase.auth.onAuthStateChange((_event, session) => ...)`.
- **Email Confirmation Consideration (Weekend MVP):**
  - By default, Supabase requires email verification before issuing an active session on `signUp`.
  - **Recommended for Weekend MVP:** Either disable *"Confirm email"* in Supabase Dashboard (`Authentication -> Providers -> Email`) for instant onboarding, **or** handle `data.user && !data.session` in the Sign-Up UI by displaying: *"Account created. Please check your email to verify your account before signing in."*
- **Minimum Password Rule:** Enforce at least 6 characters (matching Supabase Auth default) in client validation before submitting.

### 4.2 Route Map & Guards

| Route | Access Level | Condition / Behavior | Screen Purpose |
|---|---|---|---|
| `/auth` | Public only | Redirects to `/` if authenticated | Sign In / Sign Up tabs |
| `/onboarding` | Authenticated | Redirects to `/` if profile already exists | Initial profile & goal setup |
| `/` | Protected + Onboarded | Redirects to `/auth` if unauthenticated; `/onboarding` if no profile | Dashboard (summary cards, chart, quick log CTA) |
| `/log` | Protected + Onboarded | Same guard as `/` (can also be opened as a modal/drawer from Dashboard) | Add a new weight entry |
| `/history` | Protected + Onboarded | Same guard as `/` | Full list of entries with Edit & Delete |
| `/settings` | Protected + Onboarded | Same guard as `/` | Edit profile/goals, Sign out |
| `*` | Fallback | Redirects to `/` | Prevents dead links |

---

## 5. Frontend Module & State Architecture

### 5.1 Directory Structure

```text
gaintrack/
├── public/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.jsx          # Mobile bottom nav + desktop top nav + main container
│   │   │   └── ProtectedRoute.jsx    # Auth & onboarding guard wrapper
│   │   ├── dashboard/
│   │   │   ├── SummaryCards.jsx      # Current, Start, Target, Net Change, Progress bar
│   │   │   ├── WeightChart.jsx       # Recharts LineChart + 7d/30d/All filter + empty states
│   │   │   └── QuickLogBanner.jsx    # Prominent "Log weight" CTA
│   │   ├── weights/
│   │   │   ├── WeightForm.jsx        # Reusable form for Create & Edit (with duplicate handling)
│   │   │   ├── WeightHistoryList.jsx # Chronological list with edit/delete triggers
│   │   │   └── DeleteConfirmModal.jsx# Accessible confirmation dialog
│   │   └── common/
│   │       ├── Button.jsx
│   │       ├── Input.jsx
│   │       ├── Alert.jsx             # Error / success / info banners
│   │       └── LoadingSpinner.jsx
│   ├── contexts/
│   │   └── AuthContext.jsx           # User, session, profile, auth actions, refreshProfile
│   ├── hooks/
│   │   └── useWeightLogs.js          # Fetch, create, update, delete, overwrite-on-duplicate
│   ├── lib/
│   │   └── supabase.js               # Singleton createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
│   ├── pages/
│   │   ├── AuthPage.jsx
│   │   ├── OnboardingPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── LogWeightPage.jsx
│   │   ├── HistoryPage.jsx
│   │   └── SettingsPage.jsx
│   ├── utils/
│   │   ├── calculations.js           # Pure functions for net change, remaining, progress %
│   │   ├── date.js                   # Timezone-safe YYYY-MM-DD helpers
│   │   └── validation.js             # Form & numeric validation rules
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css                     # Tailwind directives
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
└── vercel.json                       # SPA rewrite rules
```

### 5.2 State Management Design
- **`AuthContext`:** Holds `{ session, user, profile, authLoading, profileLoading, signIn, signUp, signOut, saveProfile, refreshProfile }`.
  - When `user` becomes non-null, fetch `profiles` for `user.id` using `.maybeSingle()`.
  - `profile === null` (after `profileLoading === false`) triggers redirect to `/onboarding`.
- **`useWeightLogs` Hook (or `WeightLogsContext` if shared across routes):**
  - Recommendation: Expose a lightweight `WeightLogsContext` wrapped inside the authenticated shell (or pass state via hook + refetch on mount) so adding/editing/deleting on `/log` or `/history` immediately reflects on `/` without stale data.
  - Operations:
    - `fetchLogs()`: `select('*').order('recorded_at', { ascending: false })`
    - `addLog({ weight_kg, recorded_at, notes })`
    - `updateLog(id, { weight_kg, recorded_at, notes })`
    - `upsertLogByDate({ weight_kg, recorded_at, notes })` *(used when user confirms overwriting an existing entry for that date)*
    - `deleteLog(id)`

---

## 6. Data Access Contracts & Error Handling

### 6.1 Profile Operations

| Action | Supabase Query | Notes |
|---|---|---|
| Fetch profile | `supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()` | Returns `null` if user hasn't onboarded yet (`maybeSingle()` avoids 406 error) |
| Create / Update profile | `supabase.from('profiles').upsert({ id: user.id, height_cm, starting_weight_kg, target_weight_kg, goal_type }, { onConflict: 'id' }).select().single()` | Used by both Onboarding and Settings |

### 6.2 Weight Log Operations

| Action | Supabase Query | Error / Conflict Handling |
|---|---|---|
| List logs | `supabase.from('weight_logs').select('*').order('recorded_at', { ascending: false })` | RLS scopes automatically to `auth.uid()` |
| Create log | `supabase.from('weight_logs').insert({ user_id: user.id, weight_kg, recorded_at, notes }).select().single()` | If `error.code === '23505'` (unique violation on `(user_id, recorded_at)`), do **not** silently fail — return `{ conflict: true, existingDate: recorded_at }` so UI prompts user to update existing entry or pick another date |
| Overwrite duplicate | `supabase.from('weight_logs').upsert({ user_id: user.id, weight_kg, recorded_at, notes }, { onConflict: 'user_id,recorded_at' }).select().single()` | Triggered only after user confirms replacing the entry for `recorded_at` |
| Edit log | `supabase.from('weight_logs').update({ weight_kg, recorded_at, notes }).eq('id', id).select().single()` | If user changes `recorded_at` to a date that already has an entry, handle `23505` with clear inline error ("Another entry already exists for this date.") |
| Delete log | `supabase.from('weight_logs').delete().eq('id', id)` | Only called after explicit user confirmation in `DeleteConfirmModal` |

### 6.3 Validation Rules (`src/utils/validation.js`)

Run client-side before every Supabase write to provide instant field-level errors:

- **`height_cm`:** Required, finite number, `50 <= value <= 300`.
- **`starting_weight_kg` / `target_weight_kg` / `weight_kg`:** Required, finite number, `20 <= value <= 500`, max 2 decimal places (normalize/round to 2 decimals or `Number(val.toFixed(2))`).
- **`goal_type`:** Required, one of `'gain' | 'lose' | 'maintain'`.
  - **Soft/Hard consistency check:**
    - If `goal_type === 'gain'` and `target_weight_kg <= starting_weight_kg`, show validation warning/error: *"For a weight-gain goal, target weight should be higher than starting weight."*
    - If `goal_type === 'lose'` and `target_weight_kg >= starting_weight_kg`, show validation error: *"For a weight-loss goal, target weight should be lower than starting weight."*
    - If `goal_type === 'maintain'`, `target_weight_kg` may equal `starting_weight_kg` (or be within a small band).
- **`recorded_at`:** Required valid `YYYY-MM-DD` string; must not be in the future relative to the user's local calendar date (`recorded_at <= getTodayLocalISO()`).
- **`notes`:** Optional string, trimmed, max `500` characters. Store `null` (or empty string normalized to `null`) when blank.

---

## 7. Business Logic, Calculations & Date Handling

All dashboard metrics and chart transformations must live in pure functions (`src/utils/calculations.js` and `src/utils/date.js`) so they are deterministic and testable.

### 7.1 Timezone-Safe Date Utilities (`src/utils/date.js`)
JavaScript's `new Date('YYYY-MM-DD')` parses as UTC midnight, which displays the previous day in UTC-negative timezones. To prevent off-by-one date bugs:
- **`getTodayLocalISO()`**: Formats local `new Date()` year, month, and day into `'YYYY-MM-DD'`.
- **`parseLocalDate(isoDate)`**: Splits `'YYYY-MM-DD'` into `[y, m, d]` and returns `new Date(y, m - 1, d)` (local midnight).
- **`formatShortDate(isoDate)`**: Formats local date for chart axes/cards (e.g., `"Nov 29"`).
- **`formatFullDate(isoDate)`**: Formats local date for history/tooltips (e.g., `"Nov 29, 2026"`).
- **`getCutoffDateISO(days)`**: Subtracts `days - 1` (or `days`) from today's local date and returns `'YYYY-MM-DD'` string for string-comparable filtering (`log.recorded_at >= cutoffISO`).

### 7.2 Dashboard Metric Calculations (`src/utils/calculations.js`)

Given `profile` (`starting_weight_kg`, `target_weight_kg`, `goal_type`) and `logs` (array of weight logs):

1. **Sorted Logs:**
   - `logsDesc`: sorted by `recorded_at` descending (for history list & current weight).
   - `logsAsc`: sorted by `recorded_at` ascending (for chart).
   - Note: Numeric fields from PostgreSQL `numeric` columns may arrive as numbers or strings depending on driver serialization; always coerce with `Number(value)` before arithmetic.

2. **Current Weight (`currentWeight`):**
   - If `logsDesc.length > 0`: `Number(logsDesc[0].weight_kg)` (and `latestDate = logsDesc[0].recorded_at`).
   - If `logsDesc.length === 0`: `null` (Dashboard displays `"No entries yet"` and prompts user to log their first weight).

3. **Net Change (`netChange`):**
   - Only calculated when `currentWeight !== null`:
   - `netChange = roundTo1Or2(currentWeight - Number(profile.starting_weight_kg))`
   - Display format: `+1.8 kg`, `-2.3 kg`, or `0.0 kg`.

4. **Remaining to Target (`remainingToTarget`):**
   - Only calculated when `currentWeight !== null`:
   - `remainingToTarget = Math.abs(Number(profile.target_weight_kg) - currentWeight)`

5. **Direction-Aware Progress Percentage (`progressPercent`):**
   Let `start = Number(profile.starting_weight_kg)`, `target = Number(profile.target_weight_kg)`, `current = currentWeight`.
   - If `current === null`: return `{ applicable: false, percent: null, statusLabel: 'Log your first weight to track progress' }`.
   - If `profile.goal_type === 'maintain'` or `start === target`:
     - Return `{ applicable: false, percent: null, statusLabel: remainingToTarget <= 0.5 ? 'On target' : `${remainingToTarget.toFixed(1)} kg from target` }`.
   - If `profile.goal_type === 'gain'`:
     - `totalDelta = target - start`
     - If `totalDelta <= 0`: return `{ applicable: false, percent: null, statusLabel: 'Check target weight in settings' }`.
     - `rawPercent = ((current - start) / totalDelta) * 100`
   - If `profile.goal_type === 'lose'`:
     - `totalDelta = start - target`
     - If `totalDelta <= 0`: return `{ applicable: false, percent: null, statusLabel: 'Check target weight in settings' }`.
     - `rawPercent = ((start - current) / totalDelta) * 100`
   - Clamp bar display value: `clampedPercent = Math.max(0, Math.min(100, Math.round(rawPercent)))`.
   - Status handling:
     - `rawPercent >= 100`: Goal reached (`100%`).
     - `rawPercent < 0`: Show `0%` on progress bar without negative percentage or shaming copy (e.g., `"0% — Fluctuations are normal; keep logging"` or neutral `"0%"`).

### 7.3 Chart Data Filtering & Formatting
- **Filters:**
  - `'7d'`: `recorded_at >= getCutoffDateISO(6)` (today + previous 6 days = 7-day window)
  - `'30d'`: `recorded_at >= getCutoffDateISO(29)` (30-day window)
  - `'all'`: all entries
- **Sorting:** Ascending by `recorded_at`.
- **Y-Axis Scaling:** Compute `minVal = Math.min(...weights, targetWeight)` and `maxVal = Math.max(...weights, targetWeight)`, then set Recharts `YAxis` domain to `[Math.floor(minVal - 2), Math.ceil(maxVal + 2)]` so realistic 0.2–1.0 kg changes are clearly legible.
- **Target Reference Line:** Render `<ReferenceLine y={Number(profile.target_weight_kg)} strokeDasharray="4 4" ... />` with a subtle `"Target"` label.
- **Empty & Single-Point States:**
  - `0` entries in selected range: Render clean card explaining no entries exist in the selected timeframe (with `"Switch to All time"` or `"Log weight"` button).
  - `1` entry in selected range: Render the chart with dot enabled (`dot={{ r: 5 }}`) plus a calm helper caption: *"1 entry recorded in this period. Log more days to see your trend line."*

---

## 8. UI / UX Technical Specifications

### 8.1 Layout & Navigation
- **Mobile (< 768px):** Fixed bottom navigation bar with 3–4 destinations:
  1. **Dashboard** (`/`)
  2. **Log** (`/log` — emphasized center/primary button)
  3. **History** (`/history`)
  4. **Settings** (`/settings`)
- **Desktop (>= 768px):** Clean top header navigation bar with `max-w-4xl mx-auto` content container and prominent `"Log weight"` primary CTA button.

### 8.2 Screen Requirements & States

Every data-driven screen must explicitly implement four UI states:
1. **Loading:** Subtle skeleton cards or centered spinner (prevent layout flash before auth/profile check resolves).
2. **Empty:** Encouraging prompt + primary CTA (no dead ends).
3. **Success:** Brief inline banner or auto-dismissing toast (`"Weight entry saved"`, `"Profile updated"`).
4. **Error:** Non-technical, actionable alert box with retry option if network-related.

### 8.3 Accessibility & Mobile Ergonomics
- Use `type="number"` with `step="0.1"` (or `step="0.01"`) and `inputMode="decimal"` on weight/height inputs so mobile browsers open the numeric keypad.
- Default `recorded_at` in `WeightForm` to `getTodayLocalISO()`.
- Maintain WCAG AA contrast (`>= 4.5:1` for body text) using calm slate/neutral backgrounds and an accessible accent (e.g., `emerald-600` or `indigo-600`).
- Confirmation modal (`DeleteConfirmModal`) must trap or manage focus cleanly, support `Escape` key to close, and clearly state the entry date and weight being deleted.
- Copy tone check: Never show red warning badges for weight fluctuations, missed days, or `0%` progress. Frame all metrics neutrally and informatively.

---

## 9. Environment Configuration & Deployment (Vercel)

### 9.1 Environment Variables
Create `.env.example` in the repository root:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```
Add `.env` and `.env.local` to `.gitignore`. Configure both variables in Vercel Project Settings (`Production` and `Preview`).

### 9.2 SPA Routing on Vercel (`vercel.json`)
Because GainTrack uses `BrowserRouter`, direct navigation or browser refresh on `/history` or `/settings` will return 404 on Vercel without a rewrite rule. Include `vercel.json` at the project root:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### 9.3 Supabase Production Auth Settings
Before final sign-off, configure in Supabase Dashboard -> `Authentication -> URL Configuration`:
- **Site URL:** `https://<your-vercel-domain>.vercel.app`
- **Redirect URLs:** `http://localhost:5173/**` and `https://<your-vercel-domain>.vercel.app/**`

---

## 10. Testing & Verification Plan

### 10.1 Automated Unit Tests (Recommended — Vitest)
Target pure logic in `src/utils/calculations.js`, `src/utils/date.js`, and `src/utils/validation.js`:
- `gain` goal: progress 0% at start, 50% halfway, 100% at target, clamped at 0% if below start, 100% if above target.
- `lose` goal: progress 50% when halfway down, 100% at target.
- `maintain` goal & `start === target`: returns `applicable: false` (no `NaN` / divide-by-zero).
- `0` weight logs: `currentWeight` is `null`, `netChange` is `null`.
- Date formatting & cutoff: `'2026-11-29'` parses without shifting to `'2026-11-28'` across timezones.

### 10.2 End-to-End & Security Verification Checklist (Pre-Launch)
Map directly to MVP Success Criteria (PRD Section 12):
- [ ] **Auth Flow:** Sign up new User A -> redirected to `/onboarding`; sign out -> redirected to `/auth`; sign in -> redirected to `/`.
- [ ] **Profile Persistence:** Save height, starting weight, target weight, goal type -> refresh browser -> values persist on Dashboard and Settings.
- [ ] **Create & Duplicate Handling:** Log weight for today -> appears immediately on Dashboard & Chart. Attempt to log a second weight for today -> duplicate prompt appears; confirming overwrite updates the existing entry rather than creating a duplicate row.
- [ ] **Edit & Delete:** Edit an entry's weight/note/date in `/history` -> updates reflected on Dashboard & Chart. Delete an entry after modal confirmation -> removed from DB and persists after reload.
- [ ] **Time Filters:** Toggle `7D`, `30D`, and `All` with historical test entries (e.g., 45 days ago, 10 days ago, today) -> chart updates points accurately in ascending date order.
- [ ] **RLS Isolation Test:** Sign in as User B in an incognito window -> verify User B sees zero entries from User A, and direct API calls attempting to read/update User A's `weight_logs` ID return empty / permission error.
- [ ] **Responsive Check:** Verify layout at `375x667` (mobile) and `1280x800` (desktop) with no horizontal overflow.
- [ ] **Deployment Smoke Test:** Deploy to Vercel, refresh `/history` directly to verify `vercel.json` rewrite, and complete full log cycle on the live URL.

---

## 11. Implementation Sequence (Mapped to Weekend Plan)

1. **Phase 1 — Foundation & Database:** Scaffold Vite + React + Tailwind + React Router + Recharts + `@supabase/supabase-js`; create Supabase project; run P0 SQL + RLS policies; verify `.env.local` and `src/lib/supabase.js`.
2. **Phase 2 — Auth & Onboarding:** Build `AuthContext`, `ProtectedRoute`, `AuthPage`, and `OnboardingPage` (plus `SettingsPage`).
3. **Phase 3 — Weight Logging & History:** Build `utils/date.js`, `utils/validation.js`, `useWeightLogs`, `WeightForm` (with duplicate-date conflict handling), `LogWeightPage`, `HistoryPage`, and `DeleteConfirmModal`.
4. **Phase 4 — Dashboard & Chart:** Build `utils/calculations.js`, `SummaryCards`, `WeightChart` (Recharts + `7d`/`30d`/`all` filters + target line + empty states), and `DashboardPage`.
5. **Phase 5 — QA & Deployment:** Run unit tests (if added), execute Section 10.2 checklist (including User A vs User B RLS test), add `vercel.json`, deploy to Vercel, and configure Supabase Auth URLs.
6. **Phase 6 — Optional P1 (Only if P0 is deployed & verified):** Add UI pages/components for `body_measurements` and `fitness_journal` using the P1 schema in Section 3.3.
