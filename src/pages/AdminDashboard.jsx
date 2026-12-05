import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const emptyJob = {
  title: "", companyName: "", location: "", category: "IT & Software",
  employmentType: "Full-time", experienceLevel: "Fresher", salary: "",
  description: "", responsibilities: "", qualifications: "", skills: "", benefits: "",
  vacancies: 1, featured: false, status: "published", aboutCompany: "",
};

const emptyCourse = {
  title: "", description: "", category: "Career Development", level: "Beginner",
  duration: "", mode: "Online", fees: 0, featured: false, status: "published",
};

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "▦" },
  { id: "applications", label: "Applications", icon: "◎" },
  { id: "jobs", label: "Jobs", icon: "□" },
  { id: "courses", label: "Courses", icon: "◫" },
  { id: "enquiries", label: "Enquiries", icon: "✉" },
  { id: "students", label: "Students", icon: "♙" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

const titles = {
  dashboard: "Dashboard",
  applications: "Job applications",
  jobs: "Job management",
  courses: "Course management",
  enquiries: "Enquiry management",
  students: "Student management",
  settings: "Website settings",
};

function StatusBadge({ value }) {
  const status = String(value || "").toLowerCase().replaceAll(" ", "-");
  return <span className={`admin-status status-${status}`}>{value || "—"}</span>;
}

function AdminDashboard() {
  const { user, loading, logout } = useAuth();
  const [activeView, setActiveView] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [jobForm, setJobForm] = useState(emptyJob);
  const [editingId, setEditingId] = useState(null);
  const [courses, setCourses] = useState([]);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [students, setStudents] = useState([]);
  const [settings, setSettings] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadAdminData = async () => {
    if (!user) return;
    setError("");
    try {
      const [statsResult, recentResult, applicationsResult, jobsResult, coursesResult, enquiriesResult, usersResult, settingsResult] = await Promise.all([
        api.get("/admin/dashboard/stats"), api.get("/admin/dashboard/recent-activities"),
        api.get("/applications"), api.get("/jobs?admin=true&limit=100"),
        api.get("/courses?admin=true&limit=100"), api.get("/enquiries"),
        api.get("/admin/users?role=student"), api.get("/settings"),
      ]);
      setStats(statsResult.data); setRecent(recentResult.data);
      setApplications(applicationsResult.data || []); setJobs(jobsResult.data || []);
      setCourses(coursesResult.data || []); setEnquiries(enquiriesResult.data || []);
      setStudents(usersResult.data || []); setSettings(settingsResult.data || null);
    } catch (err) { setError(err.message); }
  };

  useEffect(() => { loadAdminData(); }, [user]);

  if (loading) return <div className="admin-loading"><span></span>Loading dashboard...</div>;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  const updateJobField = ({ target: { name, value, type, checked } }) =>
    setJobForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));

  const submitJob = async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    const payload = {
      ...jobForm, vacancies: Number(jobForm.vacancies) || 1,
      responsibilities: jobForm.responsibilities.split("\n").map((v) => v.trim()).filter(Boolean),
      qualifications: jobForm.qualifications.split("\n").map((v) => v.trim()).filter(Boolean),
      skills: jobForm.skills.split("\n").map((v) => v.trim()).filter(Boolean),
      benefits: jobForm.benefits.split("\n").map((v) => v.trim()).filter(Boolean),
    };
    try {
      if (editingId) await api.put(`/jobs/${editingId}`, payload);
      else await api.post("/jobs", payload);
      setMessage(editingId ? "Job updated successfully." : "Job created successfully.");
      setJobForm(emptyJob); setEditingId(null); await loadAdminData();
    } catch (err) { setError(err.message); }
  };

  const editJob = (job) => {
    setEditingId(job._id);
    setJobForm({
      title: job.title || "", companyName: job.companyName || "", location: job.location || "",
      category: job.category || "IT & Software", employmentType: job.employmentType || "Full-time",
      experienceLevel: job.experienceLevel || "Fresher", salary: job.salary || "", description: job.description || "",
      responsibilities: (job.responsibilities || []).join("\n"), qualifications: (job.qualifications || []).join("\n"),
      skills: (job.skills || []).join("\n"), benefits: (job.benefits || []).join("\n"), vacancies: job.vacancies || 1,
      featured: Boolean(job.featured), status: job.status || "published", aboutCompany: job.aboutCompany || "",
    });
  };

  const archiveJob = async (jobId) => {
    if (!window.confirm("Archive this job? It will be removed from public listings.")) return;
    try { await api.delete(`/jobs/${jobId}`); setMessage("Job archived successfully."); await loadAdminData(); }
    catch (err) { setError(err.message); }
  };

  const updateApplicationStatus = async (applicationId, status) => {
    try { await api.patch(`/applications/${applicationId}/status`, { status }); setMessage("Application status updated."); await loadAdminData(); }
    catch (err) { setError(err.message); }
  };

  const updateCourseField = ({ target: { name, value, type, checked } }) =>
    setCourseForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));

  const submitCourse = async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    try {
      const payload = { ...courseForm, fees: Number(courseForm.fees) || 0 };
      if (editingCourseId) await api.put(`/courses/${editingCourseId}`, payload);
      else await api.post("/courses", { ...payload, slug: courseForm.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") });
      setMessage(editingCourseId ? "Course updated successfully." : "Course created successfully.");
      setCourseForm(emptyCourse); setEditingCourseId(null); await loadAdminData();
    } catch (err) { setError(err.message); }
  };

  const editCourse = (course) => {
    setEditingCourseId(course._id);
    setCourseForm({ title: course.title || "", description: course.description || "", category: course.category || "Career Development", level: course.level || "Beginner", duration: course.duration || "", mode: course.mode || "Online", fees: course.fees || 0, featured: Boolean(course.featured), status: course.status || "published" });
  };

  const archiveCourse = async (courseId) => {
    if (!window.confirm("Archive this course?")) return;
    try { await api.delete(`/courses/${courseId}`); setMessage("Course archived successfully."); await loadAdminData(); }
    catch (err) { setError(err.message); }
  };

  const updateEnquiry = async (id, updates) => {
    try { await api.patch(`/enquiries/${id}`, updates); setMessage("Enquiry updated."); await loadAdminData(); }
    catch (err) { setError(err.message); }
  };

  const deleteEnquiry = async (id) => {
    if (!window.confirm("Delete this enquiry?")) return;
    try { await api.delete(`/enquiries/${id}`); setMessage("Enquiry deleted."); await loadAdminData(); }
    catch (err) { setError(err.message); }
  };

  const toggleStudent = async (student) => {
    try { await api.patch(`/admin/users/${student._id}`, { isActive: !student.isActive }); setMessage("Student status updated."); await loadAdminData(); }
    catch (err) { setError(err.message); }
  };

  const saveSettings = async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    try { const result = await api.put("/settings", settings); setSettings(result.data); setMessage("Website settings updated successfully."); }
    catch (err) { setError(err.message); }
  };

  const updateSettingsField = (section, field, value) =>
    setSettings((current) => ({ ...current, [section]: { ...(current?.[section] || {}), [field]: value } }));

  const changeView = (view) => { setActiveView(view); setSearch(""); setMessage(""); setError(""); };
  const lowerSearch = search.toLowerCase().trim();
  const filteredJobs = jobs.filter((job) => `${job.title} ${job.companyName} ${job.location}`.toLowerCase().includes(lowerSearch));
  const filteredCourses = courses.filter((course) => `${course.title} ${course.category}`.toLowerCase().includes(lowerSearch));
  const filteredApplications = applications.filter((item) => `${item.applicant?.fullName} ${item.applicant?.email} ${item.job?.title}`.toLowerCase().includes(lowerSearch));
  const filteredEnquiries = enquiries.filter((item) => `${item.name} ${item.email} ${item.type} ${item.subject || ""}`.toLowerCase().includes(lowerSearch));
  const filteredStudents = students.filter((item) => `${item.fullName} ${item.email} ${item.phone || ""}`.toLowerCase().includes(lowerSearch));

  const metricCards = stats ? [
    ["Total users", stats.totalUsers, "♙", "indigo"], ["Active jobs", stats.activeJobs, "□", "blue"],
    ["Applications", stats.totalApplications, "◎", "violet"], ["Pending", stats.pendingApplications, "◷", "amber"],
    ["Courses", stats.totalCourses, "◫", "emerald"], ["Placements", stats.successfulPlacements, "✓", "green"],
  ] : [];

  return (
    <div className={`admin-shell ${collapsed ? "is-collapsed" : ""}`}>
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand"><span className="admin-brand-mark">F</span><span className="admin-brand-text">FIIT <b>Jobs</b></span></Link>
        <nav className="admin-navigation" aria-label="Admin navigation">
          {navItems.map((item) => (
            <button key={item.id} type="button" className={activeView === item.id ? "active" : ""} onClick={() => changeView(item.id)} title={collapsed ? item.label : undefined}>
              <span className="admin-nav-icon">{item.icon}</span><span className="admin-nav-label">{item.label}</span>
              {item.id === "applications" && applications.length > 0 && <span className="admin-nav-count">{applications.length}</span>}
            </button>
          ))}
        </nav>
        <button type="button" className="admin-collapse" onClick={() => setCollapsed((value) => !value)} aria-label="Toggle sidebar"><span>{collapsed ? "›" : "‹"}</span></button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-page-heading"><span>Administration</span><h1>{titles[activeView]}</h1></div>
          <div className="admin-top-actions">
            <Link to="/" className="admin-view-site">View website</Link>
            <div className="admin-profile-wrap">
              <button type="button" className="admin-profile" onClick={() => setProfileOpen((value) => !value)}>
                <span className="admin-avatar">{user.fullName?.charAt(0) || "A"}</span>
                <span className="admin-profile-copy"><strong>{user.fullName}</strong><small>Administrator</small></span><span className="admin-chevron">⌄</span>
              </button>
              {profileOpen && <div className="admin-profile-menu"><button type="button" onClick={() => changeView("settings")}>Account settings</button><button type="button" onClick={logout}>Sign out</button></div>}
            </div>
          </div>
        </header>

        {error && <div className="admin-alert admin-alert-error"><span>!</span>{error}</div>}
        {message && <div className="admin-alert admin-alert-success"><span>✓</span>{message}</div>}

        {activeView !== "dashboard" && activeView !== "settings" && (
          <div className="admin-toolbar">
            <div className="admin-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${titles[activeView].toLowerCase()}...`} /></div>
          </div>
        )}

        {activeView === "dashboard" && (!stats ? <div className="admin-loading-panel">Loading analytics...</div> : (
          <>
            <section className="admin-stats">{metricCards.map(([label, value, icon, tone]) => <article key={label} className={`metric-card metric-${tone}`}><div className="metric-icon">{icon}</div><div><span>{label}</span><strong>{value ?? 0}</strong></div></article>)}</section>
            <section className="admin-grid">
              <article className="admin-panel admin-panel-wide"><div className="admin-panel-heading"><div><span>Latest activity</span><h2>Recent applications</h2></div><button type="button" onClick={() => changeView("applications")}>View all</button></div><div className="admin-table-wrap"><table><thead><tr><th>Applicant</th><th>Job</th><th>Status</th><th>Date</th></tr></thead><tbody>{recent?.applications?.map((item) => <tr key={item._id}><td><strong>{item.applicant?.fullName || "—"}</strong><small>{item.applicant?.email}</small></td><td>{item.job?.title || "—"}</td><td><StatusBadge value={item.status} /></td><td>{new Date(item.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div></article>
              <article className="admin-panel"><div className="admin-panel-heading"><div><span>Content</span><h2>Recent jobs</h2></div></div><ul className="admin-list">{recent?.jobs?.map((item) => <li key={item._id}><span className="activity-icon">□</span><div><strong>{item.title}</strong><small>{item.companyName}</small></div><StatusBadge value={item.status} /></li>)}</ul></article>
              <article className="admin-panel"><div className="admin-panel-heading"><div><span>Community</span><h2>Recent registrations</h2></div></div><ul className="admin-list">{recent?.users?.map((item) => <li key={item._id}><span className="activity-avatar">{item.fullName?.charAt(0)}</span><div><strong>{item.fullName}</strong><small>{item.email}</small></div></li>)}</ul></article>
              <article className="admin-panel"><div className="admin-panel-heading"><div><span>Inbox</span><h2>Recent enquiries</h2></div></div><ul className="admin-list">{recent?.enquiries?.map((item) => <li key={item._id}><span className="activity-icon">✉</span><div><strong>{item.name}</strong><small>{item.type} · {item.status}</small></div></li>)}</ul></article>
            </section>
          </>
        ))}

        {activeView === "applications" && <section className="admin-panel"><div className="admin-panel-heading"><div><span>Recruitment</span><h2>All applications</h2></div><span className="admin-count-label">{filteredApplications.length} records</span></div>{filteredApplications.length === 0 ? <div className="admin-empty">No applications found.</div> : <div className="admin-table-wrap"><table><thead><tr><th>Applicant</th><th>Job</th><th>Resume</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredApplications.map((item) => <tr key={item._id}><td><strong>{item.applicant?.fullName || "—"}</strong><small>{item.applicant?.email}</small></td><td>{item.job?.title || "—"}</td><td>{item.resume ? <button type="button" className="admin-link-button" onClick={() => api.download(`/applications/${item._id}/resume`, item.resume.split("/").pop())}>Download</button> : "—"}</td><td><StatusBadge value={item.status} /></td><td><select className="admin-status-select" value={item.status} onChange={(event) => updateApplicationStatus(item._id, event.target.value)}><option>Applied</option><option>Under Review</option><option>Shortlisted</option><option>Interview Scheduled</option><option>Selected</option><option>Rejected</option><option>Withdrawn</option></select></td></tr>)}</tbody></table></div>}</section>}

        {activeView === "jobs" && <><section className="admin-panel admin-form-panel"><div className="admin-panel-heading"><div><span>{editingId ? "Update record" : "Create record"}</span><h2>{editingId ? "Edit job" : "Add a new job"}</h2></div>{editingId && <button type="button" onClick={() => { setEditingId(null); setJobForm(emptyJob); }}>Cancel edit</button>}</div><form className="admin-job-form" onSubmit={submitJob}><input name="title" value={jobForm.title} onChange={updateJobField} placeholder="Job title" required /><input name="companyName" value={jobForm.companyName} onChange={updateJobField} placeholder="Company name" required /><input name="location" value={jobForm.location} onChange={updateJobField} placeholder="Location" required /><select name="category" value={jobForm.category} onChange={updateJobField}><option>IT & Software</option><option>Finance & Accounting</option><option>Marketing & Sales</option><option>Design & Creative</option><option>Healthcare</option><option>Customer Support</option><option>Engineering</option><option>Human Resources</option></select><select name="employmentType" value={jobForm.employmentType} onChange={updateJobField}><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option></select><select name="experienceLevel" value={jobForm.experienceLevel} onChange={updateJobField}><option>Fresher</option><option>1-3 years</option><option>3-5 years</option><option>5+ years</option></select><input name="salary" value={jobForm.salary} onChange={updateJobField} placeholder="Salary range" /><input name="vacancies" type="number" min="1" value={jobForm.vacancies} onChange={updateJobField} /><textarea name="description" value={jobForm.description} onChange={updateJobField} placeholder="Job description" required /><textarea name="responsibilities" value={jobForm.responsibilities} onChange={updateJobField} placeholder="Responsibilities — one per line" /><textarea name="qualifications" value={jobForm.qualifications} onChange={updateJobField} placeholder="Qualifications — one per line" /><textarea name="skills" value={jobForm.skills} onChange={updateJobField} placeholder="Skills — one per line" /><textarea name="benefits" value={jobForm.benefits} onChange={updateJobField} placeholder="Benefits — one per line" /><textarea name="aboutCompany" value={jobForm.aboutCompany} onChange={updateJobField} placeholder="About company" /><select name="status" value={jobForm.status} onChange={updateJobField}><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option></select><label className="admin-checkbox"><input name="featured" type="checkbox" checked={jobForm.featured} onChange={updateJobField} /> Featured job</label><div className="admin-form-actions"><button type="submit" className="admin-primary">{editingId ? "Save changes" : "Create job"}</button></div></form></section><section className="admin-panel"><div className="admin-panel-heading"><div><span>Inventory</span><h2>Manage jobs</h2></div><span className="admin-count-label">{filteredJobs.length} records</span></div><div className="admin-table-wrap"><table><thead><tr><th>Job</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filteredJobs.map((job) => <tr key={job._id}><td><strong>{job.title}</strong><small>{job.companyName}</small></td><td>{job.location}</td><td><StatusBadge value={job.status} /></td><td><div className="admin-row-actions"><button type="button" onClick={() => editJob(job)}>Edit</button><button type="button" className="danger" onClick={() => archiveJob(job._id)}>Archive</button></div></td></tr>)}</tbody></table></div></section></>}

        {activeView === "courses" && <><section className="admin-panel admin-form-panel"><div className="admin-panel-heading"><div><span>{editingCourseId ? "Update record" : "Create record"}</span><h2>{editingCourseId ? "Edit course" : "Add a new course"}</h2></div>{editingCourseId && <button type="button" onClick={() => { setEditingCourseId(null); setCourseForm(emptyCourse); }}>Cancel edit</button>}</div><form className="admin-job-form" onSubmit={submitCourse}><input name="title" value={courseForm.title} onChange={updateCourseField} placeholder="Course title" required /><input name="category" value={courseForm.category} onChange={updateCourseField} placeholder="Category" /><select name="level" value={courseForm.level} onChange={updateCourseField}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select><input name="duration" value={courseForm.duration} onChange={updateCourseField} placeholder="Duration" required /><select name="mode" value={courseForm.mode} onChange={updateCourseField}><option>Online</option><option>Offline</option><option>Hybrid</option></select><input name="fees" type="number" min="0" value={courseForm.fees} onChange={updateCourseField} placeholder="Course fees" /><textarea name="description" value={courseForm.description} onChange={updateCourseField} placeholder="Course description" required /><select name="status" value={courseForm.status} onChange={updateCourseField}><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option></select><label className="admin-checkbox"><input name="featured" type="checkbox" checked={courseForm.featured} onChange={updateCourseField} /> Featured course</label><div className="admin-form-actions"><button type="submit" className="admin-primary">{editingCourseId ? "Save changes" : "Create course"}</button></div></form></section><section className="admin-panel"><div className="admin-panel-heading"><div><span>Catalog</span><h2>Manage courses</h2></div><span className="admin-count-label">{filteredCourses.length} records</span></div><div className="admin-table-wrap"><table><thead><tr><th>Course</th><th>Level</th><th>Duration</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filteredCourses.map((course) => <tr key={course._id}><td><strong>{course.title}</strong><small>{course.category}</small></td><td>{course.level}</td><td>{course.duration}</td><td><StatusBadge value={course.status} /></td><td><div className="admin-row-actions"><button type="button" onClick={() => editCourse(course)}>Edit</button><button type="button" className="danger" onClick={() => archiveCourse(course._id)}>Archive</button></div></td></tr>)}</tbody></table></div></section></>}

        {activeView === "enquiries" && <section className="admin-panel"><div className="admin-panel-heading"><div><span>Inbox</span><h2>All enquiries</h2></div><span className="admin-count-label">{filteredEnquiries.length} records</span></div>{filteredEnquiries.length === 0 ? <div className="admin-empty">No enquiries found.</div> : <div className="admin-table-wrap"><table><thead><tr><th>Name</th><th>Contact</th><th>Type</th><th>Message</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredEnquiries.map((item) => <tr key={item._id}><td><strong>{item.name}</strong></td><td><strong>{item.email}</strong><small>{item.phone}</small></td><td>{item.type}</td><td className="admin-message-cell">{item.subject || item.message}</td><td><StatusBadge value={item.status} /></td><td><div className="admin-row-actions"><select className="admin-status-select" value={item.status} onChange={(event) => updateEnquiry(item._id, { status: event.target.value })}><option>New</option><option>In Progress</option><option>Resolved</option></select><button type="button" className="danger" onClick={() => deleteEnquiry(item._id)}>Delete</button></div></td></tr>)}</tbody></table></div>}</section>}

        {activeView === "students" && <section className="admin-panel"><div className="admin-panel-heading"><div><span>Accounts</span><h2>Registered students</h2></div><span className="admin-count-label">{filteredStudents.length} records</span></div><div className="admin-table-wrap"><table><thead><tr><th>Student</th><th>Phone</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredStudents.map((student) => <tr key={student._id}><td><div className="admin-user-cell"><span>{student.fullName?.charAt(0)}</span><div><strong>{student.fullName}</strong><small>{student.email}</small></div></div></td><td>{student.phone || "—"}</td><td><StatusBadge value={student.isActive ? "Active" : "Inactive"} /></td><td><button type="button" className={student.isActive ? "admin-danger-button" : "admin-primary-button"} onClick={() => toggleStudent(student)}>{student.isActive ? "Deactivate" : "Activate"}</button></td></tr>)}</tbody></table></div></section>}

        {activeView === "settings" && <section className="admin-panel admin-form-panel"><div className="admin-panel-heading"><div><span>Content</span><h2>Website settings</h2></div></div><form className="admin-job-form" onSubmit={saveSettings}><input value={settings?.hero?.badge || ""} onChange={(event) => updateSettingsField("hero", "badge", event.target.value)} placeholder="Hero badge" /><input value={settings?.hero?.title || ""} onChange={(event) => updateSettingsField("hero", "title", event.target.value)} placeholder="Homepage title" /><textarea value={settings?.hero?.subtitle || ""} onChange={(event) => updateSettingsField("hero", "subtitle", event.target.value)} placeholder="Homepage subtitle" /><input value={settings?.contact?.phone || ""} onChange={(event) => updateSettingsField("contact", "phone", event.target.value)} placeholder="Phone" /><input value={settings?.contact?.email || ""} onChange={(event) => updateSettingsField("contact", "email", event.target.value)} placeholder="Email" /><textarea value={settings?.contact?.address || ""} onChange={(event) => updateSettingsField("contact", "address", event.target.value)} placeholder="Address" /><textarea value={settings?.footer?.text || ""} onChange={(event) => setSettings((current) => ({ ...current, footer: { ...(current?.footer || {}), text: event.target.value } }))} placeholder="Footer text" /><div className="admin-form-actions"><button type="submit" className="admin-primary">Save website settings</button></div></form></section>}
      </main>
    </div>
  );
}

export default AdminDashboard;
