import express from "express";
import { body } from "express-validator";
import { protect, authorize, optionalProtect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createEnquiry, listEnquiries, updateEnquiry, deleteEnquiry } from "../controllers/enquiryController.js";

const router = express.Router();
router.post("/", optionalProtect, [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("Enter a valid email address."),
  body("phone").trim().notEmpty().withMessage("Phone is required."),
  body("message").trim().isLength({ min: 10 }).withMessage("Message must be at least 10 characters."),
  body("type").isIn(["contact", "service", "course"]).withMessage("Invalid enquiry type."),
], validate, createEnquiry);
router.get("/", protect, authorize("admin"), listEnquiries);
router.patch("/:id", protect, authorize("admin"), updateEnquiry);
router.delete("/:id", protect, authorize("admin"), deleteEnquiry);
export default router;
