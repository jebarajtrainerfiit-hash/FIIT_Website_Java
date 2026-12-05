// Small heading used at the top of each page section
function SectionHeading({ eyebrow, title, subtitle, center = true }) {
  return (
    <div className={center ? "section-heading center" : "section-heading"}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

export default SectionHeading;
