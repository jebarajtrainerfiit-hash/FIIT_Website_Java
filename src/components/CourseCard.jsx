import Button from "./Button";
import Icon from "./Icon";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function CourseCard({ course }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const enquiryUrl = `/contact?type=course&course=${encodeURIComponent(course.title)}&courseId=${encodeURIComponent(course.id || course._id || "")}`;

  const handleEnquireNow = () => {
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
    <article className="card course-card">
      <div className="course-top">
        <div className="icon-box"><Icon name={course.icon || "book"} size={26} /></div>
        <span className="tag">{course.level}</span>
      </div>
      <h3>{course.title}</h3>
      <p>{course.description}</p>
      <ul className="course-meta">
        <li><Icon name="clock" size={16} /> {course.duration}</li>
        <li><Icon name="book" size={16} /> {course.mode}</li>
      </ul>
      <div className="course-card-actions">
        <Button to={`/courses/${course.id || course._id}`} variant="ghost" full>View course</Button>
        <Button variant="outline" full onClick={handleEnquireNow}>Enquire Now</Button>
      </div>
    </article>
  );
}

export default CourseCard;
