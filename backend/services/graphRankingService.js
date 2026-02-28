import { supabase } from "../utils/supabaseClient.js";

/**
 * Graph-Based Ranking Service
 * Treats users as nodes with weighted edges based on relationships
 */

export const calculateGraphScore = async (userId, targetUserId) => {
  let score = 0;

  try {
    // +3 if direct follow
    const { data: directFollow } = await supabase
      .from("follows")
      .select("id")
      .eq("follower_id", userId)
      .eq("following_id", targetUserId)
      .single();

    if (directFollow) {
      score += 3;
    }

    // +2 if mutual follow
    const { data: mutualFollow } = await supabase
      .from("follows")
      .select("id")
      .eq("follower_id", targetUserId)
      .eq("following_id", userId)
      .single();

    if (mutualFollow) {
      score += 2;
    }

    // +2 if same community
    const { data: userCommunities } = await supabase
      .from("community_members")
      .select("community_id")
      .eq("user_id", userId);

    const { data: targetCommunities } = await supabase
      .from("community_members")
      .select("community_id")
      .eq("user_id", targetUserId);

    const userCommunityIds = userCommunities?.map((c) => c.community_id) || [];
    const targetCommunityIds = targetCommunities?.map((c) => c.community_id) || [];
    const sharedCommunities = userCommunityIds.filter((id) =>
      targetCommunityIds.includes(id)
    );

    if (sharedCommunities.length > 0) {
      score += 2;
    }

    // +2 if collaborated in same event
    const { data: userEvents } = await supabase
      .from("event_applications")
      .select("event_id")
      .eq("user_id", userId)
      .eq("status", "approved");

    const { data: targetEvents } = await supabase
      .from("event_applications")
      .select("event_id")
      .eq("user_id", targetUserId)
      .eq("status", "approved");

    const userEventIds = userEvents?.map((e) => e.event_id) || [];
    const targetEventIds = targetEvents?.map((e) => e.event_id) || [];
    const sharedEvents = userEventIds.filter((id) => targetEventIds.includes(id));

    if (sharedEvents.length > 0) {
      score += 2;
    }

    // +1 if shared skills > 2
    const { data: userSkills } = await supabase
      .from("user_skills")
      .select("skill_name")
      .eq("user_id", userId);

    const { data: targetSkills } = await supabase
      .from("user_skills")
      .select("skill_name")
      .eq("user_id", targetUserId);

    const userSkillNames = userSkills?.map((s) => s.skill_name) || [];
    const targetSkillNames = targetSkills?.map((s) => s.skill_name) || [];
    const sharedSkills = userSkillNames.filter((skill) =>
      targetSkillNames.includes(skill)
    );

    if (sharedSkills.length > 2) {
      score += 1;
    }

    return score;
  } catch (error) {
    console.error("Error calculating graph score:", error);
    return 0;
  }
};

export const getRankedUsers = async (userId, limit = 10) => {
  try {
    // Get all users except current user
    const { data: allUsers, error } = await supabase
      .from("users")
      .select("*")
      .neq("id", userId);

    if (error) throw error;

    // Calculate graph score for each user
    const scoredUsers = await Promise.all(
      allUsers.map(async (user) => {
        const graphScore = await calculateGraphScore(userId, user.id);
        return {
          ...user,
          graph_score: graphScore,
        };
      })
    );

    // Sort by graph score
    scoredUsers.sort((a, b) => b.graph_score - a.graph_score);

    return scoredUsers.slice(0, limit);
  } catch (error) {
    console.error("Error getting ranked users:", error);
    throw error;
  }
};

export const cacheGraphScore = async (userId, targetUserId, score) => {
  try {
    await supabase.from("user_graph_scores").upsert(
      {
        user_id: userId,
        target_user_id: targetUserId,
        graph_score: score,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,target_user_id",
      }
    );
  } catch (error) {
    console.error("Error caching graph score:", error);
  }
};

export const getCachedGraphScore = async (userId, targetUserId) => {
  try {
    const { data, error } = await supabase
      .from("user_graph_scores")
      .select("graph_score, updated_at")
      .eq("user_id", userId)
      .eq("target_user_id", targetUserId)
      .single();

    if (error || !data) return null;

    // Check if cache is fresh (less than 1 hour old)
    const cacheAge = Date.now() - new Date(data.updated_at).getTime();
    const oneHour = 60 * 60 * 1000;

    if (cacheAge < oneHour) {
      return data.graph_score;
    }

    return null;
  } catch (error) {
    return null;
  }
};
