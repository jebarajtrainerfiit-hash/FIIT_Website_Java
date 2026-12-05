import { useState } from "react";
import Icon from "./Icon";

// One reusable form field. type can be: text, email, tel, password, textarea or select.
function FormInput({ label, name, type = "text", value, onChange, error, placeholder, options = [] }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  let field;
  if (type === "textarea") {
    field = <textarea id={name} name={name} rows="4" value={value} onChange={onChange} placeholder={placeholder} />;
  } else if (type === "select") {
    field = (
      <select id={name} name={name} value={value} onChange={onChange}>
        <option value="">Select an option</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    );
  } else {
    field = (
      <input
        id={name}
        name={name}
        type={isPassword && showPassword ? "text" : type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    );
  }

  return (
    <div className={error ? "form-group has-error" : "form-group"}>
      <label htmlFor={name}>{label}</label>
      <div className="input-wrap">
        {field}
        {isPassword && (
          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <Icon name={showPassword ? "eyeoff" : "eye"} size={18} />
          </button>
        )}
      </div>
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

export default FormInput;
