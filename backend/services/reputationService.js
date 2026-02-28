import { supabase } from "../utils/supabaseClient.js";

/**
 * Enhanced Reputation Service
 * Execution-based reputation with weighted criteria and decay
 */

export const calculateReputation = async (userId) => {
  try {
    // Get all feedback for user
    const { data: feedbacks, error } = await supabase
      .from("feedback")
      .select("*")
      .eq("receiver_id", userId);

    if (error) throw error;

    if (!feedbacks || feedbacks.length === 0) {
      return 0;
    }

    // Parse feedback comments to extract individual ratings
    let totalContribution = 0;
    let totalReliability = 0;
    let totalTeamwork = 0;
    let totalSkillRelevance = 0;
    let totalLeadership = 0;
    let count = 0;

    feedbacks.forEach((feedback) => {
      // Apply time decay (older feedback weighs less)
      const ageInDays =
        (Date.now() - new Date(feedback.created_at).getTime()) /
        (1000 * 60 * 60 * 24);
      const decayFactor = Math.max(0.5, 1 - ageInDays / 365); // Decay over 1 year

      // Extract ratings from comment (format: "Contribution: X/5")
      const comment = feedback.comment || "";
      const contributionMatch = comment.match(/Contribution:\s*(\d+)/);
      const reliabilityMatch = comment.match(/Reliability:\s*(\d+)/);
      const teamworkMatch = comment.match(/Teamwork:\s*(\d+)/);
      const skillMatch = comment.match(/Skill Relevance:\s*(\d+)/);
      const leadershipMatch = comment.match(/Leadership:\s*(\d+)/);

      if (contributionMatch) {
        totalContribution += parseInt(contributionMatch[1]) * decayFactor;
      }
      if (reliabilityMatch) {
        totalReliability += parseInt(reliabilityMatch[1]) * decayFactor;
      }
      if (teamworkMatch) {
        totalTeamwork += parseInt(teamworkMatch[1]) * decayFactor;
      }
      if (skillMatch) {
        totalSkillRelevance += parseInt(skillMatch[1]) * decayFactor;
      }
      if (leadershipMatch) {
        totalLeadership += parseInt(leadershipMatch[1]) * decayFactor;
      }

      count++;
    });

    if (count === 0) return 0;

    // Calculate weighted average
    const avgContribution = totalContribution / count;
    const avgReliability = totalReliability / count;
    const avgTeamwork = totalTeamwork / count;
    const avgSkillRelevance = totalSkillRelevance / count;
    const avgLeadership = totalLeadership / count || 0;

    // Weighted reputation score
    const reputation =
      avgContribution * 0.35 +
      avgReliability * 0.2 +
      avgTeamwork * 0.2 +
      avgSkillRelevance * 0.15 +
      avgLeadership * 0.1;

    return Math.min(reputation, 5.0); // Cap at 5.0
  } catch (error) {
    console.error("Error calculating reputation:", error);
    return 0;
  }
};

export const updateUserReputation = async (userId) => {
  try {
    const reputation = await calculateReputation(userId);

    await supabase
      .from("users")
      .update({ reputation_score: reputation })
      .eq("id", userId);

    return reputation;
  } catch (error) {
    console.error("Error updating reputation:", error);
    throw error;
  }
};

export const getReputationBreakdown = async (userId) => {
  try {
    const { data: feedbacks } = await supabase
      .from("feedback")
      .select("*")
      .eq("receiver_id", userId);

    if (!feedbacks || feedbacks.length === 0) {
      return {
        total: 0,
        breakdown: {
          contribution: 0,
          reliability: 0,
          teamwork: 0,
          skill_relevance: 0,
          leadership: 0,
        },
        count: 0,
      };
    }

    let contribution = 0,
      reliability = 0,
      teamwork = 0,
      skillRelevance = 0,
      leadership = 0;
    let count = 0;

    feedbacks.forEach((feedback) => {
      const comment = feedback.comment || "";
      const contributionMatch = comment.match(/Contribution:\s*(\d+)/);
      const reliabilityMatch = comment.match(/Reliability:\s*(\d+)/);
      const teamworkMatch = comment.match(/Teamwork:\s*(\d+)/);
      const skillMatch = comment.match(/Skill Relevance:\s*(\d+)/);
      const leadershipMatch = comment.match(/Leadership:\s*(\d+)/);

      if (contributionMatch) contribution += parseInt(contributionMatch[1]);
      if (reliabilityMatch) reliability += parseInt(reliabilityMatch[1]);
      if (teamworkMatch) teamwork += parseInt(teamworkMatch[1]);
      if (skillMatch) skillRelevance += parseInt(skillMatch[1]);
      if (leadershipMatch) leadership += parseInt(leadershipMatch[1]);

      count++;
    });

    return {
      total: await calculateReputation(userId),
      breakdown: {
        contribution: contribution / count,
        reliability: reliability / count,
        teamwork: teamwork / count,
        skill_relevance: skillRelevance / count,
        leadership: leadership / count || 0,
      },
      count,
    };
  } catch (error) {
    console.error("Error getting reputation breakdown:", error);
    throw error;
  }
};
