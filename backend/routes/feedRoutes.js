import express from "express";
import { getForYouFeed } from "../controllers/feedController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/feed/for-you", authMiddleware, getForYouFeed);

export default router;
