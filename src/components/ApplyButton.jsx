import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "./Button";
import Modal from "./Modal";
import FormInput from "./FormInput";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

function ApplyButton({ job, variant = "primary", size }) {
  const [open, setOpen] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const openApplication = () => {
    if (!user) {
      const returnUrl = `${location.pathname}${location.search}`;
      navigate(`/login?return=${encodeURIComponent(returnUrl)}`);
      return;
    }
    if (user.role !== "student") {
      setMessage("Only students can apply for jobs.");
      return;
    }
    setOpen(true);
  };

  const submit = async () => {
    setMessage("");
    if (!resumeFile) { setMessage("Please choose your resume file."); return; }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("jobId", job.id);
      formData.append("coverLetter", coverLetter.trim());
      formData.append("resume", resumeFile);
      await api.post("/applications", formData);
      setMessage("Application submitted successfully.");
      setResumeFile(null);
    } catch (error) { setMessage(error.message); }
    finally { setSubmitting(false); }
  };

  return (
    <>
      <Button variant={variant} size={size} onClick={openApplication}>Apply Now</Button>
      <Modal open={open} title={`Apply for ${job.title}`} onClose={() => setOpen(false)}>
        <div className="form-group">
          <label htmlFor="resume-upload">Resume</label>
          <input
            id="resume-upload"
            name="resume"
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring focus:ring-opacity-50"
          />
          {resumeFile && <p className="muted">Selected: {resumeFile.name}</p>}
        </div>
        <FormInput label="Cover letter" name="coverLetter" type="textarea" value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} placeholder="Briefly explain why you are suitable for this role." />
        {message && <p className={message.includes("successfully") ? "alert-success" : "alert-error"}>{message}</p>}
        <Button onClick={submit} disabled={submitting}>{submitting ? "Submitting..." : "Submit application"}</Button>
      </Modal>
    </>
  );
}

export default ApplyButton;
