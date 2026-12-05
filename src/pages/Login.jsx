import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import { isValidEmail } from "../utils/validate";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const handleChange = (event) => { setValues({ ...values, [event.target.name]: event.target.value }); setMessage(""); };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = {};
    if (!values.email.trim()) newErrors.email = "Email is required";
    else if (!isValidEmail(values.email)) newErrors.email = "Enter a valid email address";
    if (!values.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;

    try {
      const user = await login(values);
      if (user.role === "admin") navigate("/admin");
      else navigate(searchParams.get("return") || searchParams.get("redirect") || "/");
    } catch (error) { setMessage(error.message); }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue your job search.">
      <form onSubmit={handleSubmit} noValidate>
        {message && <div className="alert-error">{message}</div>}
        <FormInput label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} placeholder="you@example.com" />
        <FormInput label="Password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} placeholder="Enter your password" />
        <Button type="submit" full size="lg">Log in</Button>
      </form>
      <p className="auth-switch">New to FIIT Jobs? <Link to="/register">Create an account</Link></p>
    </AuthLayout>
  );
}

export default Login;
