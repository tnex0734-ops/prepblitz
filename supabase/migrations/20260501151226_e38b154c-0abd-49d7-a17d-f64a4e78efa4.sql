
-- Subjects: extra fields for richer cards
ALTER TABLE public.subjects
  ADD COLUMN IF NOT EXISTS subject_type text,
  ADD COLUMN IF NOT EXISTS session_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_studied timestamptz;

-- Sessions: sharing
ALTER TABLE public.sessions
  ADD COLUMN IF NOT EXISTS share_token text UNIQUE,
  ADD COLUMN IF NOT EXISTS shared_with uuid[] NOT NULL DEFAULT '{}';

-- Replace sessions select policy with shared-aware version
DROP POLICY IF EXISTS "Users can view own sessions" ON public.sessions;
CREATE POLICY "View own or shared sessions"
ON public.sessions
FOR SELECT
USING (
  auth.uid() = user_id
  OR auth.uid() = ANY(shared_with)
  OR share_token IS NOT NULL
);

-- Replace uploads select policy with shared-aware version
DROP POLICY IF EXISTS "Users can view own uploads" ON public.uploads;
CREATE POLICY "View own or shared uploads"
ON public.uploads
FOR SELECT
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.sessions s
    WHERE s.id = uploads.session_id
      AND (s.user_id = auth.uid() OR auth.uid() = ANY(s.shared_with))
  )
);

-- Storage: allow authenticated reads on uploads bucket
DROP POLICY IF EXISTS "Authenticated can read uploads" ON storage.objects;
CREATE POLICY "Authenticated can read uploads"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'uploads');

DROP POLICY IF EXISTS "Owner can write uploads" ON storage.objects;
CREATE POLICY "Owner can write uploads"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'uploads'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Realtime publication for live UI updates
ALTER TABLE public.subjects REPLICA IDENTITY FULL;
ALTER TABLE public.uploads REPLICA IDENTITY FULL;
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.subjects;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.uploads;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
END $$;
