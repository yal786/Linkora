-- ============================================
-- ADD IMAGE AND LINK FIELDS TO POSTS AND EVENTS
-- Add profile_image to users table
-- Run this in Supabase SQL Editor
-- ============================================

-- Add columns to posts table
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS link_url TEXT,
ADD COLUMN IF NOT EXISTS post_type TEXT DEFAULT 'normal',
ADD COLUMN IF NOT EXISTS visibility TEXT DEFAULT 'public';

-- Add columns to events table
ALTER TABLE public.events 
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS link_url TEXT;

-- Add profile_image column to users table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS profile_image TEXT;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Added image_url and link_url to posts table';
  RAISE NOTICE '✅ Added post_type and visibility to posts table';
  RAISE NOTICE '✅ Added image_url and link_url to events table';
  RAISE NOTICE '✅ Added profile_image to users table';
  RAISE NOTICE '';
  RAISE NOTICE '🎉 Database updated successfully!';
END $$;
