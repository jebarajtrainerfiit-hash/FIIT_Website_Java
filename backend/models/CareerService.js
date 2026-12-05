import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  shortDescription: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: "" },
  icon: { type: String, default: "file" },
  category: { type: String, default: "Career Support", trim: true },
  benefits: [{ type: String, trim: true }],
  features: [{ type: String, trim: true }],
  process: [{ type: String, trim: true }],
  duration: { type: String, default: "" },
  price: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ["draft", "published", "archived"], default: "published" },
}, { timestamps: true });

export default mongoose.model("CareerService", serviceSchema);
