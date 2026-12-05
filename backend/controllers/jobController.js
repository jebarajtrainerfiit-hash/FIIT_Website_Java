import Job from "../models/Job.js";
import { httpError } from "../utils/httpError.js";

function pagination(page, limit, total) {
  return { page, limit, total, pages: Math.ceil(total / limit) || 1 };
}

export async function listJobs(req, res, next) {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 100);
    const filter = req.query.admin ? {} : { status: "published" };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.location) filter.location = { $regex: req.query.location, $options: "i" };
    if (req.query.experience) filter.experienceLevel = req.query.experience;
    if (req.query.type) filter.employmentType = req.query.type;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.featured === "true") filter.featured = true;
    if (req.query.q?.trim()) {
      const search = req.query.q.trim();
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { companyName: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { skills: { $elemMatch: { $regex: search, $options: "i" } } },
      ];
    }

    const total = await Job.countDocuments(filter);
    const jobs = await Job.find(filter).sort({ featured: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit);
    res.json({ success: true, data: jobs, pagination: pagination(page, limit, total) });
  } catch (error) { next(error); }
}

export async function getJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) throw httpError(404, "Job not found.");
    if (job.status !== "published" && !req.user) throw httpError(404, "Job not found.");
    res.json({ success: true, data: job });
  } catch (error) { next(error); }
}

export async function createJob(req, res, next) {
  try {
    const payload = { ...req.body };
    const job = await Job.create(payload);
    res.status(201).json({ success: true, message: "Job created.", data: job });
  } catch (error) { next(error); }
}

export async function updateJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) throw httpError(404, "Job not found.");
    Object.assign(job, req.body);
    await job.save();
    res.json({ success: true, message: "Job updated.", data: job });
  } catch (error) { next(error); }
}

export async function deleteJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) throw httpError(404, "Job not found.");
    job.status = "archived";
    await job.save();
    res.json({ success: true, message: "Job archived.", data: job });
  } catch (error) { next(error); }
}

export async function relatedJobs(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) throw httpError(404, "Job not found.");
    const jobs = await Job.find({ _id: { $ne: job._id }, status: "published", category: job.category }).limit(3);
    res.json({ success: true, data: jobs });
  } catch (error) { next(error); }
}
