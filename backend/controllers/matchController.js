import { calculateCompatibility } from "../services/compatibilityService.js";

export const getMatches = async (req, res) => {
  const { userId } = req.params;

  try {
    const matches = await calculateCompatibility(userId);
    res.json(matches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
