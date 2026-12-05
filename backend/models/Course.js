import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true },
  thumbnail: { type: String, default: "" },
  icon: { type: String, default: "book" },
  category: { type: String, default: "General", trim: true },
  level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], required: true },
  duration: { type: String, required: true },
  mode: { type: String, default: "Online" },
  fees: { type: Number, default: 0, min: 0 },
  syllabus: [{ type: String, trim: true }],
  learningOutcomes: [{ type: String, trim: true }],
  prerequisites: [{ type: String, trim: true }],
  featured: { type: Boolean, default: false },
  status: { type: String, enum: ["draft", "published", "archived"], default: "published" },
}, { timestamps: true });

courseSchema.index({ title: "text", category: "text", level: 1 });
export default mongoose.model("Course", courseSchema);
