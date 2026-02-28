import { supabase } from "../utils/supabaseClient.js";

export const followUser = async (req, res) => {
  const { id } = req.params;

  if (id === req.user.id) {
    return res.status(400).json({ error: "Cannot follow yourself" });
  }

  const { data, error } = await supabase
    .from("follows")
    .insert({ follower_id: req.user.id, following_id: id })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const unfollowUser = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from("follows")
    .delete()
    .eq("follower_id", req.user.id)
    .eq("following_id", id);

  if (error) return res.status(400).json({ error: error.message });
  res.json({ message: "Unfollowed successfully" });
};

export const getFollowers = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("follows")
    .select("follower_id, users!follows_follower_id_fkey(*)")
    .eq("following_id", id);

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const getFollowing = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("follows")
    .select("following_id, users!follows_following_id_fkey(*)")
    .eq("follower_id", id);

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};
