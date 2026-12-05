import Course from "../models/Course.js";
import { httpError } from "../utils/httpError.js";

export async function listCourses(req, res, next) {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 100);
    const filter = req.query.admin ? {} : { status: "published" };
    if (req.query.level) filter.level = req.query.level;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured === "true") filter.featured = true;
    if (req.query.q?.trim()) {
      const search = req.query.q.trim();
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Course.countDocuments(filter);
    const courses = await Course.find(filter).sort({ featured: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit);
    res.json({ success: true, data: courses, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (error) { next(error); }
}

export async function getCourse(req, res, next) {
  try {
    const course = await Course.findOne({ $or: [{ _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }, { slug: req.params.id }] });
    if (!course) throw httpError(404, "Course not found.");
    res.json({ success: true, data: course });
  } catch (error) { next(error); }
}

export async function createCourse(req, res, next) {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, message: "Course created.", data: course });
  } catch (error) { next(error); }
}

export async function updateCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!course) throw httpError(404, "Course not found.");
    res.json({ success: true, message: "Course updated.", data: course });
  } catch (error) { next(error); }
}

export async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, { status: "archived" }, { new: true });
    if (!course) throw httpError(404, "Course not found.");
    res.json({ success: true, message: "Course archived.", data: course });
  } catch (error) { next(error); }
}
