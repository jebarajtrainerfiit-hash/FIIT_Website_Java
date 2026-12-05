import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { listCourses, getCourse, createCourse, updateCourse, deleteCourse } from "../controllers/courseController.js";

const router = express.Router();
router.get("/", listCourses);
router.get("/:id", getCourse);
router.post("/", protect, authorize("admin"), createCourse);
router.put("/:id", protect, authorize("admin"), updateCourse);
router.delete("/:id", protect, authorize("admin"), deleteCourse);
export default router;
