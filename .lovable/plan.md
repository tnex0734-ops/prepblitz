
## Important context first

This project is on **Lovable Cloud (Supabase)** — `supabase.auth`, Postgres + RLS, Supabase Storage, Realtime. The earlier Phase-2 prompt mentioned migrating to Firebase, but no Firebase code was ever added. I will implement every fix using the equivalent Supabase mechanism:

| Firebase term in your prompt | Actual implementation |
|---|---|
| Firestore `addDoc` / `onSnapshot` | `supabase.from(...).insert()` + Supabase Realtime channel |
| Firestore security rules | Postgres RLS policies (migration) |
| Firebase Storage | Supabase Storage bucket `uploads` |
| Firebase Auth GoogleAuthProvider | `supabase.auth.signInWithOAuth({ provider: 'google' })` (already wired via `lovable.auth`) |
| `users/{uid}` doc | Existing `profiles` table (already there) |

If you'd rather actually swap to Firebase, say so — that's a much larger rebuild, not a "targeted fix."

---

## Fix 1 — Remove onboarding, auth-first entry

- Delete `src/pages/Onboarding.tsx`.
- In `src/App.tsx`: remove `Onboarding` import, the `onboarded` localStorage gate, and the `prepblitz_onboarded` redirect chain.
- New gate in `AppRoutes`:
  - Subscribe to `supabase.auth.onAuthStateChange` + initial `getSession`.
  - If no session and route ≠ `/auth` / `/reset-password` → redirect to `/auth`.
  - If session exists and route = `/auth` → redirect to `/`.
- Rework `AuthPage`:
  - Center card max-w 420px, PrepBlitz wordmark.
  - **Primary "Continue with Google" button** at top, full-width, h-[52px].
  - "or" divider, then email + password inputs and a single submit that toggles between Sign In / Create Account via a link below.
  - Remove "Skip for now" button.
- On any successful auth (Google or email), upsert `profiles` row `{ user_id, name, avatar_url, xp:0, level:1, streak:0, last_active: now() }` if missing, then `navigate('/')`.

## Fix 2 — Subjects persist + realtime

In `HomeDashboard.tsx`:
- Replace one-time `select` with a Supabase Realtime subscription on the `subjects` table filtered by `user_id`, plus initial fetch ordered by `created_at desc`. Unsubscribe on unmount.
- Extend `subjects` schema (migration) to add: `subject_type text`, `session_count int default 0`, `last_studied timestamptz`. Keep existing rows working (nullable / defaults).
- `handleAddSubject` writes through Supabase only (drop the optimistic `setSubjects` — the realtime sub will deliver the row). Add inline type chip selector (small pill).
- Subject card: name 15px/600, type pill tinted with `--primary`, `formatDistanceToNow(last_studied) + " ago"` via `date-fns` (already a dep) or fallback "Not started yet", and "{session_count} sessions".
- Delete uses inline "Delete?" Yes/No (no modal); realtime sub removes the card.

Verify RLS on `subjects` already restricts to `user_id = auth.uid()` (it does in current schema — confirm via linter after migration).

## Fix 3 — Document previews persist across refresh

- Migration: create table `uploads` `{ id uuid pk, session_id uuid, user_id uuid, file_name text, file_type text, file_url text, extracted_text text, created_at timestamptz default now() }` with RLS (owner OR shared-session viewer — see Fix 4).
- Create Supabase Storage bucket `uploads` (private). Storage RLS: write only if path starts with `auth.uid()/`; read if authenticated (recipient access enforced by signed-URL flow at app layer).
- Rework `src/components/session/DocumentViewer.tsx` + the upload handler in `SessionPage.tsx`:
  1. On upload → `supabase.storage.from('uploads').upload(\`${user.id}/${sessionId}/${uuid}-${file.name}\`, file)`.
  2. Get a long-lived signed URL (`createSignedUrl`, 7d) — store as `file_url` in the `uploads` row.
  3. Insert `uploads` row with `session_id`, `user_id`, `file_name`, `file_type`, `extracted_text` (filled by existing ingest function async).
