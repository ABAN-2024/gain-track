# GainTrack
## Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Weekend MVP  
**Product type:** Personal weight and fitness progress tracker  
**Primary platform:** Responsive web app (mobile-first)

---

## 1. Product overview

**GainTrack** is a simple personal health and fitness app that helps an individual record body weight over time, understand their weight-gain or weight-loss trend, and stay accountable to a personal fitness goal.

The MVP focuses on consistent weight logging and clear progress visualization. It is designed to be built and deployed over one weekend using a small technology stack.

### Product vision

Make it easy for a person to understand how their body weight changes over time, without the complexity of a full nutrition or fitness platform.

### Problem statement

People pursuing weight or fitness goals may record their weight inconsistently or across different places, making it difficult to see long-term progress. GainTrack provides one simple place to log weight and review the trend.

### Goals

- Let a user record their weight in a few seconds.
- Show current, starting, and target weight.
- Visualize weight history over time.
- Keep historical entries available for review.
- Provide a clean, responsive experience that works on a phone.

### Non-goals for the MVP

- Calorie or macro tracking.
- Meal planning or food databases.
- Wearable or smart-scale integrations.
- Social feeds, friends, or leaderboards.
- AI-generated health advice.
- Medical diagnosis or treatment recommendations.
- Complex workout programming.

---

## 2. Target user and persona

### Primary persona: The self-directed fitness beginner

**Name:** Alex (fictional persona)  
**Age:** 18–30  
**Profile:** A student or young professional working toward a personal weight or fitness goal. They may be trying to gain weight and muscle, lose weight, or maintain their current weight.

**Needs**
- A quick way to record weight.
- A clear view of progress over weeks and months.
- A personal target to work toward.
- A simple history of previous entries.
- A tool that does not require extensive setup.

**Frustrations**
- Forgetting previous measurements.
- Not knowing whether weight is trending up or down.
- Apps that require detailed food or workout logging.
- Too many features and notifications.

**Motivation**
- See measurable progress.
- Stay consistent.
- Understand personal trends rather than relying on memory.

**Technical comfort:** Comfortable using a mobile browser and basic apps.

### User story

> As someone working toward a personal fitness goal, I want to log my weight and see how it changes over time so I can understand my progress and stay consistent.

---

## 3. Product scope and requirements

### P0: Must-have features

#### 3.1 Profile and goal setup
- User can enter height.
- User can enter starting weight.
- User can set a target weight.
- User can choose their goal direction: gain, lose, or maintain.
- Profile data is associated with the signed-in user.

#### 3.2 Weight logging
- User can enter weight in kilograms.
- User can select the date of the measurement.
- User can optionally add a note.
- User can save an entry.
- User can view previous entries.
- User can edit or delete an entry.
- The app should prevent accidental duplicate entries for the same user and date, or clearly handle them if multiple entries are allowed.

#### 3.3 Dashboard
Display:
- Latest recorded weight.
- Starting weight.
- Target weight.
- Net change from starting weight.
- Progress toward target, where meaningful.
- A clear action to log a new measurement.

#### 3.4 Progress chart
- Display weight history as a line chart.
- Provide simple time filters: 7 days, 30 days, and all time.
- Show dates and weight values on chart interaction.
- Display a helpful empty state when there is not enough data.

### P1: Optional if time allows

#### 3.5 Body measurements
Allow users to record optional measurements:
- Chest
- Waist
- Arms
- Thighs

Measurements should include a date and use centimetres.

#### 3.6 Fitness journal
Allow a short daily note about:
- Workout completed (yes/no).
- Energy level.
- Appetite.
- General notes.

**MVP recommendation:** Complete all P0 requirements before starting P1.

---

## 4. User journey

### Journey A: First-time user

1. User opens GainTrack.
2. User signs up or signs in.
3. User sees a short onboarding screen.
4. User enters height, starting weight, target weight, and goal direction.
5. User saves their profile.
6. User lands on the dashboard.
7. User records their current weight.
8. User sees the new entry reflected in the dashboard and chart.

**Success outcome:** The user completes setup and saves their first weight entry.

### Journey B: Returning user

