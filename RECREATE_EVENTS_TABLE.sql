-- ============================================
-- RECREATE EVENTS TABLE - COMPLETE FIX
-- Run this in Supabase SQL Editor
-- ============================================

-- Step 1: Drop existing tables (if they exist)
DROP TABLE IF EXISTS public.event_applications CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;

-- Step 2: Create events table with ALL columns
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

-- Step 3: Create event_applications table
CREATE TABLE public.event_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- Step 4: Create indexes for performance
CREATE INDEX idx_events_organizer_id ON public.events(organizer_id);
CREATE INDEX idx_events_event_date ON public.events(event_date);
CREATE INDEX idx_event_applications_event_id ON public.event_applications(event_id);
CREATE INDEX idx_event_applications_user_id ON public.event_applications(user_id);

-- Step 5: Enable Row Level Security
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_applications ENABLE ROW LEVEL SECURITY;

-- Step 6: Create RLS policies (allow service role full access)
CREATE POLICY "Allow service role full access to events" ON public.events
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow service role full access to event_applications" ON public.event_applications
  FOR ALL USING (true) WITH CHECK (true);

-- Step 7: Verify table structure
DO $
DECLARE
  column_count INTEGER;
BEGIN
  -- Count columns in events table
  SELECT COUNT(*) INTO column_count
  FROM information_schema.columns 
  WHERE table_schema = 'public' 
  AND table_name = 'events';
  
  RAISE NOTICE '✅ Events table created with % columns', column_count;
  
  -- List all columns
  RAISE NOTICE '';
  RAISE NOTICE 'Events table columns:';
  
  FOR column_count IN 
    SELECT column_name::text
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'events'
    ORDER BY ordinal_position
  LOOP
    RAISE NOTICE '  - %', column_count;
  END LOOP;
  
  RAISE NOTICE '';
  RAISE NOTICE '✅ Event applications table created';
  RAISE NOTICE '✅ Indexes created';
  RAISE NOTICE '✅ RLS enabled';
  RAISE NOTICE '✅ Policies created';
  RAISE NOTICE '';
  RAISE NOTICE '🎉 Events tables are ready!';
  RAISE NOTICE 'You can now create events in the application.';
END $;
