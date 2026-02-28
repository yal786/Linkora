import { supabase } from "../utils/supabaseClient.js";

// Send a message to a community
export const sendMessage = async (req, res) => {
  try {
    const { community_id, message } = req.body;

    console.log("📝 Sending message:", {
      user_id: req.user?.id,
      community_id,
      message: message?.substring(0, 50) + "..."
    });

    // Validate required fields
    if (!community_id || !message) {
      console.error("❌ Missing required fields");
      return res.status(400).json({ 
        error: "Community ID and message are required" 
      });
    }

    if (!req.user?.id) {
      console.error("❌ User not authenticated");
      return res.status(401).json({ error: "User not authenticated" });
    }

    // Check if user is a member of the community
    const { data: membership, error: memberError } = await supabase
      .from("community_members")
      .select("id")
      .eq("community_id", community_id)
      .eq("user_id", req.user.id)
      .single();

    if (memberError || !membership) {
      console.error("❌ User not a member of this community");
      return res.status(403).json({ 
        error: "You must be a member of this community to send messages" 
      });
    }

    // Insert message
    const { data, error } = await supabase
      .from("community_messages")
      .insert({
        community_id,
        user_id: req.user.id,
        message: message.trim()
      })
      .select(`
        *,
        users (
          id,
          name,
          profile_image,
          designation
        )
      `)
      .single();

    if (error) {
      console.error("❌ Supabase error sending message:", error);
      return res.status(400).json({ error: error.message });
    }

    console.log("✅ Message sent successfully:", data.id);
    res.json(data);
  } catch (error) {
    console.error("❌ Error in sendMessage:", error);
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
};

// Get messages for a community
export const getCommunityMessages = async (req, res) => {
  try {
    const { communityId } = req.params;
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    console.log("📥 Fetching messages for community:", communityId);

    const { data, error } = await supabase
      .from("community_messages")
      .select(`
        *,
        users (
          id,
          name,
          profile_image,
          designation
        )
      `)
      .eq("community_id", communityId)
      .order("created_at", { ascending: true })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("❌ Error fetching messages:", error);
      return res.status(400).json({ error: error.message });
    }

    console.log(`✅ Fetched ${data.length} messages`);
    res.json(data);
  } catch (error) {
    console.error("❌ Error in getCommunityMessages:", error);
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
};

// Delete a message (only by sender)
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;

    console.log("🗑️ Deleting message:", messageId);

    // Check if message belongs to user
    const { data: message, error: fetchError } = await supabase
      .from("community_messages")
      .select("user_id")
      .eq("id", messageId)
      .single();

    if (fetchError || !message) {
      return res.status(404).json({ error: "Message not found" });
    }

    if (message.user_id !== req.user.id) {
      return res.status(403).json({ error: "You can only delete your own messages" });
    }

    // Delete message
    const { error } = await supabase
      .from("community_messages")
      .delete()
      .eq("id", messageId);

    if (error) {
      console.error("❌ Error deleting message:", error);
      return res.status(400).json({ error: error.message });
    }

    console.log("✅ Message deleted successfully");
    res.json({ message: "Message deleted successfully" });
  } catch (error) {
    console.error("❌ Error in deleteMessage:", error);
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message 
    });
  }
};
