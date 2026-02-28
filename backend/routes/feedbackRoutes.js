import express from "express";
import { submitFeedback, getUserFeedback } from "../controllers/feedbackController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/feedback", authMiddleware, submitFeedback);
router.get("/feedback/:userId", getUserFeedback);

export default router;
