import Application from "../models/Application.js";
import ApplicationHistory from "../models/ApplicationHistory.js";
import Job from "../models/Job.js";
import { httpError } from "../utils/httpError.js";
import path from "path";

export async function createApplication(req, res, next) {
  try {
    const { jobId, coverLetter } = req.body;
    if (!req.file) throw httpError(400, "Please upload your resume PDF, DOC, or DOCX file.");
    const job = await Job.findById(jobId);
    if (!job || job.status !== "published") throw httpError(404, "This job is not available.");

    const application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      resume: `/uploads/resumes/${req.file.filename}`,
      coverLetter,
    });
    res.status(201).json({ success: true, message: "Application submitted.", data: application });
  } catch (error) {
    if (error.code === 11000) return next(httpError(409, "You have already applied for this job."));
    next(error);
  }
}

export async function myApplications(req, res, next) {
  try {
    const applications = await Application.find({ applicant: req.user._id }).populate("job").sort({ createdAt: -1 });
    res.json({ success: true, data: applications });
  } catch (error) { next(error); }
}

export async function listApplications(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.job) filter.job = req.query.job;

    const applications = await Application.find(filter).populate("job applicant").sort({ createdAt: -1 });
    res.json({ success: true, data: applications });
  } catch (error) { next(error); }
}

export async function getApplication(req, res, next) {
  try {
    const application = await Application.findById(req.params.id).populate("job applicant");
    if (!application) throw httpError(404, "Application not found.");
    const isOwner = String(application.applicant._id) === String(req.user._id);
    if (!isOwner && req.user.role !== "admin") throw httpError(403, "Access denied.");

    const history = await ApplicationHistory.find({ application: application._id }).populate("changedBy", "fullName").sort({ createdAt: -1 });
    res.json({ success: true, data: { application, history } });
  } catch (error) { next(error); }
}

export async function updateStatus(req, res, next) {
  try {
    const application = await Application.findById(req.params.id).populate("job");
    if (!application) throw httpError(404, "Application not found.");

    const previousStatus = application.status;
    application.status = req.body.status;
    application.internalNotes = req.body.internalNotes ?? application.internalNotes;
    await application.save();

    await ApplicationHistory.create({
      application: application._id,
      previousStatus,
      newStatus: application.status,
      changedBy: req.user._id,
      note: req.body.note || "",
    });

    res.json({ success: true, message: "Application status updated.", data: application });
  } catch (error) { next(error); }
}

export async function withdrawApplication(req, res, next) {
  try {
    const application = await Application.findOne({ _id: req.params.id, applicant: req.user._id });
    if (!application) throw httpError(404, "Application not found.");
    if (["Selected", "Rejected", "Withdrawn"].includes(application.status)) throw httpError(400, "This application can no longer be withdrawn.");

    const previousStatus = application.status;
    application.status = "Withdrawn";
    await application.save();
    await ApplicationHistory.create({ application: application._id, previousStatus, newStatus: "Withdrawn", changedBy: req.user._id, note: "Withdrawn by applicant" });
    res.json({ success: true, message: "Application withdrawn.", data: application });
  } catch (error) { next(error); }
}

export async function downloadResume(req, res, next) {
  try {
    const application = await Application.findById(req.params.id).populate("applicant");
    if (!application) throw httpError(404, "Application not found.");
    const isOwner = String(application.applicant._id) === String(req.user._id);
    if (!isOwner && req.user.role !== "admin") throw httpError(403, "Access denied.");
    const filePath = path.resolve(`.${application.resume}`);
    res.download(filePath);
  } catch (error) { next(error); }
}
