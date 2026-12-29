# PrepBlitz : Study Sprint

Build a full-stack exam preparation web + mobile app called "PrepBlitz" using React + Vite + Framer Motion on the frontend and Supabase on the backend.

---

## PRODUCT VISION

PrepBlitz is a fast, focused, frictionless exam prep experience built for Gen Z students preparing under time pressure. It should feel dynamic, alive, and rewarding — not like a rigid study tool. Every interaction transforms pressure into progress. The app must feel like a "study sprint game", not a study app.

---

## TECH STACK

- Frontend: React + Vite + TypeScript

- Animations: Framer Motion (use extensively)

- Styling: Tailwind CSS

- Backend: Supabase (auth, database, storage, realtime)

- Icons: Lucide React (consistent stroke width 1.5, no emoji as icons)

- File handling: Supabase Storage

- AI: OpenAI API (GPT-4o for summaries, quiz generation, cheatsheets, voice)

- Voice: Web Speech API + ElevenLabs (TTS for audiobook/podcast feature)

- YouTube: YouTube Data API v3 (video suggestions by topic)

---

## DESIGN SYSTEM

### Color Tokens (Dark Mode Default)

- Background Primary: #0D0D0D

- Background Secondary: #141414

- Background Tertiary: #1A1A1A

- Surface: #1F1F1F

- Border: rgba(255,255,255,0.08)

- Border Hover: rgba(255,255,255,0.15)

- Accent (Primary): #F5A623 (Amber/Gold — energy, urgency, momentum)

- Accent Hover: #E8961A

- Success: #1DB893 (Teal — correct answers, completion)

- Error: #F07060 (Soft Coral — wrong answers, never harsh red)

- Warning: #F5A623

- Text Primary: #F0EEE8

- Text Secondary: #888780

- Text Tertiary: #555350

### Light Mode Tokens

- Background Primary: #FAFAF8

- Background Secondary: #F2F0EB

- Surface: #FFFFFF

- Border: rgba(0,0,0,0.08)

- Text Primary: #1A1A1A

- Text Secondary: #6B6965

- Accent: #F5A623 (same)

- Success: #1DB893 (same)

- Error: #F07060 (same)

### Typography System

- Font: Inter (Google Fonts)

- Display XL: 64px / weight 800 / tracking -0.03em (for XP numbers, streaks, big moments)

- Display L: 48px / weight 700 / tracking -0.02em

- Display M: 32px / weight 700

- Heading: 24px / weight 600

- Subheading: 18px / weight 500

- Body: 16px / weight 400 / line-height 1.6

- Small: 14px / weight 400

- Micro: 12px / weight 500 / tracking 0.04em (labels, badges)

### Border Radius

- Small: 8px

- Medium: 12px

- Large: 16px

- XL: 24px

- Full: 9999px (pills, badges)

### Spacing System (8pt grid)

4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96px

---

## INTERACTION DESIGN SYSTEM (FRAMER MOTION)

Apply these micro-interactions throughout the entire app:

### Core Principles

- Motion = feedback, not decoration

- All transitions: 150–300ms max

- Easing: [0.25, 0.46, 0.45, 0.94] for entries, [0.55, 0, 1, 0.45] for exits

- Never bounce, never elastic, never playful exaggeration

- Fast, controlled, intentional

### Micro-interaction Patterns

1. BUTTON PRESS: scale(0.97) on tap/click, 120ms ease-out

2. CARD HOVER (web): translateY(-2px), border opacity 0.15→0.25, 200ms

3. CORRECT ANSWER: background flashes to #1DB893 for 400ms, text weight jumps to 700, subtle scale(1.02)

4. WRONG ANSWER: background flashes soft coral #F07060 for 300ms, gentle shake (x: [0, -4, 4, -4, 0], 300ms)

5. XP GAIN: "+XP" text appears, floats upward (y: 0→-40px), fades out, 600ms total

6. STREAK NUMBER: count-up animation using spring, amber glow pulse

7. FLASHCARD FLIP: rotateY 0→180deg, 3D perspective-1000px, 300ms ease-out, content swaps at 90deg midpoint

8. SCREEN TRANSITIONS: shared layout animations, opacity fade + translateY(8px)→0

9. MODE SWITCH (Fast/Deep): sliding pill indicator, 250ms spring

10. PROGRESS BAR: smooth width transition, accent color fill, 400ms ease

