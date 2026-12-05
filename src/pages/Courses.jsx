import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import CourseCard from "../components/CourseCard";
import Button from "../components/Button";
import { courseService } from "../services/courseService";

function Courses() {
  const [level, setLevel] = useState("All");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    courseService
      .list({ limit: 100, level: level !== "All" ? level : undefined })
      .then((result) =>
        setCourses((result.data || []).map((course) => ({ ...course, id: course._id })))
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [level]);

  const visibleCourses = courses;

  return (
    <div className="page">
      <PageHeader
        title="Career enhancement courses"
        subtitle="Practical, mentor-led courses to build skills that employers look for."
      />

      <section className="section">
        <div className="container">
          <div className="pill-row">
            {["All", "Beginner", "Intermediate", "Advanced"].map((item) => (
              <button
                key={item}
                type="button"
                className={item === level ? "pill active" : "pill"}
                onClick={() => setLevel(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="empty-state">
              <h3>Loading courses...</h3>
            </div>
          ) : error ? (
            <div className="empty-state">
              <h3>Unable to load courses</h3>
              <p>{error}</p>
            </div>
          ) : (
            <div className="grid grid-3">
              {visibleCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}

          <div className="cta-band small">
            <div>
              <h2>Not sure which course to pick?</h2>
              <p>Our counsellors will help you choose the right path.</p>
            </div>
            <Button to="/services/career-guidance" variant="light" size="lg">
              Get career guidance
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Courses;
