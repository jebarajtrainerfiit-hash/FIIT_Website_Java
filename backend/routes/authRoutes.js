import express from "express";
import { body } from "express-validator";
import { register, login, me, updateMe, logout } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.post("/register", [
  body("fullName").trim().notEmpty().withMessage("Full name is required."),
  body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address."),
  body("phone").optional({ checkFalsy: true }).isMobilePhone("any").withMessage("Enter a valid phone number."),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters."),
  body("confirmPassword").custom((value, { req }) => value === req.body.password).withMessage("Passwords do not match."),
], validate, register);

router.post("/login", [
  body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address."),
  body("password").notEmpty().withMessage("Password is required."),
], validate, login);

router.get("/me", protect, me);
router.patch("/me", protect, [
  body("fullName").optional().trim().isLength({ min: 2, max: 100 }).withMessage("Enter a valid full name."),
  body("phone").optional({ checkFalsy: true }).isMobilePhone("any").withMessage("Enter a valid phone number."),
], validate, updateMe);
router.post("/logout", logout);

export default router;
