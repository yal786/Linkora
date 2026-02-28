import { supabase } from "../utils/supabaseClient.js";

export const addSkill = async (req, res) => {
  const { skill_name } = req.body;

  const { data, error } = await supabase
    .from("user_skills")
    .insert({ user_id: req.user.id, skill_name })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const removeSkill = async (req, res) => {
  const { skillId } = req.params;

  const { error } = await supabase
    .from("user_skills")
    .delete()
    .eq("id", skillId)
    .eq("user_id", req.user.id);

  if (error) return res.status(400).json({ error: error.message });
  res.json({ message: "Skill removed" });
};

export const getUserSkills = async (req, res) => {
  const userId = req.params.userId || req.user.id;

  const { data, error } = await supabase
    .from("user_skills")
    .select("*")
    .eq("user_id", userId);

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};
