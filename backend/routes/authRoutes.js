import express from "express";
import { signup, login, logout, getSession } from "../controllers/authController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/session", authMiddleware, getSession);

export default router;
