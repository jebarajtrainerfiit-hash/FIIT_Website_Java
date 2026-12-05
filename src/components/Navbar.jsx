import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Button from "./Button";
import Dropdown from "./Dropdown";
import Icon from "./Icon";
import { useAuth } from "../context/AuthContext";
import { serviceService } from "../services/serviceService";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false); // mobile menu
  const [services, setServices] = useState([]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    await logout();
    closeMenu();
    navigate("/");
  };

  useEffect(() => {
    serviceService.list()
      .then((result) => setServices((result.data || []).map((service) => ({ ...service, id: service.slug }))))
      .catch(() => setServices([]));
  }, []);

  // Build the dropdown items from the services data
  const serviceLinks = [
    { label: "All Services", to: "/services" },
    ...services.map((s) => ({ label: s.title, to: `/services/${s.id}` })),
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo" onClick={closeMenu}>
          <span className="logo-mark">F</span>
          <span>FIIT <b>Jobs</b></span>
        </Link>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/jobs" onClick={closeMenu}>Find Jobs</NavLink>
          <Dropdown label="Career Services" items={serviceLinks} onSelect={closeMenu} />
          <NavLink to="/courses" onClick={closeMenu}>Courses</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>

          {/* Shown only inside the mobile menu */}
          <div className="nav-mobile-actions">
            {user ? (
              <>
                <span className="muted">Hi, {user.fullName}</span>
                {user.role === "student" && <Button to="/account" variant="outline" full onClick={closeMenu}>My Account</Button>}
                {user.role === "admin" && <Button to="/admin" variant="outline" full onClick={closeMenu}>Admin Dashboard</Button>}
                <Button variant="outline" full onClick={handleLogout}>Logout</Button>
              </>
            ) : (
              <>
                <Button to="/login" variant="outline" full onClick={closeMenu}>Login</Button>
                <Button to="/register" full onClick={closeMenu}>Register</Button>
              </>
            )}
          </div>
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="muted">Hi, {user.fullName}</span>
              {user.role === "student" && <Button to="/account" variant="ghost">My Account</Button>}
              {user.role === "admin" && <Button to="/admin" variant="ghost">Dashboard</Button>}
              <Button variant="ghost" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost">Login</Button>
              <Button to="/register">Register</Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <Icon name={menuOpen ? "close" : "menu"} size={24} />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