- On `SessionPage` mount: subscribe via Realtime to `uploads where session_id = currentSessionId`; map rows → `DocTab[]` (`url = file_url`).
- PDF rendering keeps current `<iframe>` (no react-pdf dep change). Add per-tab loading skeleton (use `Skeleton` component) until `file_url` is set, and error fallback "Could not load file. Try re-uploading." with a re-upload button.
- Persist `activeTabId` in `sessionStorage` keyed by `activeTab_${sessionId}`; restore on mount.

## Fix 4 — Shared sessions

- Migration: add columns to `sessions` → `share_token text unique`, `shared_with uuid[] default '{}'`.
- New RLS policies (replacing owner-only read on `sessions`):
  - SELECT allowed if `user_id = auth.uid()` OR `auth.uid() = ANY(shared_with)` OR `share_token IS NOT NULL` (token gate enforced at fetch layer with `eq('share_token', token)`).
  - UPDATE/DELETE remain owner-only.
- `uploads` SELECT policy: owner OR exists matching `sessions` row where viewer has access.
- Route: keep `/session` and add `/session/:sessionId` (optional `?token=`).
- `SessionPage` logic:
  - Parse `:sessionId` and `token`. Fetch session row; verify `share_token === token` or current uid in `shared_with`, else show "This link has expired or is invalid".
  - If unauthenticated → redirect `/auth?returnUrl=/session/{id}?token={t}`; AuthPage honors `returnUrl` after sign-in.
  - In shared mode (not owner): show top banner "Shared by {ownerName} · {subjectName}" with **Fork Session** button on the right (creates a new `sessions` row owned by viewer, copies messages array + clones upload rows). Disable composer → read+comment only (comments stored as messages with `role:'comment'`).
- Banner styling uses existing `--primary` token at 12% / 6% opacity (works in both themes — meets the "no hardcoded hex" rule).

## Fix 5 — Remove Learn page

- Delete `src/pages/LearnPage.tsx`.
- `src/App.tsx`: remove import + `<Route path="/learn">`.
- `src/components/AppLayout.tsx`: remove the `Learn` entry from `NAV_ITEMS` and `MOBILE_NAV`. Slot stays empty (no replacement; Tools already in NAV_ITEMS).
- Grep for any remaining `to="/learn"` / `navigate("/learn")` and remove.

## Fix 6 — Active session context across tools

- New `src/contexts/SessionContext.tsx` exposing `{ sessionId, subjectId, subjectName, mode, uploads, messages, ...setters, loadSession(id), clearSession() }`. Provider mounted in `App.tsx` inside `AppRoutes`.
- On session start/load, write `localStorage.setItem('activeSessionId', id)`. On app mount, if present, hydrate context from Supabase (`sessions` + `uploads` + `previous_chats`).
- Wire each tool page to read context (no change to their UI shells, just data sources):
  - `FlashcardsPage` → uses joined `extracted_text` from `uploads`.
  - `AdaptiveQuizPage` → uses `messages` + `uploads` text.
  - `CheatsheetPage` → pre-fills topic from `subjectName`.
  - `AISummaryPage` → uses `uploads` text.
  - `VideoSuggestionsPage` → query = `subjectName`.
  - `VoiceAssistantPage` → posts into the same session's chat thread.
- If no active session when a tool page loads → show inline CTA "Start a session to use this tool" → `/session`.

## Fix 7 — Theme polish

- 7a (no-flash): add inline script to `index.html` `<head>`:
  ```html
  <script>
    try {
      const t = localStorage.getItem('prepblitz_theme');
      if (t === 'light') document.documentElement.classList.remove('dark');
      else document.documentElement.classList.add('dark');
    } catch(e){}
  </script>
  ```
  Remove the duplicate effect in `App.tsx` (or keep but no-op since class is already applied).
