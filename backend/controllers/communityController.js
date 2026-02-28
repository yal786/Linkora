import { supabase } from "../utils/supabaseClient.js";
import {
  autoJoinCommunity,
  suggestCommunitiesForUser,
} from "../services/communityAutoJoinService.js";

export const createCommunity = async (req, res) => {
  try {
    const { name, description, category, tags } = req.body;

    console.log("📝 Creating community with data:", { name, description, category, tags });
    console.log("👤 User ID:", req.user?.id);

    // Validate required fields
    if (!name || !description || !category) {
      console.error("❌ Missing required fields");
      return res.status(400).json({ 
        error: "Missing required fields: name, description, category" 
      });
    }

    // Validate user is authenticated
    if (!req.user?.id) {
      console.error("❌ User not authenticated");
      return res.status(401).json({ error: "User not authenticated" });
    }

    const communityData = {
      creator_id: req.user.id,
      name,
      description,
      category,
      tags: tags || [],
      auto_join_enabled: true,
    };

    console.log("💾 Inserting into database:", communityData);

    const { data, error } = await supabase
      .from("communities")
      .insert(communityData)
      .select()
      .single();

    if (error) {
      console.error("❌ Supabase error creating community:", error);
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

    console.log("✅ Community created successfully:", data);
    res.json(data);
  } catch (error) {
    console.error("❌ Error in createCommunity:", error);
    console.error("Stack trace:", error.stack);
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
};

export const joinCommunity = async (req, res) => {
  const { id } = req.params;

  try {
    // Use auto-join service for intelligent joining
    const result = await autoJoinCommunity(req.user.id, id);

    if (!result.success) {
      return res.status(400).json({ error: result.message });
    }

    res.json({
      ...result.data,
      auto_approved: result.auto_approved,
      message: result.message,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getCommunityMembers = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("community_members")
    .select("*, users(*)")
    .eq("community_id", id);

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const getCommunities = async (req, res) => {
  const { data, error } = await supabase
    .from("communities")
    .select("*, users(*)")
    .order("created_at", { ascending: false });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const getSuggestedCommunities = async (req, res) => {
  try {
    const suggestions = await suggestCommunitiesForUser(req.user.id);
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
