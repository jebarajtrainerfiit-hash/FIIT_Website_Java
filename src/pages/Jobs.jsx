import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import SearchBar from "../components/SearchBar";
import JobFilter from "../components/JobFilter";
import JobCard from "../components/JobCard";
import Button from "../components/Button";
import { jobService } from "../services/jobService";

const JOBS_PER_PAGE = 6;

function Jobs() {
  // Start values can come from the URL, e.g. /jobs?q=react&category=IT%20%26%20Software
  const [searchParams] = useSearchParams();
  const [title, setTitle] = useState(searchParams.get("q") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [filters, setFilters] = useState({
    category: searchParams.get("category") || "All",
    experience: "All",
    type: "All",
  });
  const [jobs, setJobs] = useState([]);
  const [visibleCount, setVisibleCount] = useState(JOBS_PER_PAGE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    jobService
      .list({
        limit: 100,
        q: title.trim() || undefined,
        location: location.trim() || undefined,
        category: filters.category !== "All" ? filters.category : undefined,
        experience: filters.experience !== "All" ? filters.experience : undefined,
        type: filters.type !== "All" ? filters.type : undefined,
      })
      .then((result) => {
        if (active) setJobs(result.data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [title, location, filters]);

  const handleTitleChange = (value) => {
    setTitle(value);
    setVisibleCount(JOBS_PER_PAGE);
  };
  const handleLocationChange = (value) => {
    setLocation(value);
    setVisibleCount(JOBS_PER_PAGE);
  };
  const handleFilterChange = (name, value) => {
    setFilters({ ...filters, [name]: value });
    setVisibleCount(JOBS_PER_PAGE);
  };
  const handleReset = () => {
    setTitle("");
    setLocation("");
    setFilters({ category: "All", experience: "All", type: "All" });
    setVisibleCount(JOBS_PER_PAGE);
  };

  // Keep only the jobs that match every search box and filter
  const filteredJobs = jobs
    .filter((job) => {
      const searchText = `${job.title} ${job.companyName} ${(job.skills || []).join(" ")}`.toLowerCase();
      return (
        searchText.includes(title.toLowerCase().trim()) &&
        (job.location || "").toLowerCase().includes(location.toLowerCase().trim()) &&
        (filters.category === "All" || job.category === filters.category) &&
        (filters.experience === "All" || job.experienceLevel === filters.experience) &&
        (filters.type === "All" || job.employmentType === filters.type)
      );
    })
    .map((job) => ({
      ...job,
      id: job._id,
      company: job.companyName,
      experience: job.experienceLevel,
      type: job.employmentType,
      posted: new Date(job.createdAt).toLocaleDateString(),
    }));

  // "Load more": show only the first few matching jobs
  const visibleJobs = filteredJobs.slice(0, visibleCount);

  return (
    <div className="page">
      <PageHeader title="Find your next job" subtitle="Search and filter jobs published by employers.">
        <SearchBar
          title={title}
          location={location}
          onTitleChange={handleTitleChange}
          onLocationChange={handleLocationChange}
        />
      </PageHeader>

      <section className="section">
        <div className="container jobs-layout">
          <JobFilter filters={filters} onChange={handleFilterChange} onReset={handleReset} />

          <div>
            {loading ? (
              <div className="empty-state">
                <h3>Loading jobs...</h3>
              </div>
            ) : error ? (
              <div className="empty-state">
                <h3>Unable to load jobs</h3>
                <p>{error}</p>
              </div>
            ) : (
              <>
                <p className="result-count">
                  Showing <strong>{visibleJobs.length}</strong> of <strong>{filteredJobs.length}</strong> jobs
                </p>

                {filteredJobs.length === 0 ? (
                  <div className="empty-state">
                    <h3>No jobs found</h3>
                    <p>Try a different keyword or clear your filters.</p>
                    <Button onClick={handleReset}>Clear filters</Button>
                  </div>
                ) : (
                  <div className="job-list single">
                    {visibleJobs.map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                )}

                {visibleCount < filteredJobs.length && (
                  <div className="center-row">
                    <Button variant="outline" size="lg" onClick={() => setVisibleCount(visibleCount + JOBS_PER_PAGE)}>
                      Load more jobs
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Jobs;
