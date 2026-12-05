import { Link } from "react-router-dom";
import Icon from "./Icon";

function ServiceCard({ service }) {
  return (
    <Link to={`/services/${service.id}`} className="card service-card">
      <div className="icon-box"><Icon name={service.icon} size={26} /></div>
      <h3>{service.title}</h3>
      <p>{service.short}</p>
      <span className="card-link">Learn more <Icon name="arrow" size={16} /></span>
    </Link>
  );
}

export default ServiceCard;
