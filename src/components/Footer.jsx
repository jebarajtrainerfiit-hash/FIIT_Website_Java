import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { serviceService } from "../services/serviceService";
import { settingsService } from "../services/settingsService";

function Footer() {
  const [services, setServices] = useState([]);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    serviceService.list()
      .then((result) => setServices((result.data || []).map((service) => ({ ...service, id: service.slug }))))
      .catch(() => setServices([]));

    settingsService.get()
      .then((result) => setSettings(result.data))
      .catch(() => setSettings(null));
  }, []);

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo logo-light">
            <span className="logo-mark">F</span>
            <span>FIIT <b>Jobs</b></span>
          </Link>
          <p className="footer-text">
            A modern recruitment platform that connects job seekers with employers and
            helps them grow with career services and courses.
          </p>
        </div>

        <div>
          <h4>Quick Links</h4>
          <Link to="/jobs">Find Jobs</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div>
          <h4>Career Services</h4>
          {services.map((s) => (
            <Link key={s.id} to={`/services/${s.id}`}>{s.title}</Link>
          ))}
        </div>

        <div>
          <h4>Contact</h4>
          <p>{settings?.contact?.address}</p>
          <p>{settings?.contact?.phone}</p>
          <p>{settings?.contact?.email}</p>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} FIIT Jobs. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
