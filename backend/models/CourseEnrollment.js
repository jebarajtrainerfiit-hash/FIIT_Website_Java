import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["Pending", "Active", "Completed", "Cancelled"], default: "Pending" },
  paymentStatus: { type: String, enum: ["Pending", "Paid", "Refunded"], default: "Pending" },
}, { timestamps: true });

enrollmentSchema.index({ course: 1, student: 1 }, { unique: true });
export default mongoose.model("CourseEnrollment", enrollmentSchema);