11. COMPLETION SWEEP: full-width accent color line sweeps left→right across screen, 500ms

12. UNDERLINE HOVER (web): scaleX 0→1 from left, 200ms, accent color

13. SIDEBAR EXPAND (web): width 64px→240px, 250ms spring, icon labels fade in

14. TOAST/XP NOTIFICATION: slides in from bottom-right, auto-dismiss 2.5s

### Energy States

HIGH ENERGY (correct answers, completions, level ups):

- Use accent color #F5A623 + success #1DB893

- Scale animations, upward motion

- Bold typographic moments

LOW ENERGY (reading, studying, reviewing):

- Static, clean, no motion

- Typography dominant

- Minimal UI

---

## APP ARCHITECTURE & NAVIGATION

### Responsive Layout

MOBILE (< 768px):

- Bottom navigation bar: 4 items — Home, Learn, Quiz, Profile

- Safe area padding for iOS/Android

- Full-screen modals for AI panel

- Swipe gestures on flashcards

TABLET (768px–1024px):

- Bottom nav transitions to compact sidebar (icons only)

DESKTOP (> 1024px):

- Left sidebar: collapsed (64px icon-only) by default, expands to 240px on hover

- Right panel: AI Assistant drawer (slides in, 380px wide)

- Keyboard shortcuts: Cmd+K for AI, Cmd+/ for quick actions

### Sidebar Items (Desktop)

Top section: Home, Learn, Quiz, Leaderboard, Tools

Bottom section: Settings, Profile

### Bottom Nav (Mobile)

Home, Learn, Quiz, Profile

---

## SCREENS & FEATURES

---

### 1. ONBOARDING (3 screens)

Screen 1 — Welcome:

- Full dark screen, large animated "PrepBlitz" wordmark

- Tagline: "Study smarter. Not harder."

- "Get Started" CTA button (amber, full-width on mobile)

- Framer Motion: staggered text entry, letters animate in

Screen 2 — Goal Selection:

- "What are you preparing for?" 

- Grid of subject/exam type cards (JEE, NEET, UPSC, Board Exams, Custom)

- Multi-select, selected cards get amber border + checkmark

- "Skip for now" option

Screen 3 — Mode Preference:

- Introduce Fast Mode vs Deep Mode

- Two large cards, animated selection

- Brief description of each

- "Let's Blitz" CTA

---

### 2. AUTH SCREENS

Login + Signup screens:

- Minimal dark layout

- Email/password + Google OAuth via Supabase

- Animated form field focus states (amber underline expands on focus)

- No harsh error states — soft coral inline messages

- "Forgot password" flow

---

### 3. HOME DASHBOARD

Layout:

- Personalized greeting: "Ready to Blitz, [Name]?" with current time context

- Daily streak widget: large amber number + flame icon, count-up animation on load

- Blitz Level badge (e.g. "Level 7 — Blitz Scholar") with XP progress bar

- TODAY'S FOCUS card: AI-suggested topic based on last session

- Mode toggle (Fast / Deep) — sliding pill switcher, prominent placement

- Quick Stats row: Sessions today, Questions answered, Time studied (animated count-up)

- Recent Subjects horizontal scroll (cards with subject name, last studied, progress %)

- "Continue where you left off" card

- Leaderboard teaser: friend avatars + rank preview (only if friends added)

- Bottom: motivational micro-copy that rotates ("Keep going.", "Almost there.", "You've got this.")

---

### 4. LEARN FLOW

Step 1 — Subject/File Selection:

- Upload zone: drag-and-drop (web) / file picker (mobile)

- Accepted: PDF, DOCX, TXT, images

- Upload to Supabase Storage

- Progress bar animation during upload

- OR: Type a topic manually

- OR: Select from previous uploads

Step 2 — AI Summary Screen:

- Show uploaded document name + page count

- "Generating summary..." skeleton loader with pulsing animation

- Display AI-generated summary in clean readable card

- Key concepts highlighted in amber

- "Simplify further" button (re-prompts AI for ELI5 version)

- "Next: Flashcards" CTA

Step 3 — Flashcards:

