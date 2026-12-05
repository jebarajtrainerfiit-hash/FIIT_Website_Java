import WebsiteSettings from "../models/WebsiteSettings.js";
import { httpError } from "../utils/httpError.js";

export async function getSettings(req, res, next) {
  try {
    const settings = await WebsiteSettings.findOne({ singleton: true });
    res.json({ success: true, data: settings || null });
  } catch (error) { next(error); }
}

export async function updateSettings(req, res, next) {
  try {
    const settings = await WebsiteSettings.findOneAndUpdate(
      { singleton: true },
      { ...req.body, singleton: true },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, message: "Website settings updated.", data: settings });
  } catch (error) { next(error); }
}
