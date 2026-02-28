import express from "express";
import { followUser, unfollowUser, getFollowers, getFollowing } from "../controllers/followController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/follow/:id", authMiddleware, followUser);
router.delete("/unfollow/:id", authMiddleware, unfollowUser);
router.get("/followers/:id", getFollowers);
router.get("/following/:id", getFollowing);

export default router;
