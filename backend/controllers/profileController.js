import { supabase } from "../utils/supabaseClient.js";

export const getMyProfile = async (req, res) => {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", req.user.id)
    .single();

  if (error) {
    // If user not found, return null instead of error
    if (error.code === "PGRST116") {
      return res.json(null);
    }
    console.error("Get profile error:", error);
    return res.status(400).json({ error: error.message });
  }
  
  res.json(data);
};

export const updateProfile = async (req, res) => {
  const updates = req.body;

  // Use upsert to insert if not exists, or update if exists
  const { data, error } = await supabase
    .from("users")
    .upsert(
      {
        id: req.user.id,
        ...updates,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "id",
      }
    )
    .select()
    .single();

  if (error) {
    console.error("Profile update error:", error);
    return res.status(400).json({ error: error.message });
  }
  
  res.json(data);
};

export const getUserById = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return res.status(404).json(error);
  res.json(data);
};
