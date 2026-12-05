import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";

function AdminLogin() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user && user.role === "admin") return <Navigate to="/admin" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError(""); setBusy(true);
    try {
      const account = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      if (account.role !== "admin") { setError("Administrator access is required."); return; }
      navigate("/admin");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Administrator login" subtitle="Sign in to manage FIIT Jobs.">
      <form onSubmit={submit} noValidate>
        {error && <div className="alert-error">{error}</div>}
        <FormInput label="Email" name="email" type="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
        <FormInput label="Password" name="password" type="password" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} />
        <Button type="submit" full size="lg" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</Button>
      </form>
    </AuthLayout>
  );
}

export default AdminLogin;
