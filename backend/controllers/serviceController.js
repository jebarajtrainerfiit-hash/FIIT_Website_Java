import CareerService from "../models/CareerService.js";
import { httpError } from "../utils/httpError.js";

export async function listServices(req, res, next) {
  try {
    const filter = req.query.admin ? {} : { status: "published" };
    if (req.query.category) filter.category = req.query.category;
    const services = await CareerService.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: services });
  } catch (error) { next(error); }
}

export async function getService(req, res, next) {
  try {
    const service = await CareerService.findOne({ $or: [{ slug: req.params.id }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }] });
    if (!service) throw httpError(404, "Career service not found.");
    res.json({ success: true, data: service });
  } catch (error) { next(error); }
}

export async function createService(req, res, next) {
  try { const service = await CareerService.create(req.body); res.status(201).json({ success: true, data: service }); }
  catch (error) { next(error); }
}

export async function updateService(req, res, next) {
  try {
    const service = await CareerService.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!service) throw httpError(404, "Career service not found.");
    res.json({ success: true, data: service });
  } catch (error) { next(error); }
}

export async function deleteService(req, res, next) {
  try {
    const service = await CareerService.findByIdAndUpdate(req.params.id, { status: "archived" }, { new: true });
    if (!service) throw httpError(404, "Career service not found.");
    res.json({ success: true, message: "Career service archived.", data: service });
  } catch (error) { next(error); }
}
