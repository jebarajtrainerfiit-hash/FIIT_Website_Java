import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { courseService } from "../services/courseService";
import Icon from "../components/Icon";
import Button from "../components/Button";
import NotFound from "./NotFound";

function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [missing, setMissing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    courseService.get(id)
      .then((result) => setCourse(result.data))
      .catch(() => setMissing(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page section"><div className="container">Loading course...</div></div>;
  if (missing || !course) return <NotFound />;

  const enquiryUrl = `/contact?type=course&course=${encodeURIComponent(course.title)}&courseId=${encodeURIComponent(course._id)}`;
  const handleEnquiry = () => {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(enquiryUrl)}`);
      return;
    }
    if (user.role !== "student") {
      navigate("/");
      return;
    }
    navigate(enquiryUrl);
  };

  return (
    <div className="page">
      <section className="page-header course-detail-header">
        <div className="container course-detail-heading">
          <Link to="/courses" className="back-link">← All courses</Link>
          <div className="course-detail-top">
            <div className="course-detail-icon"><Icon name={course.icon || "book"} size={34} /></div>
            <div>
              <span className="eyebrow light">{course.category}</span>
              <h1>{course.title}</h1>
              <p>{course.description}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container course-detail-layout">
          <main className="course-detail-main">
            <section>
              <span className="eyebrow">About this course</span>
              <h2>Build practical career-ready skills</h2>
              <p>{course.description}</p>
            </section>

            {course.learningOutcomes?.length > 0 && (
              <section>
                <h2>What you will learn</h2>
                <ul className="check-list dark">
                  {course.learningOutcomes.map((item) => <li key={item}><Icon name="check" size={18} /> {item}</li>)}
                </ul>
              </section>
            )}

            {course.syllabus?.length > 0 && (
              <section>
                <h2>Course syllabus</h2>
                <div className="course-syllabus">
                  {course.syllabus.map((item, index) => (
                    <article key={item}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item}</strong></article>
                  ))}
                </div>
              </section>
            )}

            {course.prerequisites?.length > 0 && (
              <section>
                <h2>Prerequisites</h2>
                <div className="skill-tags">
                  {course.prerequisites.map((item) => <span className="tag" key={item}>{item}</span>)}
                </div>
              </section>
            )}
          </main>

          <aside className="course-detail-sidebar">
            <div className="side-card course-summary-card">
              <span className="course-level-tag">{course.level}</span>
              <h3>Course summary</h3>
              <ul className="summary-list">
                <li><Icon name="clock" size={18} /><span>Duration</span><strong>{course.duration}</strong></li>
                <li><Icon name="book" size={18} /><span>Learning mode</span><strong>{course.mode}</strong></li>
                <li><Icon name="wallet" size={18} /><span>Fees</span><strong>{course.fees ? `₹${Number(course.fees).toLocaleString("en-IN")}` : "Contact us"}</strong></li>
              </ul>
              <Button onClick={handleEnquiry} size="lg" full>Enquire about this course</Button>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

export default CourseDetails;
