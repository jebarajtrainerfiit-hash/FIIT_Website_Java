import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { dashboardStats, recentActivities, listUsers, updateUser } from "../controllers/adminController.js";

const router = express.Router();
router.use(protect, authorize("admin"));
router.get("/dashboard/stats", dashboardStats);
router.get("/dashboard/recent-activities", recentActivities);
router.get("/users", listUsers);
router.patch("/users/:id", updateUser);
export default router;
