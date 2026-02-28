import { supabase } from "../utils/supabaseClient.js";

export const getPersonalizedFeed = async (userId) => {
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
    const scoredPosts = posts.map((post) => {
      let score = 0;

      // +3 if followed user
      if (followingIds.includes(post.user_id)) {
        score += 3;
      }

      // +2 if same department
      if (post.users?.department === currentUser.department) {
        score += 2;
      }

      // +2 if shared skills
      const currentSkills = currentUser.user_skills?.map((s) => s.skill_name) || [];
      const postUserSkills = post.users?.user_skills?.map((s) => s.skill_name) || [];
      const sharedSkills = currentSkills.filter((s) => postUserSkills.includes(s));
      if (sharedSkills.length > 0) {
        score += 2;
      }

      // +1 if same community (simplified - would need post-community relation)
      // For now, skip this

      // Recency boost
      const hoursSincePost = (Date.now() - new Date(post.created_at)) / (1000 * 60 * 60);
      const recencyBoost = Math.max(0, 1 / (hoursSincePost + 1));
      score += recencyBoost;

      return {
        ...post,
        feed_score: score,
      };
    });

    // Sort by score
    scoredPosts.sort((a, b) => b.feed_score - a.feed_score);

    return scoredPosts;
  } catch (error) {
    console.error("Personalized feed error:", error);
    throw error;
  }
};
