import { supabase } from "../utils/supabaseClient.js";
import { updateUserReputation } from "../services/reputationService.js";

export const submitFeedback = async (req, res) => {
  try {
    const { 
      receiver_id, 
      rating, 
      comment,
      contribution,
      skill_relevance,
      teamwork,
      reliability,
      leadership,
      role,
      remarks
    } = req.body;

    console.log("📝 Submitting feedback:", {
      giver_id: req.user?.id,
      receiver_id,
      rating,
      contribution,
      skill_relevance,
      teamwork,
      reliability,
      role
    });

    // Validate required fields
    if (!receiver_id) {
      console.error("❌ Missing receiver_id");
      return res.status(400).json({ error: "Receiver ID is required" });
    }

    if (!req.user?.id) {
      console.error("❌ User not authenticated");
      return res.status(401).json({ error: "User not authenticated" });
    }

    // Prevent self-feedback
    if (req.user.id === receiver_id) {
      console.error("❌ Cannot give feedback to yourself");
      return res.status(400).json({ error: "Cannot give feedback to yourself" });
    }

    // Build feedback object with all fields
    const feedbackData = {
      giver_id: req.user.id,
      receiver_id,
      rating: rating || 0,
      comment: comment || remarks || "",
      contribution: contribution || null,
      skill_relevance: skill_relevance || null,
      teamwork: teamwork || null,
      reliability: reliability || null,
      leadership: leadership || null,
      role: role || null,
      remarks: remarks || null,
      weight: 1.0,
      is_active: true
    };

    console.log("💾 Inserting feedback into database:", feedbackData);

    const { data, error } = await supabase
      .from("feedback")
      .insert(feedbackData)
      .select()
      .single();

    if (error) {
      console.error("❌ Supabase error submitting feedback:", error);
      console.error("Error details:", JSON.stringify(error, null, 2));
      
      // Check for specific column errors
      if (error.message.includes("column") && error.message.includes("does not exist")) {
        return res.status(400).json({ 
          error: "Database schema error: Missing required columns. Please run FIX_ALL_TABLES.sql in Supabase SQL Editor.",
          details: error.message
        });
      }
      
      return res.status(400).json({ error: error.message });
    }

    console.log("✅ Feedback submitted successfully:", data);

    // Update receiver's reputation
    console.log("🔄 Updating reputation for user:", receiver_id);
    await updateUserReputation(receiver_id);
    console.log("✅ Reputation updated");

    res.json(data);
  } catch (error) {
    console.error("❌ Error in submitFeedback:", error);
    console.error("Stack trace:", error.stack);
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
};

export const getUserFeedback = async (req, res) => {
  const { userId } = req.params;

  const { data, error } = await supabase
    .from("feedback")
    .select("*, giver:users!feedback_giver_id_fkey(*)")
    .eq("receiver_id", userId)
    .order("created_at", { ascending: false });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};
