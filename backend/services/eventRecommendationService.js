import { supabase } from "../utils/supabaseClient.js";
import { calculateGraphScore } from "./graphRankingService.js";

/**
 * Event Recommendation Service
 * Intelligent event suggestions based on multiple factors
 */

export const getRecommendedEvents = async (userId) => {
  try {
    // Get user data
    const { data: user } = await supabase
      .from("users")
      .select("*, user_skills(*)")
      .eq("id", userId)
      .single();

    // Get user's communities
    const { data: userCommunities } = await supabase
      .from("community_members")
      .select("community_id")
      .eq("user_id", userId);

    const communityIds = userCommunities?.map((c) => c.community_id) || [];

    // Get all upcoming events
    const { data: events } = await supabase
      .from("events")
      .select(`
        *,
        users (
          id,
          name,
          department,
          user_skills (skill_name)
        )
      `)
      .gte("event_date", new Date().toISOString())
      .order("event_date", { ascending: true });

    if (!events || events.length === 0) {
      return [];
    }

    const userSkills = user.user_skills?.map((s) => s.skill_name) || [];

    // Score each event
    const scoredEvents = await Promise.all(
      events.map(async (event) => {
        let score = 0;

        // +3 if shared skills with organizer
        const organizerSkills =
          event.users?.user_skills?.map((s) => s.skill_name) || [];
        const sharedSkills = userSkills.filter((skill) =>
          organizerSkills.includes(skill)
        );
        score += Math.min(sharedSkills.length, 3) * 1.0;

        // +2 if same department as organizer
        if (event.users?.department === user.department) {
          score += 2;
        }

        // +2 if event is in user's community
        // (Would need event-community relation - placeholder for now)

        // +1 for graph proximity to organizer
        const graphScore = await calculateGraphScore(userId, event.organizer_id);
        score += graphScore * 0.1;

        // Recency boost (prefer events happening soon)
        const daysUntilEvent =
          (new Date(event.event_date) - new Date()) / (1000 * 60 * 60 * 24);
        if (daysUntilEvent <= 7) {
          score += 2; // Happening this week
        } else if (daysUntilEvent <= 30) {
          score += 1; // Happening this month
        }

        // Keyword matching in description
        if (event.description && user.bio) {
          const eventWords = event.description.toLowerCase().split(" ");
          const userWords = user.bio.toLowerCase().split(" ");
          const commonWords = eventWords.filter((w) => userWords.includes(w));
          score += Math.min(commonWords.length * 0.1, 1.0);
        }

        return {
          ...event,
          recommendation_score: score,
          shared_skills: sharedSkills,
          days_until: Math.round(daysUntilEvent),
        };
      })
    );

    // Sort by score
    scoredEvents.sort((a, b) => b.recommendation_score - a.recommendation_score);

    return scoredEvents;
  } catch (error) {
    console.error("Error getting recommended events:", error);
    throw error;
  }
};

export const cacheEventRecommendation = async (userId, eventId, score) => {
  try {
    await supabase.from("event_recommendations").upsert(
      {
        user_id: userId,
        event_id: eventId,
        score: score,
        created_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,event_id",
      }
    );
  } catch (error) {
    console.error("Error caching event recommendation:", error);
  }
};
