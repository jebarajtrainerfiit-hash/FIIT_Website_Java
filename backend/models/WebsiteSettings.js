import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema({
  singleton: { type: Boolean, default: true, unique: true },
  hero: {
    title: { type: String, default: "Find the job that moves your career forward" },
    subtitle: { type: String, default: "Search thousands of openings, improve your resume and learn new skills." },
    badge: { type: String, default: "Trusted by job seekers and employers" },
  },
  statistics: [{ number: String, label: String }],
  contact: {
    address: String,
    phone: String,
    email: String,
    workingHours: String,
  },
  footer: { text: String, copyright: String },
  featuredJobIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
  featuredCourseIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
}, { timestamps: true });

export default mongoose.model("WebsiteSettings", settingsSchema);
