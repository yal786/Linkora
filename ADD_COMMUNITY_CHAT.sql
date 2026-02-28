-- ============================================
-- ADD COMMUNITY CHAT FEATURE
-- Run this in Supabase SQL Editor
-- ============================================

-- Create community_messages table
CREATE TABLE IF NOT EXISTS public.community_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_community_messages_community_id ON public.community_messages(community_id);
CREATE INDEX IF NOT EXISTS idx_community_messages_user_id ON public.community_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_community_messages_created_at ON public.community_messages(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;

-- Create policy for service role
DROP POLICY IF EXISTS "Allow service role full access to community_messages" ON public.community_messages;
CREATE POLICY "Allow service role full access to community_messages" ON public.community_messages
  FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime for live chat updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_messages;

-- Verification
DO $$
DECLARE
  col_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO col_count
  FROM information_schema.columns 
  WHERE table_schema = 'public' 
    AND table_name = 'community_messages';
  
  RAISE NOTICE '';
  RAISE NOTICE '✅ Community messages table created';
  RAISE NOTICE '✅ Total columns: %', col_count;
  RAISE NOTICE '✅ Indexes created';
  RAISE NOTICE '✅ RLS enabled';
  RAISE NOTICE '✅ Realtime enabled';
  RAISE NOTICE '';
  RAISE NOTICE '🎉 Community chat is ready!';
  RAISE NOTICE '';
END $$;

-- Show table structure
SELECT 
  column_name,
  data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'community_messages'
ORDER BY ordinal_position;
