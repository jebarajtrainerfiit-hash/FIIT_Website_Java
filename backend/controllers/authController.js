import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { httpError } from "../utils/httpError.js";

function createToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function userResponse(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    profileImage: user.profileImage,
    profile: user.profile,
  };
}

export async function register(req, res, next) {
  try {
    const { fullName, email, phone, password, role } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) throw httpError(409, "An account already exists with this email.");

    const publicRole = "student";
    const user = await User.create({ fullName, email, phone, password, role: publicRole });
    const token = createToken(user);

    res.status(201).json({ success: true, message: "Registration successful.", data: { token, user: userResponse(user) } });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user || !await user.comparePassword(password)) throw httpError(401, "Invalid email or password.");
    if (!user.isActive) throw httpError(403, "Your account has been deactivated.");

    const token = createToken(user);
    res.json({ success: true, message: "Login successful.", data: { token, user: userResponse(user) } });
  } catch (error) { next(error); }
}

export async function me(req, res) {
  res.json({ success: true, data: { user: userResponse(req.user) } });
}

export async function logout(req, res) {
  res.clearCookie("token");
  res.json({ success: true, message: "Logged out successfully." });
}

export async function updateMe(req, res, next) {
  try {
    const allowed = ["fullName", "phone", "profile"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) req.user[key] = req.body[key];
    }
    await req.user.save();
    res.json({ success: true, message: "Profile updated successfully.", data: { user: userResponse(req.user) } });
  } catch (error) { next(error); }
}
