import multer from "multer";
import path from "path";
import fs from "fs";
import { httpError } from "../utils/httpError.js";

const resumeDirectory = path.resolve("uploads/resumes");
fs.mkdirSync(resumeDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, resumeDirectory),
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const safeName = path.basename(file.originalname, extension).replace(/[^a-z0-9_-]/gi, "-").slice(0, 60);
    callback(null, `${Date.now()}-${safeName}${extension}`);
  },
});

const fileFilter = (req, file, callback) => {
  const allowed = [".pdf", ".doc", ".docx"];
  const extension = path.extname(file.originalname).toLowerCase();
  if (!allowed.includes(extension)) {
    return callback(httpError(400, "Resume must be a PDF, DOC, or DOCX file."));
  }
  callback(null, true);
};

export const resumeUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
