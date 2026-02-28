-- ============================================
-- FIX FEEDBACK TABLE ONLY
-- Run this if feedback submission still fails
-- ============================================

-- First, check if feedback table exists
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables 
             WHERE table_schema = 'public' 
             AND table_name = 'feedback') THEN
    RAISE NOTICE '✓ Feedback table exists';
  ELSE
    RAISE NOTICE '✗ Feedback table does NOT exist - will create it';
  END IF;
END $$;

-- Drop and recreate feedback table with ALL columns
DROP TABLE IF EXISTS public.feedback CASCADE;

CREATE TABLE public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  giver_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  rating FLOAT NOT NULL,
  comment TEXT,
  contribution INTEGER CHECK (contribution >= 1 AND contribution <= 5),
  skill_relevance INTEGER CHECK (skill_relevance >= 1 AND skill_relevance <= 5),
  teamwork INTEGER CHECK (teamwork >= 1 AND teamwork <= 5),
  reliability INTEGER CHECK (reliability >= 1 AND reliability <= 5),
  leadership INTEGER CHECK (leadership >= 1 AND leadership <= 5),
  role TEXT,
  remarks TEXT,
  weight FLOAT DEFAULT 1.0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_feedback_giver_id ON public.feedback(giver_id);
CREATE INDEX idx_feedback_receiver_id ON public.feedback(receiver_id);
CREATE INDEX idx_feedback_created_at ON public.feedback(created_at);

-- Enable RLS
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Create policy for service role
CREATE POLICY "Allow service role full access to feedback" ON public.feedback
  FOR ALL USING (true) WITH CHECK (true);

-- Verify columns
DO $$
DECLARE
  col_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO col_count
  FROM information_schema.columns 
  WHERE table_schema = 'public' 
    AND table_name = 'feedback';
  
  RAISE NOTICE '';
  RAISE NOTICE '✅ Feedback table recreated';
  RAISE NOTICE '✅ Total columns: %', col_count;
  RAISE NOTICE '✅ Indexes created';
  RAISE NOTICE '✅ RLS enabled';
  RAISE NOTICE '✅ Policies created';
  RAISE NOTICE '';
  RAISE NOTICE '🎉 Feedback table is ready!';
  RAISE NOTICE '';
  RAISE NOTICE 'Columns in feedback table:';
END $$;

-- Show all columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'feedback'
ORDER BY ordinal_position;
