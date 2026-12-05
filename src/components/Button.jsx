import { Link } from "react-router-dom";

// A button that can also act as a link: pass "to" to navigate, or "onClick" to run code.
// variant: "primary" | "outline" | "ghost" | "light"
function Button({ children, to, variant = "primary", size, full, onClick, type = "button", disabled = false }) {
  let className = `btn btn-${variant}`;
  if (size === "lg") className += " btn-lg";
  if (full) className += " btn-full";
  if (disabled) className += " btn-disabled";

  if (to) {
    return (
      <Link to={to} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={className} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export default Button;
