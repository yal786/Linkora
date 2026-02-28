-- ============================================
-- LINKORA INTELLIGENCE UPGRADE - DATABASE ENHANCEMENTS
-- Run this in Supabase SQL Editor
-- ============================================

-- Add embedding columns (optional - for future AI features)
-- Note: Requires pgvector extension
-- ALTER TABLE public.users ADD COLUMN IF NOT EXISTS embedding vector(1536);
-- ALTER TABLE public.communities ADD COLUMN IF NOT EXISTS embedding vector(1536);
-- ALTER TABLE public.events ADD COLUMN IF NOT EXISTS embedding vector(1536);

-- Add category tags for communities
ALTER TABLE public.communities 
ADD COLUMN IF NOT EXISTS tags TEXT[],
ADD COLUMN IF NOT EXISTS auto_join_enabled BOOLEAN DEFAULT true;

-- Add collaboration tracking
CREATE TABLE IF NOT EXISTS public.collaborations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- Add indexes for graph queries
CREATE INDEX IF NOT EXISTS idx_collaborations_user_id ON public.collaborations(user_id);
CREATE INDEX IF NOT EXISTS idx_collaborations_event_id ON public.collaborations(event_id);

-- Add leadership field to feedback
ALTER TABLE public.feedback 
ADD COLUMN IF NOT EXISTS leadership INTEGER CHECK (leadership >= 1 AND leadership <= 5);

-- Add feedback weights and decay
ALTER TABLE public.feedback 
ADD COLUMN IF NOT EXISTS weight FLOAT DEFAULT 1.0,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Add graph score cache (for performance)
CREATE TABLE IF NOT EXISTS public.user_graph_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  target_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  graph_score FLOAT DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, target_user_id)
);

CREATE INDEX IF NOT EXISTS idx_user_graph_scores_user_id ON public.user_graph_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_user_graph_scores_target_user_id ON public.user_graph_scores(target_user_id);

-- Add event recommendations cache
CREATE TABLE IF NOT EXISTS public.event_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  score FLOAT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, event_id)
);

CREATE INDEX IF NOT EXISTS idx_event_recommendations_user_id ON public.event_recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_event_recommendations_score ON public.event_recommendations(score DESC);

-- Enable RLS for new tables
ALTER TABLE public.collaborations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_graph_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow service role full access to collaborations" ON public.collaborations
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow service role full access to user_graph_scores" ON public.user_graph_scores
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow service role full access to event_recommendations" ON public.event_recommendations
  FOR ALL USING (true) WITH CHECK (true);

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Intelligence upgrade tables created!';
  RAISE NOTICE '✅ Collaboration tracking enabled!';
  RAISE NOTICE '✅ Graph score caching ready!';
  RAISE NOTICE '✅ Event recommendations ready!';
  RAISE NOTICE '';
  RAISE NOTICE '🎉 Linkora Intelligence Upgrade Complete!';
END $$;