- 7b (hardcoded colors): grep `src/` for `#[0-9A-Fa-f]{3,6}` and `bg-\[#`. Replace with `bg-card`, `bg-background`, `text-foreground`, etc., or `dark:` Tailwind variants. Known offenders to audit: `index.css` `.neu-raised.dark` uses raw `hsl(340 20% 8%)` — switch to `hsl(var(--card))`; same for `.timer-card`, `.ai-bubble`.
- 7c (neumorphic shadows): rewrite `.neu-raised` shadows using CSS vars defined per theme so light mode picks up the bright top-left highlight:
  ```css
  :root { --card-shadow: -4px -4px 10px rgba(255,255,255,0.85), 4px 4px 12px rgba(0,0,0,0.10); }
  .dark { --card-shadow: -4px -4px 10px rgba(255,255,255,0.04), 4px 4px 14px rgba(0,0,0,0.55); }
  .neu-raised { box-shadow: var(--card-shadow); }
  ```
- 7d (icons): audit sidebar / nav icons — they already use `text-muted-foreground` + `text-primary`, just verify no `fill="..."` overrides; switch any to `currentColor`.
- 7e (heatmap empty cell): set `--heatmap-0` light value to `350 30% 89%` (≈ `#EDD8DB`) in `:root` — currently `350 30% 92%` which renders too pale.

---

## Database changes (single migration)

```sql
-- Subjects: extra fields
alter table subjects
  add column if not exists subject_type text,
  add column if not exists session_count int not null default 0,
  add column if not exists last_studied timestamptz;

-- Uploads table
create table if not exists uploads (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade,
  user_id uuid not null,
  file_name text not null,
  file_type text not null,
  file_url text,
  extracted_text text,
  created_at timestamptz not null default now()
);
alter table uploads enable row level security;

-- Sessions: sharing
alter table sessions
  add column if not exists share_token text unique,
  add column if not exists shared_with uuid[] not null default '{}';

-- Replace sessions select policy
drop policy if exists "Users can view own sessions" on sessions;
create policy "View own or shared sessions" on sessions
  for select using (
    auth.uid() = user_id
    or auth.uid() = any(shared_with)
    or share_token is not null
  );

-- Uploads policies
create policy "Read own or shared uploads" on uploads
  for select using (
    auth.uid() = user_id
    or exists(
      select 1 from sessions s
      where s.id = uploads.session_id
      and (s.user_id = auth.uid() or auth.uid() = any(s.shared_with))
    )
  );
create policy "Insert own uploads" on uploads
  for insert with check (auth.uid() = user_id);
create policy "Delete own uploads" on uploads
  for delete using (auth.uid() = user_id);

-- Storage bucket
insert into storage.buckets (id, name, public) values ('uploads','uploads',false)
  on conflict (id) do nothing;

create policy "Owner can upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Authenticated can read uploads" on storage.objects
  for select to authenticated using (bucket_id = 'uploads');
```

Realtime publication: `alter publication supabase_realtime add table subjects, uploads;`

---

## Files touched

- Delete: `src/pages/Onboarding.tsx`, `src/pages/LearnPage.tsx`
- Modify: `src/App.tsx`, `src/pages/AuthPage.tsx`, `src/pages/HomeDashboard.tsx`, `src/pages/SessionPage.tsx`, `src/components/AppLayout.tsx`, `src/components/session/DocumentViewer.tsx`, `src/index.css`, `index.html`
- Modify all six tool pages under `src/pages/tools/` to consume `SessionContext`
- New: `src/contexts/SessionContext.tsx`
- New migration for the SQL above

---

## Out of scope (call out explicitly)

- **No Firebase migration.** Stack stays on Lovable Cloud / Supabase. If you really want Firebase, that's a separate, larger task.
- No changes to QuizPage, ToolsPage shells, ProfilePage, SettingsPage, LeaderboardPage beyond removing dead `/learn` links and theme-token cleanup.

Approve and I'll implement all 7 fixes in order, with the migration first so RLS and uploads are ready before the UI wires in.
