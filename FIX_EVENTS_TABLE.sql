-- ============================================
-- FIX EVENTS TABLE - ENSURE ALL COLUMNS EXIST
-- Run this in Supabase SQL Editor
-- ============================================

-- Add missing columns to events table if they don't exist
ALTER TABLE public.events 
ADD COLUMN IF NOT EXISTS max_participants INTEGER,
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS link_url TEXT;

-- Verify the table structure
DO $
DECLARE
  column_exists BOOLEAN;
BEGIN
  -- Check max_participants
  SELECT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'events' 
    AND column_name = 'max_participants'
  ) INTO column_exists;
  
  IF column_exists THEN
    RAISE NOTICE '✅ max_participants column exists';
  ELSE
    RAISE NOTICE '❌ max_participants column missing';
  END IF;

  -- Check image_url
  SELECT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'events' 
    AND column_name = 'image_url'
  ) INTO column_exists;
  
  IF column_exists THEN
    RAISE NOTICE '✅ image_url column exists';
  ELSE
    RAISE NOTICE '❌ image_url column missing';
  END IF;

  -- Check link_url
  SELECT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'events' 
    AND column_name = 'link_url'
  ) INTO column_exists;
  
  IF column_exists THEN
    RAISE NOTICE '✅ link_url column exists';
  ELSE
    RAISE NOTICE '❌ link_url column missing';
  END IF;

  RAISE NOTICE '';
  RAISE NOTICE '🎉 Events table structure verified!';
END $;
