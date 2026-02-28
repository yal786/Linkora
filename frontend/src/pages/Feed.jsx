import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Feed.css";

const Feed = () => {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState("global");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState("");
  const [postImage, setPostImage] = useState(null);
  const [postImagePreview, setPostImagePreview] = useState("");
  const [postLink, setPostLink] = useState("");
  const [postType, setPostType] = useState("normal");
  const [showComments, setShowComments] = useState({});
  const [comments, setComments] = useState({});
  const [newComment, setNewComment] = useState({});
  const [following, setFollowing] = useState([]);

  useEffect(() => {
    fetchPosts();
    fetchFollowing();
  }, [activeTab]);

  const fetchFollowing = async () => {
    try {
      const response = await api.get(`/following/${user.id}`);
      setFollowing(response.data.map((f) => f.following_id));
    } catch (error) {
      console.error("Error fetching following:", error);
    }
  };

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === "global" ? "/posts" : "/feed/for-you";
      const response = await api.get(endpoint);
      setPosts(response.data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId) => {
    try {
      await api.post(`/follow/${userId}`);
      setFollowing([...following, userId]);
    } catch (error) {
      console.error("Error following user:", error);
    }
  };

  const handleUnfollow = async (userId) => {
    try {
      await api.delete(`/unfollow/${userId}`);
      setFollowing(following.filter((id) => id !== userId));
    } catch (error) {
      console.error("Error unfollowing user:", error);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      setPostImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPostImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePostImage = () => {
    setPostImage(null);
    setPostImagePreview("");
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    console.log("📝 Creating post with:", {
      content: newPost.substring(0, 50) + "...",
      hasImage: !!postImagePreview,
      hasLink: !!postLink,
      postType
    });

    try {
      const postData = {
        content: newPost,
        post_type: postType,
        visibility: "public",
        image_url: postImagePreview || null,
        link_url: postLink || null,
      };

      console.log("📤 Sending post data:", {
        ...postData,
        image_url: postData.image_url ? `${postData.image_url.substring(0, 50)}...` : null
      });

      const response = await api.post("/posts", postData);
      
      console.log("✅ Post created successfully:", response.data);

      setNewPost("");
      setPostImage(null);
      setPostImagePreview("");
      setPostLink("");
      setPostType("normal");
      fetchPosts();
    } catch (error) {
      console.error("❌ Error creating post:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.error || error.message;
      
      // Check if it's a database column error
      if (errorMessage.includes("column") || errorMessage.includes("image_url") || errorMessage.includes("link_url")) {
        alert(
          "❌ DATABASE ERROR\n\n" +
          "The posts table is missing required columns.\n\n" +
          "TO FIX:\n" +
          "1. Open Supabase SQL Editor\n" +
          "2. Run the file: ADD_POST_IMAGE_COLUMNS.sql\n" +
          "3. Restart the backend\n" +
          "4. Try again\n\n" +
          "Error: " + errorMessage
        );
      } else {
        alert("Failed to create post: " + errorMessage);
      }
    }
  };

  const toggleComments = async (postId) => {
    if (showComments[postId]) {
      setShowComments({ ...showComments, [postId]: false });
    } else {
      setShowComments({ ...showComments, [postId]: true });
      if (!comments[postId]) {
        await fetchComments(postId);
      }
    }
  };

  const fetchComments = async (postId) => {
    try {
      const response = await api.get(`/posts/${postId}/comments`);
      setComments({ ...comments, [postId]: response.data });
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  const handleAddComment = async (postId) => {
    if (!newComment[postId]?.trim()) return;

    try {
      const response = await api.post(`/posts/${postId}/comment`, {
        content: newComment[postId],
      });
      
      setComments({
        ...comments,
        [postId]: [...(comments[postId] || []), response.data],
      });
      setNewComment({ ...newComment, [postId]: "" });
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "Just now";
  };

  const isFollowing = (userId) => following.includes(userId);

  return (
    <div className="feed-page">
      <Navbar />
      <div className="feed-container">
        <div className="feed-header">
          <h1>Feed</h1>
          <div className="feed-tabs">
          <button
            className={activeTab === "global" ? "active" : ""}
            onClick={() => setActiveTab("global")}
          >
            Global
          </button>
          <button
            className={activeTab === "for-you" ? "active" : ""}
            onClick={() => setActiveTab("for-you")}
          >
            For You
          </button>
        </div>
      </div>

      <div className="create-post-card">
        <form onSubmit={handleCreatePost}>
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="What's on your mind?"
            rows="3"
          />
          
          {postImagePreview && (
            <div className="post-image-preview">
              <img src={postImagePreview} alt="Preview" />
              <button
                type="button"
                className="remove-image-btn"
                onClick={removePostImage}
              >
                ✕
              </button>
            </div>
          )}

          {postLink && (
            <div className="post-link-preview">
              <span>🔗 {postLink}</span>
              <button
                type="button"
                className="remove-link-btn"
                onClick={() => setPostLink("")}
              >
                ✕
              </button>
            </div>
          )}

          <div className="post-actions">
            <div className="post-action-buttons">
              <label className="action-btn">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  style={{ display: "none" }}
                />
                🖼️ Photo
              </label>
              <button
                type="button"
                className="action-btn"
                onClick={() => {
                  const url = prompt("Enter link URL:");
                  if (url) setPostLink(url);
                }}
              >
                🔗 Link
              </button>
              <select
                value={postType}
                onChange={(e) => setPostType(e.target.value)}
                className="post-type-select"
              >
                <option value="normal">Normal Post</option>
                <option value="event">Event</option>
                <option value="collaboration">Looking for Collaborators</option>
              </select>
            </div>
            <button type="submit" className="post-submit-btn">Post</button>
          </div>
        </form>
      </div>

      {loading ? (
        <div className="loading">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="no-posts">No posts yet. Be the first to post!</div>
      ) : (
        <div className="posts-list">
          {posts.map((post) => (
            <div key={post.id} className="post-card">
              <div className="post-header">
                <div className="post-author">
                  <div className="author-avatar">
                    {post.users?.profile_image ? (
                      <img src={post.users.profile_image} alt={post.users.name} />
                    ) : (
                      <span>{post.users?.name?.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="author-info">
                    <h3>{post.users?.name}</h3>
                    <p>
                      {post.users?.designation} • {formatTime(post.created_at)}
                    </p>
                  </div>
                </div>
                <div className="post-header-actions">
                  {post.post_type !== "normal" && (
                    <span className={`post-badge ${post.post_type}`}>
                      {post.post_type}
                    </span>
                  )}
                  {post.user_id !== user.id && (
                    <button
                      className={`follow-btn ${
                        isFollowing(post.user_id) ? "following" : ""
                      }`}
                      onClick={() =>
                        isFollowing(post.user_id)
                          ? handleUnfollow(post.user_id)
                          : handleFollow(post.user_id)
                      }
                    >
                      {isFollowing(post.user_id) ? "Following" : "Follow"}
                    </button>
                  )}
                </div>
              </div>

              <div className="post-content">
                <p>{post.content}</p>
                {post.image_url && (
                  <div className="post-image">
                    <img src={post.image_url} alt="Post" />
                  </div>
                )}
                {post.link_url && (
                  <a
                    href={post.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="post-link"
                  >
                    🔗 {post.link_url}
                  </a>
                )}
              </div>

              <div className="post-footer">
                <button
                  className="comment-btn"
                  onClick={() => toggleComments(post.id)}
                >
                  💬 {comments[post.id]?.length || 0} Comments
                </button>
              </div>

              {showComments[post.id] && (
                <div className="comments-section">
                  <div className="comments-list">
                    {comments[post.id]?.map((comment) => (
                      <div key={comment.id} className="comment">
                        <div className="comment-avatar">
                          {comment.users?.profile_image ? (
                            <img src={comment.users.profile_image} alt={comment.users.name} />
                          ) : (
                            <span>{comment.users?.name?.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="comment-content">
                          <strong>{comment.users?.name}</strong>
                          <p>{comment.content}</p>
                          <span className="comment-time">
                            {formatTime(comment.created_at)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="add-comment">
                    <input
                      type="text"
                      placeholder="Write a comment..."
                      value={newComment[post.id] || ""}
                      onChange={(e) =>
                        setNewComment({
                          ...newComment,
                          [post.id]: e.target.value,
                        })
                      }
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          handleAddComment(post.id);
                        }
                      }}
                    />
                    <button onClick={() => handleAddComment(post.id)}>
                      Send
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
    </div>
  );
};

export default Feed;
