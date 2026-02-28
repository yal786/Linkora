-- ============================================
-- CHECK FEEDBACK TABLE STRUCTURE
-- Run this in Supabase SQL Editor to see current columns
-- ============================================

-- Check what columns exist in feedback table
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'feedback'
ORDER BY ordinal_position;

-- This will show you all columns in the feedback table
-- Compare with what's needed:
-- - id
-- - giver_id
-- - receiver_id
-- - rating
-- - comment
-- - contribution (NEW)
-- - skill_relevance (NEW)
-- - teamwork (NEW)
-- - reliability (NEW)
-- - leadership (NEW)
-- - role (NEW)
-- - remarks (NEW)
-- - weight (NEW)
-- - is_active (NEW)
-- - created_at
