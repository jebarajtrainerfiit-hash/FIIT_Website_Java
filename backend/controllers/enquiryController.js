import Enquiry from "../models/Enquiry.js";
import { httpError } from "../utils/httpError.js";

export async function createEnquiry(req, res, next) {
  try {
    if (req.body.type === "course" && (!req.user || req.user.role !== "student")) {
      throw httpError(401, "Please log in as a Student to enquire about a course.");
    }
    const enquiry = await Enquiry.create(req.body);
    res.status(201).json({ success: true, message: "Thank you. Our team will contact you soon.", data: { id: enquiry._id } });
  } catch (error) { next(error); }
}

export async function listEnquiries(req, res, next) {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) {
      filter.$or = [
        { name: { $regex: req.query.q, $options: "i" } },
        { email: { $regex: req.query.q, $options: "i" } },
        { phone: { $regex: req.query.q, $options: "i" } },
      ];
    }
    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: enquiries });
  } catch (error) { next(error); }
}

export async function updateEnquiry(req, res, next) {
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!enquiry) throw httpError(404, "Enquiry not found.");
    res.json({ success: true, data: enquiry });
  } catch (error) { next(error); }
}

export async function deleteEnquiry(req, res, next) {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) throw httpError(404, "Enquiry not found.");
    res.json({ success: true, message: "Enquiry deleted." });
  } catch (error) { next(error); }
}
