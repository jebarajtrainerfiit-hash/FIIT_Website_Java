import Button from "./Button";
import ApplyButton from "./ApplyButton";
import Icon from "./Icon";

function JobCard({ job }) {
  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className="company-avatar">{job.company.charAt(0)}</div>
        <div className="job-card-title">
          <h3>{job.title}</h3>
          <p>{job.company}</p>
        </div>
        <span className="tag">{job.type}</span>
      </div>

      <ul className="job-meta">
        <li><Icon name="pin" size={16} /> {job.location}</li>
        <li><Icon name="briefcase" size={16} /> {job.experience}</li>
        <li><Icon name="wallet" size={16} /> {job.salary}</li>
      </ul>

      <div className="job-card-bottom">
        <span className="posted"><Icon name="clock" size={14} /> {job.posted}</span>
        <div className="job-card-actions">
          <Button to={`/jobs/${job.id}`} variant="outline">View Details</Button>
          <ApplyButton job={job} />
        </div>
      </div>
    </article>
  );
}

export default JobCard;
