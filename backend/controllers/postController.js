import { supabase } from "../utils/supabaseClient.js";

export const createPost = async (req, res) => {
  try {
    const { 
      content, 
      media_url, 
      image_url,
      link_url,
      post_type = "normal", 
      visibility = "public" 
    } = req.body;

    console.log("📝 Creating post:", {
      user_id: req.user?.id,
      content: content?.substring(0, 50) + "...",
      has_image: !!image_url,
      has_link: !!link_url,
      post_type
    });

    // Validate required fields
    if (!content || !content.trim()) {
      console.error("❌ Content is required");
      return res.status(400).json({ error: "Content is required" });
    }

    if (!req.user?.id) {
      console.error("❌ User not authenticated");
      return res.status(401).json({ error: "User not authenticated" });
    }

    // Build post data
    const postData = { 
      user_id: req.user.id, 
      content: content.trim(), 
      media_url: media_url || null,
      image_url: image_url || null,
      link_url: link_url || null,
      post_type,
      visibility
    };

    console.log("💾 Inserting post:", postData);

    const { data, error } = await supabase
      .from("posts")
      .insert(postData)
      .select()
      .single();

    if (error) {
      console.error("❌ Supabase error creating post:", error);
      console.error("Error details:", JSON.stringify(error, null, 2));
      return res.status(400).json({ error: error.message });
    }

    console.log("✅ Post created successfully:", data.id);
    res.json(data);
  } catch (error) {
    console.error("❌ Error in createPost:", error);
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
};

export const getPosts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    
    console.log("📥 Fetching posts, limit:", limit);

    const { data, error } = await supabase
      .from("posts")
      .select(`
        *,
        users (
          id,
          name,
          reputation_score,
          department,
          designation,
          profile_image
        )
      `)
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("❌ Get posts error:", error);
      return res.status(400).json({ error: error.message });
    }

    console.log(`✅ Fetched ${data.length} posts`);
    res.json(data);
  } catch (error) {
    console.error("❌ Error in getPosts:", error);
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
};

export const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    console.log("💬 Adding comment to post:", id);

    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Comment content is required" });
    }

    const { data, error } = await supabase
      .from("comments")
      .insert({ post_id: id, user_id: req.user.id, content: content.trim() })
      .select(`
        *,
        users (
          id,
          name,
          reputation_score,
          profile_image
        )
      `)
      .single();

    if (error) {
      console.error("❌ Add comment error:", error);
      return res.status(400).json({ error: error.message });
    }

    console.log("✅ Comment added successfully");
    res.json(data);
  } catch (error) {
    console.error("❌ Error in addComment:", error);
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
};

export const getComments = async (req, res) => {
  try {
    const { id } = req.params;

    console.log("📥 Fetching comments for post:", id);

    const { data, error } = await supabase
      .from("comments")
      .select(`
        *,
        users (
          id,
          name,
          reputation_score,
          profile_image
        )
      `)
      .eq("post_id", id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("❌ Get comments error:", error);
      return res.status(400).json({ error: error.message });
    }

    console.log(`✅ Fetched ${data.length} comments`);
    res.json(data);
  } catch (error) {
    console.error("❌ Error in getComments:", error);
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
};
