
## Quick answer: **No API keys needed right now.**

Here's the breakdown for the remaining phases:

### What's already covered (no key needed)
- **Gemini models** (cheatsheet generation, OCR fallback, chat) → free via `LOVABLE_API_KEY` already configured in your edge functions
- **GPT-5** (Deep mode chat) → free via `LOVABLE_API_KEY`
- **All Supabase backend** (auth, storage, RLS, pgvector RAG) → already wired up
- **Session sharing, friends, leaderboard, previous chats, heatmap data** → pure Supabase, no external keys

### What WOULD need a key (only if you confirm)
- **Hugging Face GOT-OCR 2.0** → requires `HUGGINGFACE_API_KEY` (paid Inference Endpoint, model not on free tier reliably)
  - **My recommendation: skip it.** Your existing Gemini Vision in `ingest/index.ts` already handles PDFs, images, and handwritten notes well — and it's free via Lovable AI. Adding GOT-OCR adds cost + a fragile dependency for marginal gain.

### So when do I ask for a key?
Only if you **insist** on GOT-OCR after Phase B. I'll prompt you with `add_secret` at that exact moment — not before.

### Ready to proceed with Phase B
**Phase B: Session page 3-panel restructure** (Sections 8 + 14):
- Left panel: collapsible "Previous Chats" list (real-time from new `previous_chats` table)
- Center panel: Chrome-tab Document Viewer (PDF via react-pdf, DOCX via mammoth, images, text)
- Right panel: refined chat with distinct AI bubble styling, auto-shown Detail/Simplify buttons, table rendering for comparisons
- Bottom bar: Fast/Deep toggle moved here from header
- Sidebar swap: standard sidebar on home → previous-chats panel on session, with Framer Motion transition
- DB additions: `previous_chats` table + extend `uploads` with `extracted_text` column
- Keep Gemini Vision for OCR (free, already working)

Shall I start Phase B?
