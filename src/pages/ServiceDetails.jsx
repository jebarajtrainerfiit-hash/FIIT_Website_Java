import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import SectionHeading from "../components/SectionHeading";
import EnquiryForm from "../components/EnquiryForm";
import Button from "../components/Button";
import Icon from "../components/Icon";
import NotFound from "./NotFound";
import { serviceService } from "../services/serviceService";

// One page design used for every service (resume, guidance, interview ...)
function ServiceDetails() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    serviceService.get(id)
      .then((result) => setService(result.data))
      .catch(() => setMissing(true));
  }, [id]);

  if (missing) return <NotFound />;
  if (!service) return <div className="page section"><div className="container">Loading service...</div></div>;

  const display = {
    ...service,
    short: service.shortDescription,
    features: service.features || [],
    benefits: service.benefits || [],
    steps: service.process || []
  };

  // Smoothly scroll down to the enquiry form
  const scrollToForm = () => {
    document.getElementById("enquiry")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="page">
      <PageHeader title={display.title} subtitle={display.short}>
        <Button variant="light" size="lg" onClick={scrollToForm}>Enquire now</Button>
      </PageHeader>

      <section className="section">
        <div className="container split">
          <div>
            <span className="eyebrow">Overview</span>
            <h2>What you get</h2>
            <p>{display.description}</p>
            <ul className="check-list dark">
              {display.features.map((feature) => (
                <li key={feature}><Icon name="check" size={18} /> {feature}</li>
              ))}
            </ul>
          </div>
          <div className="benefit-box">
            <h3>Benefits</h3>
            {display.benefits.map((benefit) => (
              <p key={benefit}><Icon name="check" size={18} /> {benefit}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <SectionHeading title="How it works" />
          <div className="grid grid-4">
            {display.steps.map((step, index) => (
              <div key={step} className="card step-card">
                <span className="step-number">{index + 1}</span>
                <h3>{step}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="enquiry">
        <div className="container split">
          <div>
            <span className="eyebrow">Get started</span>
            <h2>Ready for {display.title.toLowerCase()}?</h2>
            <p>Send us a quick message and a career expert will contact you.</p>
          </div>
          <EnquiryForm
            title={`Enquire about ${display.title}`}
            subtitle="We usually reply within one working day."
            enquiry={{ type: "service", relatedId: display._id, relatedModel: "CareerService" }}
          />
        </div>
      </section>
    </div>
  );
}

export default ServiceDetails;
