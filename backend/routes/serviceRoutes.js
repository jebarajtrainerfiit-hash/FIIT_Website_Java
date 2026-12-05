import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { listServices, getService, createService, updateService, deleteService } from "../controllers/serviceController.js";

const router = express.Router();
router.get("/", listServices);
router.get("/:id", getService);
router.post("/", protect, authorize("admin"), createService);
router.put("/:id", protect, authorize("admin"), updateService);
router.delete("/:id", protect, authorize("admin"), deleteService);
export default router;
