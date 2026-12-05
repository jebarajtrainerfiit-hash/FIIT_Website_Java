import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ApplyButton from "../components/ApplyButton";
import JobCard from "../components/JobCard";
import Icon from "../components/Icon";
import NotFound from "./NotFound";
import { jobService } from "../services/jobService";

// Small helper component that prints a bulleted list
function BulletList({ items = [] }) {
  return (
    <ul className="check-list dark">
      {items.map((item) => (
        <li key={item}><Icon name="check" size={18} /> {item}</li>
      ))}
    </ul>
  );
}

function JobDetails() {
  const { id } = useParams(); // the :id part of /jobs/:id
  const [job, setJob] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([jobService.get(id), jobService.related(id)])
      .then(([jobResult, relatedResult]) => {
        setJob(jobResult.data);
        setRelated(
          (relatedResult.data || []).map((item) => ({
            ...item,
            id: item._id,
            company: item.companyName,
            experience: item.experienceLevel,
            type: item.employmentType,
            posted: new Date(item.createdAt).toLocaleDateString(),
          }))
        );
      })
      .catch(() => setMissing(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page section"><div className="container">Loading job details...</div></div>;
  if (missing || !job) return <NotFound />;

  const displayJob = {
    ...job,
    id: job._id,
    company: job.companyName,
    experience: job.experienceLevel,
    type: job.employmentType,
    posted: new Date(job.createdAt).toLocaleDateString(),
    salary: job.salary,
  };

  return (
    <div className="page">
      <section className="page-header">
        <div className="container">
          <Link to="/jobs" className="back-link">← Back to all jobs</Link>
          <div className="details-title">
            <div className="company-avatar large">{displayJob.company.charAt(0)}</div>
            <div>
              <h1>{displayJob.title}</h1>
              <p>{displayJob.company} · {displayJob.location} · {displayJob.type}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container details-layout">
          <div className="details-main">
            <h2>Job description</h2>
            <p>{displayJob.description}</p>

            <h2>Responsibilities</h2>
            <BulletList items={displayJob.responsibilities} />

            <h2>Qualifications</h2>
            <BulletList items={displayJob.qualifications} />

            <h2>Required skills</h2>
            <div className="skill-tags">
              {displayJob.skills.map((skill) => (
                <span key={skill} className="tag">{skill}</span>
              ))}
            </div>

            <h2>Benefits</h2>
            <BulletList items={displayJob.benefits} />
          </div>

          <aside className="details-side">
            <div className="side-card">
              <h3>Job summary</h3>
              <ul className="summary-list">
                <li><Icon name="pin" size={18} /><span>Location</span><strong>{displayJob.location}</strong></li>
                <li><Icon name="wallet" size={18} /><span>Salary</span><strong>{displayJob.salary}</strong></li>
                <li><Icon name="briefcase" size={18} /><span>Experience</span><strong>{displayJob.experience}</strong></li>
                <li><Icon name="clock" size={18} /><span>Posted</span><strong>{displayJob.posted}</strong></li>
              </ul>
              <ApplyButton job={displayJob} size="lg" />
            </div>

            <div className="side-card">
              <h3>About {displayJob.company}</h3>
              <p className="muted">{displayJob.aboutCompany}</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <h2 className="related-title">Related jobs</h2>
          <div className="job-list">
            {related.map((item) => (
              <JobCard key={item.id} job={item} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default JobDetails;
