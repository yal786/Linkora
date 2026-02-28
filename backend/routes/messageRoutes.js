import express from "express";
import {
  sendMessage,
  getCommunityMessages,
  deleteMessage,
} from "../controllers/messageController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Send a message to a community
router.post("/messages", authMiddleware, sendMessage);

// Get messages for a community
router.get("/communities/:communityId/messages", getCommunityMessages);

// Delete a message
router.delete("/messages/:messageId", authMiddleware, deleteMessage);

export default router;
