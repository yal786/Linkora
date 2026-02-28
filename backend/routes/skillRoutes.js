import express from "express";
import { addSkill, removeSkill, getUserSkills } from "../controllers/skillController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/profile/skills", authMiddleware, addSkill);
router.delete("/profile/skills/:skillId", authMiddleware, removeSkill);
router.get("/profile/skills", authMiddleware, getUserSkills);
router.get("/user/:userId/skills", getUserSkills);

export default router;
