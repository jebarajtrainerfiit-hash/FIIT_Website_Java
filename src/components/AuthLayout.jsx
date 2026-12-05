import Icon from "./Icon";

// Two-column layout shared by the Login and Register pages
function AuthLayout({ title, subtitle, children }) {
  return (
    <section className="auth">
      <div className="auth-side">
        <h2>Your next role is one search away.</h2>
        <ul>
          <li><Icon name="check" size={18} /> Thousands of verified job openings</li>
          <li><Icon name="check" size={18} /> Free resume and interview support</li>
          <li><Icon name="check" size={18} /> Courses to build in-demand skills</li>
        </ul>
      </div>
      <div className="auth-form">
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
      </div>
    </section>
  );
}

export default AuthLayout;
