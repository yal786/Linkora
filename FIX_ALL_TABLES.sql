-- ============================================
-- FIX ALL TABLES - COMPLETE DATABASE SETUP
-- Run this in Supabase SQL Editor
-- This will ensure all tables have the correct structure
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

CREATE POLICY "Allow service role full access to events" ON public.events
  FOR ALL USING (true) WITH CHECK (true);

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

CREATE POLICY "Allow service role full access to communities" ON public.communities
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow service role full access to community_members" ON public.community_members
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- 3. ENSURE POSTS TABLE HAS ALL COLUMNS
-- ============================================
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS link_url TEXT,
ADD COLUMN IF NOT EXISTS post_type TEXT DEFAULT 'normal',
ADD COLUMN IF NOT EXISTS visibility TEXT DEFAULT 'public';

-- ============================================
-- 4. ENSURE USERS TABLE HAS PROFILE IMAGE
-- ============================================
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS profile_image TEXT;

-- ============================================
-- 5. ENSURE FEEDBACK TABLE HAS ALL COLUMNS
-- ============================================
ALTER TABLE public.feedback 
ADD COLUMN IF NOT EXISTS contribution INTEGER CHECK (contribution >= 1 AND contribution <= 5),
ADD COLUMN IF NOT EXISTS skill_relevance INTEGER CHECK (skill_relevance >= 1 AND skill_relevance <= 5),
ADD COLUMN IF NOT EXISTS teamwork INTEGER CHECK (teamwork >= 1 AND teamwork <= 5),
ADD COLUMN IF NOT EXISTS reliability INTEGER CHECK (reliability >= 1 AND reliability <= 5),
ADD COLUMN IF NOT EXISTS leadership INTEGER CHECK (leadership >= 1 AND leadership <= 5),
ADD COLUMN IF NOT EXISTS role TEXT,
ADD COLUMN IF NOT EXISTS remarks TEXT,
ADD COLUMN IF NOT EXISTS weight FLOAT DEFAULT 1.0,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- ============================================
-- VERIFICATION
-- ============================================
DO $
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '✅ Events table recreated';
  RAISE NOTICE '✅ Event applications table recreated';
  RAISE NOTICE '✅ Communities table recreated';
  RAISE NOTICE '✅ Community members table recreated';
  RAISE NOTICE '✅ Posts table updated';
  RAISE NOTICE '✅ Users table updated';
  RAISE NOTICE '✅ Feedback table updated';
  RAISE NOTICE '✅ All indexes created';
  RAISE NOTICE '✅ RLS enabled';
  RAISE NOTICE '✅ Policies created';
  RAISE NOTICE '';
  RAISE NOTICE '🎉 All tables are ready!';
  RAISE NOTICE '';
  RAISE NOTICE 'You can now:';
  RAISE NOTICE '  - Create events';
  RAISE NOTICE '  - Create communities';
  RAISE NOTICE '  - Create posts';
  RAISE NOTICE '  - Give feedback';
  RAISE NOTICE '';
END $;
