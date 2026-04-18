-- Extend uploads with extracted_text and session_id
ALTER TABLE public.uploads
  ADD COLUMN IF NOT EXISTS extracted_text TEXT,
  ADD COLUMN IF NOT EXISTS session_id UUID;

CREATE INDEX IF NOT EXISTS idx_uploads_session_id ON public.uploads(session_id);
CREATE INDEX IF NOT EXISTS idx_uploads_user_id ON public.uploads(user_id);

-- Allow updating uploads (needed to backfill extracted_text)
DROP POLICY IF EXISTS "Users can update own uploads" ON public.uploads;
CREATE POLICY "Users can update own uploads"
  ON public.uploads
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Previous chats table
CREATE TABLE IF NOT EXISTS public.previous_chats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID,
  subject_id UUID,
  title TEXT NOT NULL DEFAULT 'New chat',
  preview TEXT,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_previous_chats_user_id ON public.previous_chats(user_id);
CREATE INDEX IF NOT EXISTS idx_previous_chats_updated_at ON public.previous_chats(updated_at DESC);

ALTER TABLE public.previous_chats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own previous chats"
  ON public.previous_chats FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own previous chats"
  ON public.previous_chats FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own previous chats"
  ON public.previous_chats FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own previous chats"
  ON public.previous_chats FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_previous_chats_updated_at
  BEFORE UPDATE ON public.previous_chats
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();