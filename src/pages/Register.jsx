import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import { isValidEmail, isValidPhone } from "../utils/validate";
import { useAuth } from "../context/AuthContext";

function Register() {
  const emptyForm = { fullName: "", email: "", phone: "", password: "", confirm: "" };
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";

  const handleChange = (event) => { setValues({ ...values, [event.target.name]: event.target.value }); setMessage(""); };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = {};
    if (!values.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!isValidEmail(values.email)) newErrors.email = "Enter a valid email address";
    if (values.phone && !isValidPhone(values.phone)) newErrors.phone = "Enter a 10-digit phone number";
    if (values.password.length < 8) newErrors.password = "Password must be at least 8 characters";
    if (values.confirm !== values.password) newErrors.confirm = "Passwords do not match";
    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;

    try {
      await register({ fullName: values.fullName, email: values.email, phone: values.phone, password: values.password, confirmPassword: values.confirm });
      navigate(redirectUrl);
    } catch (error) { setMessage(error.message); }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join FIIT Jobs and start applying today.">
      <form onSubmit={handleSubmit} noValidate>
        {message && <div className="alert-error">{message}</div>}
        <FormInput label="Full name" name="fullName" value={values.fullName} onChange={handleChange} error={errors.fullName} placeholder="Your name" />
        <FormInput label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} placeholder="you@example.com" />
        <FormInput label="Phone number" name="phone" value={values.phone} onChange={handleChange} error={errors.phone} placeholder="10-digit mobile number" />
        <FormInput label="Password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} placeholder="At least 8 characters" />
        <FormInput label="Confirm password" name="confirm" type="password" value={values.confirm} onChange={handleChange} error={errors.confirm} placeholder="Repeat your password" />
        <Button type="submit" full size="lg">Create account</Button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthLayout>
  );
}

export default Register;
