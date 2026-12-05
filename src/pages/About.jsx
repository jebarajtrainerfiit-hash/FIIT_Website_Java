import PageHeader from "../components/PageHeader";
import SectionHeading from "../components/SectionHeading";
import Button from "../components/Button";
import Icon from "../components/Icon";

const values = [
  { icon: "shield", title: "Trust", text: "We verify employers and keep every job listing honest and clear." },
  { icon: "users", title: "People first", text: "Every candidate deserves respect, guidance and a fair chance." },
  { icon: "bolt", title: "Practical learning", text: "We teach skills that can be used on the very first day of work." },
];

function About() {
  return (
    <div className="page">
      <PageHeader
        title="About FIIT Jobs"
        subtitle="We help people find work they are proud of and help employers find great talent."
      />

      <section className="section">
        <div className="container split">
          <div>
            <span className="eyebrow">Our story</span>
            <h2>More than a job board</h2>
            <p>
              FIIT Jobs started with a simple idea: finding a job should not be confusing.
              We combine job listings with career services and courses, so candidates can
              prepare, apply and grow in one place.
            </p>
            <p>
              Today we work with students, freshers and experienced professionals, and with
              employers of all sizes who want to hire reliable people.
            </p>
          </div>
          <div className="stats-box">
            <div><strong>12,000+</strong><span>Active jobs</span></div>
            <div><strong>1,800+</strong><span>Hiring companies</span></div>
            <div><strong>50,000+</strong><span>Careers started</span></div>
            <div><strong>200+</strong><span>Training batches</span></div>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <SectionHeading eyebrow="Mission and values" title="What we believe in" subtitle="Our mission is to make quality careers reachable for everyone." />
          <div className="grid grid-3">
            {values.map((value) => (
              <div key={value.title} className="card feature-card">
                <div className="icon-box"><Icon name={value.icon} size={24} /></div>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cta-band">
          <div>
            <h2>Want to work with us?</h2>
            <p>Whether you are hiring or looking for a job, we would love to hear from you.</p>
          </div>
          <Button to="/contact" variant="light" size="lg">Contact us</Button>
        </div>
      </section>
    </div>
  );
}

export default About;
