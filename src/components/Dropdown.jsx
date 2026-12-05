import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";

// A simple click-to-open dropdown. "open" is stored with React state.
function Dropdown({ label, items, onSelect }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleOutsideClick = (event) => {
      if (!dropdownRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const handleItemClick = () => {
    setOpen(false);
    if (onSelect) onSelect();
  };

  return (
    <div className="dropdown" ref={dropdownRef}>
      <button type="button" className="dropdown-toggle" onClick={() => setOpen(!open)}>
        {label} <Icon name="chevron" size={16} />
      </button>
      {open && (
        <div className="dropdown-menu">
          {items.map((item) => (
            <Link key={item.to} to={item.to} onClick={handleItemClick}>
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dropdown;
