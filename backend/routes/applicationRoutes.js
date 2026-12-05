import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { createApplication, myApplications, listApplications, getApplication, downloadResume, updateStatus, withdrawApplication } from "../controllers/applicationController.js";
import { resumeUpload } from "../middleware/upload.js";

const router = express.Router();

router.post("/", protect, authorize("student"), resumeUpload.single("resume"), createApplication);
router.get("/my", protect, authorize("student"), myApplications);
router.get("/", protect, authorize("admin"), listApplications);
router.get("/:id/resume", protect, downloadResume);
router.get("/:id", protect, getApplication);
router.patch("/:id/status", protect, authorize("admin"), updateStatus);
router.patch("/:id/withdraw", protect, authorize("student"), withdrawApplication);

export default router;
