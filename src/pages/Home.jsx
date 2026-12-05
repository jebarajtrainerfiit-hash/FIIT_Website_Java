import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import SectionHeading from "../components/SectionHeading";
import JobCard from "../components/JobCard";
import ServiceCard from "../components/ServiceCard";
import CourseCard from "../components/CourseCard";
import Button from "../components/Button";
import Icon from "../components/Icon";
import { categories, popularSearches } from "../data/jobs";
import { jobService } from "../services/jobService";
import { courseService } from "../services/courseService";
import { serviceService } from "../services/serviceService";
import { settingsService } from "../services/settingsService";

const stats = [
  { number: "12,000+", label: "Active jobs" },
  { number: "1,800+", label: "Hiring companies" },
  { number: "50,000+", label: "Careers started" },
  { number: "4.8 / 5", label: "Learner rating" },
];

const reasons = [
  { icon: "shield", title: "Verified employers", text: "Every company is checked so you can apply with confidence." },
  { icon: "bolt", title: "Quick applications", text: "Find a role and apply in a few clicks, without long forms." },
  { icon: "users", title: "Expert career coaches", text: "Get personal help with resumes, interviews and career choices." },
  { icon: "book", title: "Skills that employers want", text: "Short, practical courses designed around real job needs." },
];

function Home() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState([]);
  const [services, setServices] = useState([]);
  const [courses, setCourses] = useState([]);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobResult, serviceResult, courseResult, settingsResult] = await Promise.all([
          jobService.list({ limit: 6 }),
          serviceService.list(),
          courseService.list({ limit: 6 }),
          settingsService.get(),
        ]);
        setJobs((jobResult.data || []).map((job) => ({ ...job, id: job._id, company: job.companyName, experience: job.experienceLevel, type: job.employmentType, posted: new Date(job.createdAt).toLocaleDateString(), salary: job.salary })));
        setServices((serviceResult.data || []).map((service) => ({ ...service, id: service.slug, short: service.shortDescription })));
        setCourses((courseResult.data || []).map((course) => ({ ...course, id: course._id })));
        setSettings(settingsResult.data);
      } catch (error) {
        console.error("Error fetching homepage data:", error);
      }
    };
    fetchData();
  }, []);

  // Send the search words to the Jobs page using the URL (e.g. /jobs?q=react)
  const handleSearch = () => {
    const params = new URLSearchParams();
    if (title.trim()) params.set("q", title.trim());
    if (location.trim()) params.set("location", location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="page">
      {/* HERO */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-content">
            <span className="badge">{settings?.hero?.badge || "Trusted by job seekers and employers"}</span>
            <h1>{settings?.hero?.title || "Find the job that moves your career forward"}</h1>
            <p>{settings?.hero?.subtitle || "Search thousands of openings, improve your resume and learn new skills - all in one place."}</p>
            <SearchBar
              title={title}
              location={location}
              onTitleChange={setTitle}
              onLocationChange={setLocation}
              onSubmit={handleSearch}
            />
            <div className="popular">
              <span>Popular:</span>
              {popularSearches.map((word) => (
                <Link key={word} to={`/jobs?q=${encodeURIComponent(word)}`}>{word}</Link>
              ))}
            </div>
          </div>

          <div className="hero-card">
            <h4>Latest openings</h4>
            {jobs.slice(0, 3).map((job) => (
              <Link key={job.id} to={`/jobs/${job.id}`} className="mini-job">
                <div className="company-avatar">{job.company.charAt(0)}</div>
                <div>
                  <strong>{job.title}</strong>
                  <span>{job.company} · {job.location}</span>
                </div>
              </Link>
            ))}
            <Button to="/jobs" variant="light" full>Browse all jobs</Button>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats">
        <div className="container stats-grid">
          {(settings?.statistics || stats).map((s) => (
            <div key={s.label}>
              <strong>{s.number}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Popular categories" title="Explore jobs by category" subtitle="Pick a field and see the latest openings." />
          <div className="category-grid">
            {categories.map((cat) => {
              const count = jobs.filter((job) => job.category === cat.name).length;
              return (
                <Link key={cat.name} to={`/jobs?category=${encodeURIComponent(cat.name)}`} className="card category-card">
                  <div className="icon-box"><Icon name={cat.icon} size={24} /></div>
                  <h3>{cat.name}</h3>
                  <span>{count} open {count === 1 ? "role" : "roles"}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED JOBS */}
      <section className="section section-soft">
        <div className="container">
          <SectionHeading eyebrow="Featured jobs" title="Fresh opportunities for you" subtitle="Hand-picked roles from companies that are hiring now." />
          <div className="job-list">
            {jobs.slice(0, 6).map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
          <div className="center-row">
            <Button to="/jobs" variant="outline" size="lg">View all jobs</Button>
          </div>
        </div>
      </section>

      {/* CAREER SERVICES */}
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Career services" title="Support at every step of your career" subtitle="From your first resume to your next interview." />
          <div className="grid grid-3">
            {services.slice(0, 3).map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
          <div className="center-row">
            <Button to="/services" variant="outline">See all services</Button>
          </div>
        </div>
      </section>

      {/* RESUME SERVICE HIGHLIGHT */}
      <section className="section section-navy">
        <div className="container split">
          <div>
            <span className="eyebrow light">Resume services</span>
            <h2>A resume that gets you shortlisted</h2>
            <p>
              Our experts rewrite your resume so it passes applicant tracking systems and
              clearly shows what you can do.
            </p>
            <ul className="check-list">
              <li><Icon name="check" size={18} /> ATS-friendly designs</li>
              <li><Icon name="check" size={18} /> Matching cover letter</li>
              <li><Icon name="check" size={18} /> Free revision within 7 days</li>
            </ul>
            <Button to="/services/resume-building" variant="light" size="lg">Build my resume</Button>
          </div>
          <div className="resume-preview" aria-hidden="true">
            <div className="line w60"></div>
            <div className="line w40"></div>
            <div className="line"></div>
            <div className="line w80"></div>
            <div className="line"></div>
            <div className="line w60"></div>
          </div>
        </div>
      </section>

      {/* COURSES */}
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Career courses" title="Learn skills employers look for" subtitle="Practical courses with mentor support." />
          <div className="grid grid-3">
            {courses.slice(0, 3).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
          <div className="center-row">
            <Button to="/courses" variant="outline">Explore all courses</Button>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section section-soft">
        <div className="container">
          <SectionHeading eyebrow="Why FIIT Jobs" title="Built to help you get hired" />
          <div className="grid grid-4">
            {reasons.map((reason) => (
              <div key={reason.title} className="card feature-card">
                <div className="icon-box"><Icon name={reason.icon} size={24} /></div>
                <h3>{reason.title}</h3>
                <p>{reason.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="section">
        <div className="container cta-band">
          <div>
            <h2>Ready to take the next step?</h2>
            <p>Create a free account and start applying today.</p>
          </div>
          <div className="cta-buttons">
            <Button to="/register" variant="light" size="lg">Create free account</Button>
            <Button to="/contact" variant="ghost-light" size="lg">Talk to us</Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
