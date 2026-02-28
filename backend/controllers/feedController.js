import { getPersonalizedFeed } from "../services/feedService.js";
import { getIntelligentFeed } from "../services/feedRankingService.js";

export const getForYouFeed = async (req, res) => {
  try {
    // Use intelligent feed ranking
    const feed = await getIntelligentFeed(req.user.id);
    res.json(feed);
  } catch (error) {
    console.error("For You feed error:", error);
    // Fallback to basic feed if intelligent feed fails
    try {
      const fallbackFeed = await getPersonalizedFeed(req.user.id);
      res.json(fallbackFeed);
    } catch (fallbackError) {
      res.status(500).json({ error: fallbackError.message });
    }
  }
};
