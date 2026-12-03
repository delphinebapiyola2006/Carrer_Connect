
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import tasksRouter from "./routes/tasks.js";
import usersRouter from "./routes/users.js";
import authRouter from "./routes/auth.js";
import aiRouter from "./routes/ai.js";

import requiredAuth from "./middleware/authMiddleware.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    application: "PulseWorks AI",
    status: "running"
  });
});

// Public routes
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);

// Protected task routes
app.use("/api/tasks", requiredAuth, tasksRouter);

// Protected AI routes
app.use("/api/tasks", requiredAuth, aiRouter);

// MongoDB connection
mongoose.connect(process.env.MONGO_URL)
  .then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(3000, () => {
      console.log(
        "PulseWorks AI API running at http://localhost:3000"
      );
    });
  })
  .catch((error) => {
    console.log(
      "MongoDB connection failed:",
      error.message
    );
  });
