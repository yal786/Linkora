import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import skillRoutes from "./routes/skillRoutes.js";
import followRoutes from "./routes/followRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import feedRoutes from "./routes/feedRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";

dotenv.config();

const app = express();
app.use(cors());

// Increase payload size limit to 50MB for image uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.get("/", (req, res) => {
  res.send("Linkora API running 🚀");
});

app.use("/api/auth", authRoutes);
app.use("/api", profileRoutes);
app.use("/api", skillRoutes);
app.use("/api", followRoutes);
app.use("/api", postRoutes);
app.use("/api", eventRoutes);
app.use("/api", feedbackRoutes);
app.use("/api", communityRoutes);
app.use("/api", matchRoutes);
app.use("/api", feedRoutes);
app.use("/api", messageRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});