1. User opens GainTrack.
2. User signs in if required.
3. User lands on the dashboard.
4. User reviews their latest weight and progress.
5. User selects “Log weight”.
6. User enters their weight and optional note.
7. User saves the entry.
8. The dashboard and chart update.

**Success outcome:** The user records a new measurement and can see the updated trend.

### Journey C: Reviewing progress

1. User opens the dashboard.
2. User views the weight trend chart.
3. User selects a time range.
4. User reviews changes across the selected period.
5. User opens weight history if they want to inspect or correct an entry.

**Success outcome:** The user can understand their weight trend without manually comparing entries.

---

## 5. User flow

### 5.1 First-time setup flow

```text
Open app
   |
   v
Sign up / Sign in
   |
   v
Profile setup
   |
   +--> Enter height
   |
   +--> Enter starting weight
   |
   +--> Enter target weight
   |
   +--> Select goal direction
   |
   v
Save profile
   |
   v
Dashboard
   |
   v
Log first weight
```

### 5.2 Daily weight logging flow

```text
Open app
   |
   v
Dashboard
   |
   v
Select "Log weight"
   |
   v
Enter weight
   |
   +--> Select measurement date
   |
   +--> Add optional note
   |
   v
Validate input
   |
   +--> Invalid: show clear error
   |
   +--> Valid
          |
          v
       Save entry
          |
          v
       Refresh dashboard and chart
          |
          v
       Show success confirmation
```

### 5.3 View and edit history flow

```text
Dashboard
   |
   v
Open weight history
   |
   v
Select an entry
   |
   +--> Edit entry --> Save changes
   |
   +--> Delete entry --> Confirm deletion
   |
   v
Return to updated history/dashboard
```

---

## 6. Functional requirements

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-01 | User authentication | P0 | User can sign up, sign in, and sign out. |
| FR-02 | Profile setup | P0 | User can save height, starting weight, target weight, and goal direction. |
| FR-03 | Add weight entry | P0 | Valid weight and date can be saved to the database. |
| FR-04 | View weight history | P0 | User can see their saved entries in date order. |
| FR-05 | Dashboard summary | P0 | Latest, starting, target, and net weight change are displayed when data exists. |
| FR-06 | Progress chart | P0 | Saved entries appear in a date-based line chart. |
| FR-07 | Edit weight entry | P0 | User can update an existing entry. |
| FR-08 | Delete weight entry | P0 | User can delete an entry after confirmation. |
| FR-09 | Time-range filter | P0 | User can filter chart data by 7 days, 30 days, or all time. |
| FR-10 | Body measurements | P1 | User can save and view dated measurements. |
| FR-11 | Fitness journal | P1 | User can save a dated workout and wellness note. |

---

## 7. Data model

Use Supabase PostgreSQL.

### 7.1 `profiles`

| Field | Type | Description |
|---|---|---|
| id | UUID, primary key | References authenticated user ID |
| height_cm | Numeric | User height in centimetres |
| starting_weight_kg | Numeric | Starting weight |
| target_weight_kg | Numeric | Goal weight |
| goal_type | Text | `gain`, `lose`, or `maintain` |
| created_at | Timestamp | Profile creation time |
| updated_at | Timestamp | Last profile update |

### 7.2 `weight_logs`

| Field | Type | Description |
|---|---|---|
| id | UUID, primary key | Unique entry ID |
| user_id | UUID, foreign key | References authenticated user |
| weight_kg | Numeric | Recorded weight in kilograms |
| recorded_at | Date | Measurement date |
| notes | Text, nullable | Optional note |
| created_at | Timestamp | Entry creation time |
| updated_at | Timestamp | Last entry update |

**Recommended constraint:** Unique `(user_id, recorded_at)` for one official weight entry per day in the MVP. If multiple daily entries are needed later, remove this constraint and add a measurement timestamp.

### 7.3 Optional P1 tables

**`body_measurements`**
- `id`
- `user_id`
- `recorded_at`
- `chest_cm`
- `waist_cm`
- `arms_cm`
- `thighs_cm`
- `notes`

