-- ============================================
-- ADD IMAGE AND LINK COLUMNS TO POSTS TABLE
-- Run this in Supabase SQL Editor
-- ============================================

-- Add image_url column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'posts' 
      AND column_name = 'image_url'
  ) THEN
    ALTER TABLE public.posts ADD COLUMN image_url TEXT;
    RAISE NOTICE '✓ Added image_url column to posts table';
  ELSE
    RAISE NOTICE '✓ image_url column already exists';
  END IF;
END $$;

-- Add link_url column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'posts' 
      AND column_name = 'link_url'
  ) THEN
    ALTER TABLE public.posts ADD COLUMN link_url TEXT;
    RAISE NOTICE '✓ Added link_url column to posts table';
  ELSE
    RAISE NOTICE '✓ link_url column already exists';
  END IF;
END $$;

-- Add post_type column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'posts' 
      AND column_name = 'post_type'
  ) THEN
    ALTER TABLE public.posts ADD COLUMN post_type TEXT DEFAULT 'normal';
    RAISE NOTICE '✓ Added post_type column to posts table';
  ELSE
    RAISE NOTICE '✓ post_type column already exists';
  END IF;
END $$;

-- Add visibility column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'posts' 
      AND column_name = 'visibility'
  ) THEN
    ALTER TABLE public.posts ADD COLUMN visibility TEXT DEFAULT 'public';
    RAISE NOTICE '✓ Added visibility column to posts table';
  ELSE
    RAISE NOTICE '✓ visibility column already exists';
  END IF;
END $$;

-- Verification
DO $$
DECLARE
  col_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO col_count
  FROM information_schema.columns 
  WHERE table_schema = 'public' 
    AND table_name = 'posts'
    AND column_name IN ('image_url', 'link_url', 'post_type', 'visibility');
  
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ POSTS TABLE UPDATE COMPLETE';
  RAISE NOTICE '========================================';
  RAISE NOTICE '';
  RAISE NOTICE '✅ Columns added/verified: %', col_count;
  RAISE NOTICE '';
  RAISE NOTICE '🎉 You can now post images and links!';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '  1. Restart your backend server';
  RAISE NOTICE '  2. Try posting an image';
  RAISE NOTICE '  3. It should work now!';
  RAISE NOTICE '';
END $$;

-- Show posts table structure
SELECT 
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'posts'
ORDER BY ordinal_position;
