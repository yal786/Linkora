import express from "express";
import {
  createEvent,
  getEvents,
  getRecommendedEventsForUser,
  applyToEvent,
  updateApplicationStatus,
} from "../controllers/eventController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/events", authMiddleware, createEvent);
router.get("/events", getEvents);
router.get("/events/recommended", authMiddleware, getRecommendedEventsForUser);
router.post("/events/:id/apply", authMiddleware, applyToEvent);
router.patch("/events/:id/application/:userId", authMiddleware, updateApplicationStatus);

export default router;
