import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import Course from "../models/Course.js";
import CareerService from "../models/CareerService.js";
import Enquiry from "../models/Enquiry.js";
import { httpError } from "../utils/httpError.js";

export async function dashboardStats(req, res, next) {
  try {
    const [totalUsers, students, totalJobs, activeJobs, totalApplications, pendingApplications, totalCourses, courseEnquiries, serviceEnquiries] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "student" }),
      Job.countDocuments(),
      Job.countDocuments({ status: "published" }),
      Application.countDocuments(),
      Application.countDocuments({ status: { $in: ["Applied", "Under Review"] } }),
      Course.countDocuments(),
      Enquiry.countDocuments({ type: "course" }),
      Enquiry.countDocuments({ type: "service" }),
    ]);

    const monthlyApplications = await Application.aggregate([
      { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 11)) } } },
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const applicationStatuses = await Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { count: -1 } }]);

    res.json({ success: true, data: {
      totalUsers, students, totalJobs, activeJobs, totalApplications, pendingApplications,
      totalCourses, courseEnquiries, serviceEnquiries, totalCareerServices: await CareerService.countDocuments(),
      successfulPlacements: await Application.countDocuments({ status: "Selected" }),
      monthlyApplications,
      applicationStatuses,
    } });
  } catch (error) { next(error); }
}

export async function recentActivities(req, res, next) {
  try {
    const [applications, users, jobs, enquiries] = await Promise.all([
      Application.find().populate("applicant job").sort({ createdAt: -1 }).limit(5),
      User.find().select("fullName email role createdAt").sort({ createdAt: -1 }).limit(5),
      Job.find().sort({ createdAt: -1 }).limit(5),
      Enquiry.find().sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({ success: true, data: { applications, users, jobs, enquiries } });
  } catch (error) { next(error); }
}

export async function listUsers(req, res, next) {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.q) filter.$or = [{ fullName: { $regex: req.query.q, $options: "i" } }, { email: { $regex: req.query.q, $options: "i" } }];
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) { next(error); }
}

export async function updateUser(req, res, next) {
  try {
    const allowed = ["fullName", "phone", "profileImage", "profile", "isActive"];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).select("-password");
    if (!user) throw httpError(404, "User not found.");
    res.json({ success: true, data: user });
  } catch (error) { next(error); }
}
