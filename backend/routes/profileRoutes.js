import express from "express";
import {
  getMyProfile,
  updateProfile,
  getUserById,
} from "../controllers/profileController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", authMiddleware, getMyProfile);
router.put("/profile", authMiddleware, updateProfile);
router.get("/user/:id", getUserById);

export default router;
