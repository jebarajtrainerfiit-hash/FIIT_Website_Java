import Icon from "./Icon";
import Button from "./Button";

// Job title + location search box. The parent page keeps the values in state.
function SearchBar({ title, location, onTitleChange, onLocationChange, onSubmit }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit();
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <label className="search-field">
        <Icon name="search" />
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Job title, skill or company"
        />
      </label>
      <label className="search-field">
        <Icon name="pin" />
        <input
          type="text"
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          placeholder="City or Remote"
        />
      </label>
      <Button type="submit" size="lg">Search Jobs</Button>
    </form>
  );
}

export default SearchBar;
