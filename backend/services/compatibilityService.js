import { supabase } from "../utils/supabaseClient.js";
import { calculateGraphScore } from "./graphRankingService.js";

/**
 * Enhanced Compatibility Service
 * Dynamic scoring with multiple factors
 */

export const calculateCompatibility = async (userId) => {
  try {
    const { data: currentUser } = await supabase
      .from("users")
      .select("*, user_skills(*)")
      .eq("id", userId)
      .single();

    const { data: allUsers } = await supabase
      .from("users")
      .select("*, user_skills(*)")
      .neq("id", userId);

    const scoredUsers = await Promise.all(
      allUsers.map(async (user) => {
        let score = 0;

        const currentSkills = currentUser.user_skills?.map((s) => s.skill_name) || [];
        const userSkills = user.user_skills?.map((s) => s.skill_name) || [];

        // 30% Skill Complementarity (skills they have that you don't)
        const complementarySkills = userSkills.filter(
          (s) => !currentSkills.includes(s)
        );
        score += complementarySkills.length * 0.3;

        // 20% Shared Interests (common skills)
        const commonSkills = currentSkills.filter((s) => userSkills.includes(s));
        score += commonSkills.length * 0.2;

        // 15% Reputation Weight
        const reputationScore = (user.reputation_score || 0) * 0.15;
        score += reputationScore;

        // 15% Cross-Department Diversity
        if (currentUser.department !== user.department) {
          score += 1.5;
        }

        // 10% Graph Proximity
        const graphScore = await calculateGraphScore(userId, user.id);
        score += graphScore * 0.1;

        // 10% Embedding Similarity (placeholder for future AI)
        // For now, use keyword matching in bio
        if (currentUser.bio && user.bio) {
          const currentWords = currentUser.bio.toLowerCase().split(" ");
          const userWords = user.bio.toLowerCase().split(" ");
          const commonWords = currentWords.filter((w) => userWords.includes(w));
          score += Math.min(commonWords.length * 0.1, 1.0);
        }

        return {
          user,
          score,
          breakdown: {
            complementary_skills: complementarySkills.length,
            common_skills: commonSkills.length,
            reputation: reputationScore,
            cross_department: currentUser.department !== user.department,
            graph_score: graphScore,
          },
        };
      })
    );

    scoredUsers.sort((a, b) => b.score - a.score);

    return scoredUsers.slice(0, 10);
  } catch (error) {
    console.error("Compatibility calculation error:", error);
    throw error;
  }
};