**`fitness_journal`**
- `id`
- `user_id`
- `recorded_at`
- `workout_completed`
- `energy_level`
- `appetite_level`
- `notes`

### Data security

- Enable Supabase Row Level Security (RLS).
- Users can only read, create, update, or delete their own records.
- Associate all user-owned rows with the authenticated user ID.
- Never expose the Supabase service-role key in frontend code.

---

## 8. Key calculations and product logic

- **Current weight:** Most recent weight entry by measurement date.
- **Net change:** Current weight minus starting weight.
- **Remaining to target:** Absolute difference between current and target weight.
- **Progress percentage:** Calculate only when starting and target weights differ. Use direction-aware progress based on the selected goal.
- **Chart:** Sort entries by measurement date in ascending order before plotting.

Do not interpret a single measurement as a health outcome. Body weight naturally fluctuates. The app should present recorded values and trends, not medical conclusions.

---

## 9. UX and design requirements

**Design direction:** Minimal, calm, clean, and encouraging.

- Mobile-first responsive layout.
- Dashboard should be the default screen after sign-in.
- Make “Log weight” the most visible action.
- Use clear labels and kilograms as the default unit.
- Show dates with weight entries.
- Provide loading, empty, success, and error states.
- Avoid shaming language, streak pressure, or judgmental messages.
- Make all forms usable on small screens.
- Use accessible colour contrast and readable text.

### Main screens

1. **Authentication:** Sign up and sign in.
2. **Onboarding:** Height, starting weight, target weight, and goal.
3. **Dashboard:** Summary cards, chart, and quick log action.
4. **Log weight:** Weight, date, and optional note.
5. **History:** List of previous entries with edit and delete actions.
6. **Settings:** Update profile and sign out.

---

## 10. Recommended technology stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React + Vite | Fast setup and development |
| Language | JavaScript | Keeps the MVP approachable |
| Styling | Tailwind CSS | Quick responsive UI |
| Backend and database | Supabase | Hosted PostgreSQL and authentication |
| Charts | Recharts | Simple React chart components |
| Hosting | Vercel | Straightforward deployment |

**Keep the stack small:** Do not add a separate Express backend for this MVP. React can call Supabase using its client library, with access controlled by Row Level Security.

---

## 11. Weekend build plan

### Saturday

**Morning: Project setup**
- Create the React + Vite project.
- Install Tailwind CSS, Supabase client, and Recharts.
- Create the Supabase project.
- Create database tables and configure RLS.
- Connect the app to Supabase.

**Afternoon: Core functionality**
- Build authentication.
- Build profile setup.
- Build the weight logging form.
- Save and fetch weight entries.
- Build the weight history list.

### Sunday

**Morning: Dashboard**
- Build summary cards.
- Add the weight progress chart.
- Add date-range filters.
- Connect the dashboard to real database data.

**Afternoon: Finish and deploy**
- Add edit and delete actions.
- Test authentication and user data isolation.
- Test empty, invalid, and loading states.
- Check mobile responsiveness.
- Deploy to Vercel.

### Weekend deliverable

A deployed app where a user can:
1. Create an account.
2. Set a starting and target weight.
3. Log weight with a date.
4. View their weight history.
5. See their progress on a chart.

---

## 12. MVP success criteria

The MVP is complete when:

- [ ] A user can sign up and sign in.
- [ ] A user can complete profile setup.
- [ ] A user can create a weight entry.
- [ ] Entries persist after refreshing the app.
- [ ] A user can view, edit, and delete their entries.
- [ ] Dashboard figures reflect saved data.
- [ ] The chart displays the user's weight history.
- [ ] A user cannot access another user's records.
- [ ] The app works on mobile and desktop.
- [ ] The app is deployed and usable through a public URL.

---

## 13. Future improvements (not part of the weekend MVP)

- Calorie and protein tracking.
- Meal and workout logging.
- Progress photos.
- Body measurement charts.
- Weekly progress summaries.
- Reminders to record weight.
- CSV export and data backup.
- Smart-scale or wearable integrations.
- Optional BMI calculation with clear limitations and context.

**Product principle:** Build the smallest useful version first. Reliable weight logging and an accurate progress chart matter more than adding many features.
