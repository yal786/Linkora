import { supabase } from "../utils/supabaseClient.js";

/**
 * Community Auto-Join Service
 * Intelligent automation for community membership
 */

export const checkAutoJoinEligibility = async (userId, communityId) => {
  try {
    // Get user data
    const { data: user } = await supabase
      .from("users")
      .select("*, user_skills(*)")
      .eq("id", userId)
      .single();

    // Get community data
    const { data: community } = await supabase
      .from("communities")
      .select("*")
      .eq("id", communityId)
      .single();

    if (!user || !community) {
      return { eligible: false, reason: "User or community not found" };
    }

    // Check if auto-join is enabled for this community
    if (community.auto_join_enabled === false) {
      return { eligible: false, reason: "Auto-join disabled for this community" };
    }

    let eligible = false;
    let reason = "";
    let score = 0;

    // Get user skills
    const userSkills = user.user_skills?.map((s) => s.skill_name.toLowerCase()) || [];

    // Check 1: Matching skills
    if (community.category) {
      const categoryLower = community.category.toLowerCase();
      const hasMatchingSkill = userSkills.some((skill) =>
        categoryLower.includes(skill) || skill.includes(categoryLower)
      );

      if (hasMatchingSkill) {
        eligible = true;
        reason = "Matching skills with community category";
        score += 3;
      }
    }

    // Check 2: Same department
    if (community.description && user.department) {
      const descriptionLower = community.description.toLowerCase();
      const departmentLower = user.department.toLowerCase();

      if (descriptionLower.includes(departmentLower)) {
        eligible = true;
        reason = reason || "Same department as community focus";
        score += 2;
      }
    }

    // Check 3: Keyword matching in bio and community description
    if (user.bio && community.description) {
      const userWords = user.bio.toLowerCase().split(" ");
      const communityWords = community.description.toLowerCase().split(" ");
      const commonWords = userWords.filter(
        (word) => word.length > 4 && communityWords.includes(word)
      );

      if (commonWords.length >= 3) {
        eligible = true;
        reason = reason || "High similarity in interests";
        score += 2;
      }
    }

    // Check 4: Community tags matching user skills
    if (community.tags && community.tags.length > 0) {
      const matchingTags = community.tags.filter((tag) =>
        userSkills.some((skill) => skill.includes(tag.toLowerCase()))
      );

      if (matchingTags.length > 0) {
        eligible = true;
        reason = reason || "Matching community tags";
        score += matchingTags.length;
      }
    }

    return {
      eligible,
      reason: eligible ? reason : "No matching criteria found",
      score,
      auto_approved: eligible,
    };
  } catch (error) {
    console.error("Error checking auto-join eligibility:", error);
    return { eligible: false, reason: "Error checking eligibility" };
  }
};

export const autoJoinCommunity = async (userId, communityId) => {
  try {
    // Check eligibility
    const eligibility = await checkAutoJoinEligibility(userId, communityId);

    if (!eligibility.eligible) {
      return {
        success: false,
        message: eligibility.reason,
        auto_approved: false,
      };
    }

    // Add user to community
    const { data, error } = await supabase
      .from("community_members")
      .insert({
        community_id: communityId,
        user_id: userId,
        joined_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      // Check if already a member
      if (error.code === "23505") {
        return {
          success: false,
          message: "Already a member of this community",
          auto_approved: false,
        };
      }
      throw error;
    }

    return {
      success: true,
      message: "Successfully joined community",
      auto_approved: true,
      data,
    };
  } catch (error) {
    console.error("Error auto-joining community:", error);
    return {
      success: false,
      message: "Failed to join community",
      auto_approved: false,
    };
  }
};

export const suggestCommunitiesForUser = async (userId) => {
  try {
    // Get user data
    const { data: user } = await supabase
      .from("users")
      .select("*, user_skills(*)")
      .eq("id", userId)
      .single();

    // Get all communities user is not a member of
    const { data: userCommunities } = await supabase
      .from("community_members")
      .select("community_id")
      .eq("user_id", userId);

    const joinedCommunityIds = userCommunities?.map((c) => c.community_id) || [];

    // Get all communities
    const { data: allCommunities } = await supabase
      .from("communities")
      .select("*")
      .eq("auto_join_enabled", true);

    if (!allCommunities) return [];

    // Filter out joined communities
    const availableCommunities = allCommunities.filter(
      (c) => !joinedCommunityIds.includes(c.id)
    );

    // Score each community
    const scoredCommunities = await Promise.all(
      availableCommunities.map(async (community) => {
        const eligibility = await checkAutoJoinEligibility(userId, community.id);
        return {
          ...community,
          eligibility_score: eligibility.score,
          eligible: eligibility.eligible,
          reason: eligibility.reason,
        };
      })
    );

    // Sort by eligibility score
    scoredCommunities.sort((a, b) => b.eligibility_score - a.eligibility_score);

    // Return top 5 suggestions
    return scoredCommunities.slice(0, 5);
  } catch (error) {
    console.error("Error suggesting communities:", error);
    return [];
  }
};
