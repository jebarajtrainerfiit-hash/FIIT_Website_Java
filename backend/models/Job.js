import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  companyName: { type: String, required: true, trim: true },
  companyLogo: { type: String, default: "" },
  description: { type: String, required: true },
  responsibilities: [{ type: String, trim: true }],
  qualifications: [{ type: String, trim: true }],
  skills: [{ type: String, trim: true }],
  benefits: [{ type: String, trim: true }],
  category: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  experienceLevel: { type: String, required: true, trim: true },
  employmentType: { type: String, required: true, enum: ["Full-time", "Part-time", "Internship", "Contract"] },
  salary: { type: String, default: "Not disclosed" },
  vacancies: { type: Number, default: 1, min: 1 },
  applicationDeadline: { type: Date, default: null },
  featured: { type: Boolean, default: false },
  status: { type: String, enum: ["draft", "published", "archived"], default: "published" },
  aboutCompany: { type: String, default: "" },
}, { timestamps: true });

jobSchema.index({ title: "text", companyName: "text", location: "text", skills: "text" });
jobSchema.index({ status: 1, featured: -1, category: 1, location: 1 });

export default mongoose.model("Job", jobSchema);