- Max 10 cards per session (Hick's Law)

- Single card visible at a time, centered

- Card shows: Question front / Answer back

- 3D flip animation on tap/click (rotateY, perspective)

- Bottom: "Got it" (teal) / "Review again" (coral) buttons

- Progress dots at top (e.g. 3/10)

- Swipe left/right gesture support (mobile)

- Small XP gain animation after each card completed

Step 4 — Adaptive Quiz:

- 5–15 questions (adjusts based on mode)

- Question types: MCQ (4 options), True/False, Fill-in-blank

- Real-time difficulty adjustment: if 3 correct in a row → harder, if 2 wrong → easier

- Each answer: immediate feedback (correct/wrong animation)

- Progress bar at top fills as questions complete

- At end: Score screen with XP earned, streak update, "Review mistakes" option

Step 5 — Session Complete:

- Full completion screen

- Large bold score display (count-up animation)

- XP earned (animated number)

- Motivational message

- Options: "Download Cheatsheet", "Share Session", "Study Again", "Home"

---

### 5. FAST MODE

Activated from mode toggle on Home:

- Timer visible (5 minutes, countdown)

- Streamlined flow: AI Summary (30s read) → 5 Flashcards → 3 Quiz Questions

- Minimal UI, no distractions

- End with score + XP

---

### 6. DEEP MODE

Full learn flow as described above (Steps 1–5)

No timer, full feature access

---

### 7. AI ASSISTANT (SIDEBAR / DRAWER)

Trigger: floating button (bottom-right mobile), right panel (desktop)

- Chat interface with AI

- Context-aware: knows currently open subject/document

- Can answer questions about uploaded content

- Voice input button (Web Speech API)

- Quick prompts: "Summarize this", "Explain simply", "Make flashcards", "Quiz me"

- Typing indicator (3 dots pulsing)

- Message history within session

---

### 8. VOICE ASSISTANT

- Microphone button on AI Assistant panel

- Web Speech API for speech-to-text

- Visual feedback: animated waveform while listening

- Converts speech to text, sends to AI

---

### 9. YOUTUBE VIDEO SUGGESTIONS

- After AI summary is shown

- "Watch & Learn" section below summary

- 3 YouTube video cards (thumbnail, title, channel, duration)

- YouTube Data API v3 query: topic + "explained" / "lecture" / "revision"

- Open in modal player or external tab

---

### 10. CHEATSHEET GENERATOR

- Accessible from: session complete screen, Tools section

- User selects: specific topic / chapter / subject

- If too large: warn user — "This subject is too broad. Choose a specific chapter for best results."

- AI generates structured cheatsheet (headings, key points, formulas)

- Rendered as clean styled card

- Download as PDF button (use browser print / html2canvas)

- Share button

---

### 11. AUDIOBOOK / PODCAST FEATURE

- Available in Tools section

- User selects topic or uploads content

- AI generates audio script

- ElevenLabs TTS converts to audio (use a calm, clear voice)

- Audio player: play/pause, seek bar, speed control (0.75x, 1x, 1.25x, 1.5x)

- Download as MP3 option

- "Listen on the go" — background audio support

---

### 12. LEADERBOARD

- Only visible/active if user has added friends

- Tabs: Weekly / All-time / Subject-wise

- Ranking criteria: Quiz scores, Questions attempted, Time studied, Streaks

- Each entry: rank number, avatar, name, Blitz Level, score

- User's own row always visible (sticky at bottom if not in top 10)

- XP system: "Blitz Level" — Level name changes every 5 levels (Blitz Rookie → Blitz Scholar → Blitz Master → Blitz Legend)

- Animated rank changes

---

### 13. COLLABORATIVE FEATURE

- From session complete screen: "Share Session"

- Generates a shareable link

- Friends can join session context (same summary, flashcards, quiz)

- Real-time presence indicators (Supabase Realtime)

- Shared leaderboard for that session

---

### 14. OFFLINE MODE

- Toggle in Settings: "Save for Offline"

- Saves: AI summary, flashcards, quiz questions to localStorage / IndexedDB

- Offline indicator banner when no connection

- Syncs on reconnect

---

### 15. PROFILE PAGE

- Avatar (initials fallback)

- Blitz Level + XP bar

- Total stats: sessions, questions answered, time studied, best streak

- Subject history

- Friends list (add by username/email)

- Settings: dark/light mode toggle, notification preferences, account

---

### 16. TOOLS SECTION

Grid of tool cards (2 columns mobile, 3 columns desktop):

- AI Summary

- Flashcard Generator

- Cheatsheet

- Adaptive Quiz

- Audiobook / Podcast

- YouTube Suggestions

- Voice Assistant

- Collaborative Session

Each card: icon, name, short description, "Use" button

---

## GAMIFICATION SYSTEM

XP Rules:

- Complete flashcard: +5 XP

- Correct quiz answer: +10 XP

- Complete full session: +50 XP

- Daily streak maintained: +25 XP

- Perfect quiz score: +100 XP

Blitz Levels:

- 0–100 XP: Blitz Rookie

- 101–300 XP: Blitz Learner

- 301–600 XP: Blitz Scholar

- 601–1000 XP: Blitz Expert

- 1001–1500 XP: Blitz Master

- 1500+ XP: Blitz Legend

Streak System:

- Track daily login + study activity

- Display as large amber number on home

- Break streak → encouraging message, not punishment

---

## SUPABASE DATABASE SCHEMA

Tables:

- users (id, email, name, avatar_url, xp, level, streak, last_active, created_at)

- subjects (id, user_id, name, type, created_at)

- uploads (id, user_id, subject_id, file_url, file_name, file_type, created_at)

- sessions (id, user_id, subject_id, mode, score, xp_earned, duration, completed_at)

- flashcards (id, session_id, user_id, question, answer, status)

- quiz_questions (id, session_id, question, options, correct_answer, difficulty, user_answer, is_correct)

- friendships (id, user_id, friend_id, status, created_at)

- leaderboard_entries (id, user_id, week, xp, quiz_score, time_studied, rank)

- offline_cache (id, user_id, subject_id, summary, flashcards_json, quiz_json, cached_at)

---

## COMPONENT LIBRARY (BUILD THESE)

- BlitzButton (variants: primary, secondary, ghost, danger — all with Framer press animation)

- BlitzCard (hover lift on web, tap feedback on mobile)

- FlashCard (3D flip, front/back)

- XPBadge (level + XP bar)

- StreakWidget (number + flame, amber glow)

- ProgressRing (circular progress for session completion)

- ModeToggle (Fast/Deep sliding pill)

- AIDrawer (right panel web, bottom sheet mobile)

- AudioPlayer (custom styled, all controls)

- QuizOption (MCQ option with correct/wrong state animations)

- CheatsheetCard (styled output with download)

- LeaderboardRow (rank, avatar, name, score, animated)

- BlitzToast (XP notification, slides from bottom-right)

- SubjectCard (name, progress, last studied)

- UploadZone (drag-drop web, file picker mobile)

- SkeletonLoader (pulsing placeholder for AI loading states)

---

## COPY & TONE

- Confident, supportive, calm under pressure

- Never harsh, never judgmental

- Examples:

  - Wrong answer: "Not quite — here's the right one."

  - Session complete: "That's a Blitz."

  - Streak message: "You're on fire."

  - Encouragement: "Keep going.", "Almost there.", "You've got this."

  - Mode prompt: "How fast are we going today?"

---

## ACCESSIBILITY

- All interactive elements: minimum 44×44px touch targets

- Color contrast: 4.5:1 minimum for all text

- All icons have aria-labels

- Keyboard navigation fully supported (web)

- Focus rings visible (amber outline)

- Reduced motion: wrap all Framer Motion animations in useReducedMotion() hook

- Form fields have visible labels

- Error messages inline, never only at top of form

---

## IMPORTANT RULES

1. Dark mode is default. Light mode toggle available in Profile > Settings.

2. No purple anywhere in the UI.

3. No emoji used as structural icons — Lucide React only.

4. No bounce or elastic animations — fast, sharp, controlled motion only.

5. Never show harsh error states — always soft, encouraging feedback.

6. Apply Hick's Law: max 4 nav items, max 10 flashcards, max 4 quiz options.

7. Apply Jacob's Law: familiar nav patterns (bottom bar mobile, sidebar desktop).

8. Apply Proximity Law: group related features in cards, not scattered.

9. Apply Fitts's Law: primary CTAs always in thumb-reachable bottom zone on mobile.

10. Typography is the hero — let big numbers, bold text, and contrast do the heavy lifting.

11. Every screen must work perfectly on mobile (375px) and desktop (1440px).

12. Use Framer Motion AnimatePresence for all route transitions.

13. Supabase RLS policies must be set for all tables.

14. Use React Query (TanStack Query) for all data fetching and caching.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://prepblitz.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c1e34932-22ce-4676-86af-7f1ab15467b7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
