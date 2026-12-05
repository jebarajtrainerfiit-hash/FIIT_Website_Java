import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "./Button";
import FormInput from "./FormInput";
import { isValidEmail, isValidPhone } from "../utils/validate";
import { enquiryService } from "../services/enquiryService";

// Frontend-only enquiry form used on the Contact and Service pages.
function EnquiryForm({ title, subtitle, enquiry = { type: "contact" } }) {
  const emptyForm = { name: "", email: "", phone: "", subject: "", message: "" };
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (enquiry.type === "course") {
      if (!user) {
        const currentUrl = `${window.location.pathname}${window.location.search}`;
        navigate(`/login?return=${encodeURIComponent(currentUrl)}`);
      } else if (user.role !== "student") {
        navigate("/");
      }
    }
  }, [enquiry.type, user, navigate]);

  const handleChange = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
    setSubmitted(false);
    setApiError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = {};
    if (!values.name.trim()) newErrors.name = "Please enter your name";
    if (!isValidEmail(values.email)) newErrors.email = "Enter a valid email address";
    if (!isValidPhone(values.phone)) newErrors.phone = "Enter a 10-digit phone number";
    if (values.message.trim().length < 10) newErrors.message = "Please write at least 10 characters";

    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;

    try {
      await enquiryService.create({
        ...values,
        subject: enquiry.subject || values.subject,
        type: enquiry.type,
        relatedId: enquiry.relatedId || null,
        relatedModel: enquiry.relatedModel || "",
      });
      setSubmitted(true);
      setValues(emptyForm);
    } catch (error) {
      setApiError(error.message);
    }
  };

  if (enquiry.type === "course" && (!user || user.role !== "student")) return null;

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <h3>{title}</h3>
      {subtitle && <p className="muted">{subtitle}</p>}

      {submitted && (
        <div className="alert-success">
          Thank you! Your enquiry was received and stored successfully.
        </div>
      )}
      {apiError && <div className="alert-error">{apiError}</div>}

      <FormInput label="Full name" name="name" value={values.name} onChange={handleChange} error={errors.name} placeholder="Your name" />
      <FormInput label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} placeholder="you@example.com" />
      <FormInput label="Phone" name="phone" type="tel" value={values.phone} onChange={handleChange} error={errors.phone} placeholder="10-digit mobile number" />
      <FormInput label="Message" name="message" type="textarea" value={values.message} onChange={handleChange} error={errors.message} placeholder="How can we help you?" />
      <Button type="submit" full>Send Enquiry</Button>
    </form>
  );
}

export default EnquiryForm;
