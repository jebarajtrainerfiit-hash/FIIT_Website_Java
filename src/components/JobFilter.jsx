import { categories, experienceLevels, jobTypes } from "../data/jobs";
import Button from "./Button";

// Side panel with three dropdown filters
function JobFilter({ filters, onChange, onReset }) {
  return (
    <aside className="filter-panel">
      <h3>Filter Jobs</h3>

      <label>Category</label>
      <select value={filters.category} onChange={(e) => onChange("category", e.target.value)}>
        <option value="All">All categories</option>
        {categories.map((c) => (
          <option key={c.name} value={c.name}>{c.name}</option>
        ))}
      </select>

      <label>Experience</label>
      <select value={filters.experience} onChange={(e) => onChange("experience", e.target.value)}>
        <option value="All">Any experience</option>
        {experienceLevels.map((level) => (
          <option key={level} value={level}>{level}</option>
        ))}
      </select>

      <label>Job type</label>
      <select value={filters.type} onChange={(e) => onChange("type", e.target.value)}>
        <option value="All">All types</option>
        {jobTypes.map((type) => (
          <option key={type} value={type}>{type}</option>
        ))}
      </select>

      <Button variant="outline" full onClick={onReset}>Reset all filters</Button>
    </aside>
  );
}

export default JobFilter;
