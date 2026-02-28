import express from "express";
import { createPost, getPosts, addComment, getComments } from "../controllers/postController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/posts", authMiddleware, createPost);
router.get("/posts", getPosts);
router.post("/posts/:id/comment", authMiddleware, addComment);
router.get("/posts/:id/comments", getComments);

export default router;
