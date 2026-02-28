import { supabase } from "../utils/supabaseClient.js";

export const signup = async (req, res) => {
  const { email, password, ...userData } = req.body;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: userData,
    },
  });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const logout = async (req, res) => {
  const { error } = await supabase.auth.signOut();

  if (error) return res.status(400).json({ error: error.message });
  res.json({ message: "Logged out successfully" });
};

export const getSession = async (req, res) => {
  res.json({ user: req.user });
};
