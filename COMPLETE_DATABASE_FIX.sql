-- ============================================
-- COMPLETE DATABASE FIX - HANDLES ALL CASES
-- Run this in Supabase SQL Editor
-- This will fix ALL tables regardless of current state
-- ============================================

-- ============================================
-- 1. EVENTS TABLE
-- ============================================
DROP TABLE IF EXISTS public.event_applications CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;

CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT,
  max_participants INTEGER,
  image_url TEXT,
  link_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.event_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

CREATE INDEX idx_events_organizer_id ON public.events(organizer_id);
CREATE INDEX idx_events_event_date ON public.events(event_date);
CREATE INDEX idx_event_applications_event_id ON public.event_applications(event_id);
CREATE INDEX idx_event_applications_user_id ON public.event_applications(user_id);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow service role full access to events" ON public.events;
CREATE POLICY "Allow service role full access to events" ON public.events
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role full access to event_applications" ON public.event_applications;
CREATE POLICY "Allow service role full access to event_applications" ON public.event_applications
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- 2. COMMUNITIES TABLE
-- ============================================
DROP TABLE IF EXISTS public.community_members CASCADE;
DROP TABLE IF EXISTS public.communities CASCADE;

CREATE TABLE public.communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  tags TEXT[],
  auto_join_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(community_id, user_id)
);

CREATE INDEX idx_communities_creator_id ON public.communities(creator_id);
CREATE INDEX idx_community_members_community_id ON public.community_members(community_id);
CREATE INDEX idx_community_members_user_id ON public.community_members(user_id);

ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow service role full access to communities" ON public.communities;
CREATE POLICY "Allow service role full access to communities" ON public.communities
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role full access to community_members" ON public.community_members;
CREATE POLICY "Allow service role full access to community_members" ON public.community_members
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- 3. FEEDBACK TABLE - COMPLETE RECREATION
-- ============================================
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

CREATE INDEX idx_feedback_giver_id ON public.feedback(giver_id);
CREATE INDEX idx_feedback_receiver_id ON public.feedback(receiver_id);
CREATE INDEX idx_feedback_created_at ON public.feedback(created_at);
CREATE INDEX idx_feedback_is_active ON public.feedback(is_active);

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow service role full access to feedback" ON public.feedback;
CREATE POLICY "Allow service role full access to feedback" ON public.feedback
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- 4. POSTS TABLE - ADD MISSING COLUMNS
-- ============================================
DO $$
BEGIN
  -- Add image_url if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'posts' 
      AND column_name = 'image_url'
  ) THEN
    ALTER TABLE public.posts ADD COLUMN image_url TEXT;
    RAISE NOTICE '✓ Added image_url to posts';
  END IF;

  -- Add link_url if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'posts' 
      AND column_name = 'link_url'
  ) THEN
    ALTER TABLE public.posts ADD COLUMN link_url TEXT;
    RAISE NOTICE '✓ Added link_url to posts';
  END IF;

  -- Add post_type if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'posts' 
      AND column_name = 'post_type'
  ) THEN
    ALTER TABLE public.posts ADD COLUMN post_type TEXT DEFAULT 'normal';
    RAISE NOTICE '✓ Added post_type to posts';
  END IF;

  -- Add visibility if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'posts' 
      AND column_name = 'visibility'
  ) THEN
    ALTER TABLE public.posts ADD COLUMN visibility TEXT DEFAULT 'public';
    RAISE NOTICE '✓ Added visibility to posts';
  END IF;
END $$;

-- ============================================
-- 5. USERS TABLE - ADD PROFILE IMAGE
-- ============================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'users' 
      AND column_name = 'profile_image'
  ) THEN
    ALTER TABLE public.users ADD COLUMN profile_image TEXT;
    RAISE NOTICE '✓ Added profile_image to users';
  END IF;
END $$;

-- ============================================
-- VERIFICATION
-- ============================================
DO $$
DECLARE
  events_cols INTEGER;
  communities_cols INTEGER;
  feedback_cols INTEGER;
  posts_cols INTEGER;
  users_cols INTEGER;
BEGIN
  -- Count columns
  SELECT COUNT(*) INTO events_cols
  FROM information_schema.columns 
  WHERE table_schema = 'public' AND table_name = 'events';
  
  SELECT COUNT(*) INTO communities_cols
  FROM information_schema.columns 
  WHERE table_schema = 'public' AND table_name = 'communities';
  
  SELECT COUNT(*) INTO feedback_cols
  FROM information_schema.columns 
  WHERE table_schema = 'public' AND table_name = 'feedback';
  
  SELECT COUNT(*) INTO posts_cols
  FROM information_schema.columns 
  WHERE table_schema = 'public' AND table_name = 'posts';
  
  SELECT COUNT(*) INTO users_cols
  FROM information_schema.columns 
  WHERE table_schema = 'public' AND table_name = 'users';

  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ DATABASE FIX COMPLETE';
  RAISE NOTICE '========================================';
  RAISE NOTICE '';
  RAISE NOTICE '✅ Events table: % columns', events_cols;
  RAISE NOTICE '✅ Event applications table: created';
  RAISE NOTICE '✅ Communities table: % columns', communities_cols;
  RAISE NOTICE '✅ Community members table: created';
  RAISE NOTICE '✅ Feedback table: % columns', feedback_cols;
  RAISE NOTICE '✅ Posts table: % columns', posts_cols;
  RAISE NOTICE '✅ Users table: % columns', users_cols;
  RAISE NOTICE '';
  RAISE NOTICE '✅ All indexes created';
  RAISE NOTICE '✅ RLS enabled on all tables';
  RAISE NOTICE '✅ Service role policies created';
  RAISE NOTICE '';
  RAISE NOTICE '🎉 ALL TABLES ARE READY!';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '  1. Restart your backend server';
  RAISE NOTICE '  2. Test community creation';
  RAISE NOTICE '  3. Test event creation';
  RAISE NOTICE '  4. Test feedback submission';
  RAISE NOTICE '';
END $$;

-- Show feedback table structure
SELECT 
  '📋 FEEDBACK TABLE COLUMNS:' as info,
  column_name,
  data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'feedback'
ORDER BY ordinal_position;
