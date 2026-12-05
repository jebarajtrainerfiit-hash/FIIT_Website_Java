import Button from "../components/Button";

function NotFound() {
  return (
    <div className="page">
      <section className="section">
        <div className="container not-found">
          <h1>404</h1>
          <h2>Page not found</h2>
          <p>The page you are looking for does not exist or has been moved.</p>
          <Button to="/" size="lg">Back to home</Button>
        </div>
      </section>
    </div>
  );
}

export default NotFound;
