import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import taskRoutes from "./task.routes.js";
import analyticsRoutes from "./analytics.routes.js";
import express from "express";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/tasks", taskRoutes);
router.use("/users", userRoutes);
export default router;