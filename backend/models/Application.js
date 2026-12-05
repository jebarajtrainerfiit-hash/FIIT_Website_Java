import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  resume: { type: String, required: true },
  coverLetter: { type: String, trim: true, maxlength: 3000, default: "" },
  status: {
    type: String,
    enum: ["Applied", "Under Review", "Shortlisted", "Interview Scheduled", "Selected", "Rejected", "Withdrawn"],
    default: "Applied",
  },
  internalNotes: { type: String, default: "" },
}, { timestamps: true });

applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
applicationSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model("Application", applicationSchema);
