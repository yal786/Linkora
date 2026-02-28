import { supabase } from "../utils/supabaseClient.js";
import { calculateGraphScore } from "./graphRankingService.js";

/**
 * Intelligent Feed Ranking Service
 * Enhanced "For You" feed with multiple ranking factors
 */

export const getIntelligentFeed = async (userId) => {
  try {
    // Get current user with skills
    const { data: currentUser, error: userError } = await supabase
      .from("users")
      .select("*, user_skills(*)")
      .eq("id", userId)
      .single();

    if (userError) throw userError;

    // Get following list
    const { data: following } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", userId);

    const followingIds = following?.map((f) => f.following_id) || [];

    // Get user's communities
    const { data: userCommunities } = await supabase
      .from("community_members")
      .select("community_id")
      .eq("user_id", userId);

    const communityIds = userCommunities?.map((c) => c.community_id) || [];

    // Get posts with user info
    const { data: posts, error: postsError } = await supabase
      .from("posts")
      .select(`
        *,
        users (
          id,
          name,
          department,
          reputation_score,
          designation,
          user_skills (skill_name)
        )
      `)
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(100);

    if (postsError) throw postsError;

    // Score each post
    const scoredPosts = await Promise.all(
      posts.map(async (post) => {
        let score = 0;

        // Follow weight: +3 if followed user
        if (followingIds.includes(post.user_id)) {
          score += 3;
        }

        // Graph proximity: Use cached or calculate
        const graphScore = await calculateGraphScore(userId, post.user_id);
        score += graphScore * 0.5;

        // Same department: +2
        if (post.users?.department === currentUser.department) {
          score += 2;
        }

        // Same community: +2 (would need post-community relation)
        // Placeholder for now

        // Shared skills: +2
        const currentSkills = currentUser.user_skills?.map((s) => s.skill_name) || [];
        const postUserSkills = post.users?.user_skills?.map((s) => s.skill_name) || [];
        const sharedSkills = currentSkills.filter((s) => postUserSkills.includes(s));
        if (sharedSkills.length > 0) {
          score += 2;
        }

        // Reputation boost: Higher reputation = higher score
        const reputationBoost = (post.users?.reputation_score || 0) * 0.3;
        score += reputationBoost;

        // Recency boost: Newer posts get higher score
        const hoursSincePost =
          (Date.now() - new Date(post.created_at)) / (1000 * 60 * 60);
        const recencyBoost = Math.max(0, 3 / (hoursSincePost + 1));
        score += recencyBoost;

        // Content type boost
        if (post.post_type === "collaboration") {
          score += 1; // Prioritize collaboration posts
        } else if (post.post_type === "event") {
          score += 0.5;
        }

        // Engagement boost (if we had likes/comments count)
        // Placeholder for future

        return {
          ...post,
          feed_score: score,
          score_breakdown: {
            follow: followingIds.includes(post.user_id) ? 3 : 0,
            graph: graphScore * 0.5,
            department: post.users?.department === currentUser.department ? 2 : 0,
            skills: sharedSkills.length > 0 ? 2 : 0,
            reputation: reputationBoost,
            recency: recencyBoost,
          },
        };
      })
    );

    // Sort by score
    scoredPosts.sort((a, b) => b.feed_score - a.feed_score);

    return scoredPosts;
  } catch (error) {
    console.error("Intelligent feed error:", error);
    throw error;
  }
};
