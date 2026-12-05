import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  subject: { type: String, trim: true, default: "" },
  message: { type: String, required: true, minlength: 10 },
  type: { type: String, enum: ["contact", "service", "course"], required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId, default: null },
  relatedModel: { type: String, enum: ["Course", "CareerService", ""], default: "" },
  status: { type: String, enum: ["New", "In Progress", "Resolved"], default: "New" },
  internalNotes: { type: String, default: "" },
}, { timestamps: true });

enquirySchema.index({ type: 1, status: 1, createdAt: -1 });
export default mongoose.model("Enquiry", enquirySchema);
