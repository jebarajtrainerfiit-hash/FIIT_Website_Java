import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import SectionHeading from "../components/SectionHeading";
import ServiceCard from "../components/ServiceCard";
import Button from "../components/Button";
import { serviceService } from "../services/serviceService";

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    serviceService
      .list()
      .then((result) =>
        setServices(
          (result.data || []).map((service) => ({
            ...service,
            id: service.slug,
            short: service.shortDescription,
          }))
        )
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const process = [
    "Choose a service",
    "Share your details",
    "Meet your expert",
    "Reach your goal",
  ];
  return (
    <div className="page">
      <PageHeader
        title="Career services"
        subtitle="Expert support to help you get shortlisted, interview well and grow."
      />
      <section className="section">
        <div className="container">
          {loading ? (
            <p>Loading services...</p>
          ) : error ? (
            <div className="empty-state">
              <h3>Unable to load services</h3>
              <p>{error}</p>
            </div>
          ) : (
            <div className="grid grid-3">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="section section-soft">
        <div className="container">
          <SectionHeading
            title="How our services work"
            subtitle="A simple four-step process for every service."
          />
          <div className="grid grid-4">
            {process.map((step, index) => (
              <div key={step} className="card step-card">
                <span className="step-number">{index + 1}</span>
                <h3>{step}</h3>
              </div>
            ))}
          </div>
          <div className="center-row">
            <Button to="/contact" size="lg">
              Talk to a career expert
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Services;
