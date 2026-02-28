import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../utils/supabaseClient";
import api from "../services/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session) {
          setUser(session.user);
          localStorage.setItem("access_token", session.access_token);
          await fetchProfile();
        } else {
          setUser(null);
          setProfile(null);
          localStorage.removeItem("access_token");
        }
      }
    );

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);
        localStorage.setItem("access_token", session.access_token);
        await fetchProfile();
      }
    } catch (error) {
      console.error("Error checking user:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await api.get("/profile");
      if (response.data) {
        setProfile(response.data);
      } else {
        // Profile doesn't exist yet, set to null
        setProfile(null);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      // If it's a network error or 404, set profile to null
      if (error.response?.status === 404 || error.code === 'ERR_NETWORK') {
        setProfile(null);
      }
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    localStorage.removeItem("access_token");
  };

  const value = {
    user,
    profile,
    loading,
    logout,
    fetchProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
