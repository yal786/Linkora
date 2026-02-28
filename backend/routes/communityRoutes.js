import express from "express";
import {
  createCommunity,
  joinCommunity,
  getCommunityMembers,
  getCommunities,
  getSuggestedCommunities,
} from "../controllers/communityController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/communities", authMiddleware, createCommunity);
router.post("/communities/:id/join", authMiddleware, joinCommunity);
router.get("/communities/:id/members", getCommunityMembers);
router.get("/communities", getCommunities);
router.get("/communities/suggested", authMiddleware, getSuggestedCommunities);

export default router;
