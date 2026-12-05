import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { applicationService } from "../services/applicationService";
import Button from "../components/Button";

function StudentAccount() {
  const { user, loading, updateProfile, logout } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [profile, setProfile] = useState({
    fullName: "",
    phone: "",
    headline: "",
    location: "",
  });

  useEffect(() => {
    if (!user) return;
    setProfile({
      fullName: user.fullName || "",
      phone: user.phone || "",
      headline: user.profile?.headline || "",
      location: user.profile?.location || "",
    });
    applicationService.my()
      .then((result) => setApplications(result.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingApplications(false));
  }, [user]);

  if (loading) return <div className="account-loading">Loading your account...</div>;
  if (!user) return <Navigate to="/login?return=/account" replace />;
  if (user.role !== "student") return <Navigate to="/" replace />;

  const updateField = (event) => {
    setProfile((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await updateProfile({
        fullName: profile.fullName,
        phone: profile.phone,
        profile: {
          headline: profile.headline,
          location: profile.location,
        },
      });
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  const withdraw = async (id) => {
    if (!window.confirm("Withdraw this application?")) return;
    setError("");
    setMessage("");
    try {
      await applicationService.withdraw(id);
      setApplications((current) => current.map((item) => item._id === id ? { ...item, status: "Withdrawn" } : item));
      setMessage("Application withdrawn successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="account-page">
      <section className="account-hero">
        <div className="container account-hero-inner">
          <div>
            <span className="eyebrow light">Student workspace</span>
            <h1>Welcome, {user.fullName}</h1>
            <p>Manage your profile and track every job application.</p>
          </div>
          <button type="button" className="account-logout" onClick={handleLogout}>Log out</button>
        </div>
      </section>

      <section className="section account-section">
        <div className="container account-layout">
          <aside className="account-sidebar">
            <div className="account-avatar">{user.fullName?.charAt(0)?.toUpperCase() || "S"}</div>
            <strong>{user.fullName}</strong>
            <span>{user.email}</span>
            <div className="account-summary">
              <div><strong>{applications.length}</strong><span>Applications</span></div>
              <div><strong>{applications.filter((item) => item.status === "Selected").length}</strong><span>Selected</span></div>
            </div>
          </aside>

          <main className="account-main">
            {message && <div className="alert-success">{message}</div>}
            {error && <div className="alert-error">{error}</div>}

            <section className="account-panel">
              <div className="account-panel-heading">
                <div><span className="eyebrow">Profile</span><h2>Personal information</h2></div>
              </div>
              <form className="account-profile-form" onSubmit={saveProfile}>
                <label>Full name<input name="fullName" value={profile.fullName} onChange={updateField} required /></label>
                <label>Phone number<input name="phone" value={profile.phone} onChange={updateField} /></label>
                <label>Professional headline<input name="headline" value={profile.headline} onChange={updateField} placeholder="e.g. Frontend Developer" /></label>
                <label>Location<input name="location" value={profile.location} onChange={updateField} placeholder="e.g. Chennai" /></label>
                <div className="account-form-actions"><Button type="submit">Save profile</Button></div>
              </form>
            </section>

            <section className="account-panel">
              <div className="account-panel-heading">
                <div><span className="eyebrow">Applications</span><h2>My job applications</h2></div>
                <Link className="account-browse" to="/jobs">Browse jobs</Link>
              </div>

              {loadingApplications ? (
                <div className="account-empty">Loading applications...</div>
              ) : applications.length === 0 ? (
                <div className="account-empty">
                  <h3>You have not applied for a job yet.</h3>
                  <p>Explore open opportunities and submit your first application.</p>
                  <Button to="/jobs" size="lg">Find jobs</Button>
                </div>
              ) : (
                <div className="application-list">
                  {applications.map((application) => (
                    <article className="application-row" key={application._id}>
                      <div className="application-company">{application.job?.companyName?.charAt(0) || "J"}</div>
                      <div className="application-info">
                        <Link to={`/jobs/${application.job?._id}`}><h3>{application.job?.title || "Job unavailable"}</h3></Link>
                        <p>{application.job?.companyName} · {application.job?.location}</p>
                        <span>Applied {new Date(application.createdAt).toLocaleDateString()}</span>
                      </div>
                      <span className={`application-status status-${application.status.toLowerCase().replaceAll(" ", "-")}`}>{application.status}</span>
                      {!["Selected", "Rejected", "Withdrawn"].includes(application.status) && (
                        <button type="button" className="application-withdraw" onClick={() => withdraw(application._id)}>Withdraw</button>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </main>
        </div>
      </section>
    </div>
  );
}

export default StudentAccount;
