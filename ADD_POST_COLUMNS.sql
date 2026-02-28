-- Add missing columns to posts table

ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS post_type TEXT DEFAULT 'normal',
ADD COLUMN IF NOT EXISTS visibility TEXT DEFAULT 'public';

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_posts_post_type ON public.posts(post_type);
CREATE INDEX IF NOT EXISTS idx_posts_visibility ON public.posts(visibility);

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Post columns added successfully!';
  RAISE NOTICE 'Columns: post_type, visibility';
END $$;
