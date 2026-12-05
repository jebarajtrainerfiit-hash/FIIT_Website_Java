import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { listJobs, getJob, createJob, updateJob, deleteJob, relatedJobs } from "../controllers/jobController.js";

const router = express.Router();

router.get("/", listJobs);
router.get("/:id/related", relatedJobs);
router.get("/:id", getJob);
router.post("/", protect, authorize("admin"), createJob);
router.put("/:id", protect, authorize("admin"), updateJob);
router.delete("/:id", protect, authorize("admin"), deleteJob);

export default router;
